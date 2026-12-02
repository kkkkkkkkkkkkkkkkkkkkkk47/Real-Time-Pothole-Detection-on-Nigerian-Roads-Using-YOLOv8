from pathlib import Path
import base64
import io
import json
import math
import os
import socket
import time
from threading import Lock

os.environ.setdefault("YOLO_AUTOINSTALL", "false")

from flask import Flask, jsonify, render_template, request, send_file
from flask_cors import CORS
from PIL import Image, ImageOps
from ultralytics import YOLO
import torch

ROOT = Path(__file__).resolve().parent
CONFIG_PATH = ROOT / "model_config.json"
CONFIG = json.loads(CONFIG_PATH.read_text()) if CONFIG_PATH.exists() else {
    "checkpoint": "runs/baseline_20ep/weights/best.pt",
    "imgsz": 416, "default_confidence": 0.20,
    "label": "YOLOv8n pothole detector",
}
MODEL_PATH = ROOT / CONFIG["checkpoint"]

app = Flask(__name__, template_folder="frontend", static_folder="frontend", static_url_path="")
CORS(app)
app.config["MAX_CONTENT_LENGTH"] = 16 * 1024 * 1024
torch.set_num_threads(4)
model = YOLO(str(MODEL_PATH))
model_lock = Lock()
if model.names != {0: "pothole"}:
    raise RuntimeError(f"Expected a pothole checkpoint, found classes: {model.names}")


@app.errorhandler(413)
def too_large(error):
    return jsonify({"error": "Upload an image smaller than 15 MB."}), 413


def image_data_url(image: Image.Image) -> str:
    buffer = io.BytesIO()
    image.save(buffer, format="JPEG", quality=90)
    encoded = base64.b64encode(buffer.getvalue()).decode("ascii")
    return f"data:image/jpeg;base64,{encoded}"


@app.get("/")
def index():
    return render_template("index.html")


@app.get("/api/health")
def health():
    return jsonify({"ready": True, "model": CONFIG["label"],
                    "checkpoint": CONFIG["checkpoint"], "classes": model.names,
                    "imgsz": CONFIG["imgsz"],
                    "default_confidence": CONFIG["default_confidence"]})


@app.get("/api/sample")
def sample():
    images = sorted((ROOT / "public_baseline/test/images").glob("*.jpg"))
    if not images:
        return jsonify({"error": "No sample image is available. Upload your own road image."}), 404
    return send_file(images[0], mimetype="image/jpeg", download_name="sample-road.jpg")


@app.post("/api/predict")
def predict():
    upload = request.files.get("image")
    if upload is None or upload.filename == "":
        return jsonify({"error": "Please upload an image."}), 400

    try:
        image = ImageOps.exif_transpose(Image.open(upload.stream)).convert("RGB")
    except Exception:
        return jsonify({"error": "The uploaded file is not a readable image."}), 400

    try:
        confidence = float(request.form.get("confidence", CONFIG["default_confidence"]))
        if not math.isfinite(confidence):
            raise ValueError("Non-finite confidence")
        confidence = max(0.05, min(confidence, 0.95))
    except ValueError:
        confidence = CONFIG["default_confidence"]

    started = time.perf_counter()
    try:
        with model_lock:
            result = model.predict(source=image, conf=confidence, imgsz=CONFIG["imgsz"], verbose=False)[0]
    except Exception:
        app.logger.exception("Prediction failed")
        return jsonify({"error": "The model could not process this image. Try again or check the server log."}), 500
    elapsed_ms = (time.perf_counter() - started) * 1000

    detections = []
    for box in result.boxes:
        coordinates = box.xyxy[0].tolist()
        detections.append(
            {
                "label": model.names[int(box.cls[0])],
                "confidence": round(float(box.conf[0]), 4),
                "box": [round(value, 1) for value in coordinates],
            }
        )

    annotated = Image.fromarray(result.plot()[:, :, ::-1])
    return jsonify(
        {
            "image": image_data_url(annotated),
            "detections": detections,
            "count": len(detections),
            "latency_ms": round(elapsed_ms, 1),
            "confidence": confidence,
            "model": CONFIG["label"],
            "checkpoint": CONFIG["checkpoint"],
            "imgsz": CONFIG["imgsz"],
            "image_size": {"width": image.width, "height": image.height},
        }
    )


if __name__ == "__main__":
    with socket.socket() as probe:
        if probe.connect_ex(("127.0.0.1", 5000)) == 0:
            raise SystemExit("Port 5000 is already in use. Stop the existing app before starting another instance.")
    app.run(host="127.0.0.1", port=5000, debug=False)
