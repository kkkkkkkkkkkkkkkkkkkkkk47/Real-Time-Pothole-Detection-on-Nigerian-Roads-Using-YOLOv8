"""Fine-tune the public-data baseline, evaluate, and publish a model config."""
import argparse
import hashlib
import json
import math
import os
from datetime import datetime
from pathlib import Path

os.environ.setdefault("YOLO_AUTOINSTALL", "false")

import torch
import yaml
from PIL import Image
from ultralytics import YOLO

ROOT = Path(__file__).resolve().parent


def check_dataset():
    summary, hashes = {}, {}
    for split in ("train", "valid", "test"):
        images = sorted((ROOT / "public_baseline" / split / "images").glob("*"))
        assert images, f"No images in {split}"
        boxes = 0
        for image in images:
            with Image.open(image) as opened:
                opened.verify()
            digest = hashlib.sha256(image.read_bytes()).hexdigest()
            assert digest not in hashes, f"Duplicate image: {image} and {hashes.get(digest)}"
            hashes[digest] = str(image)
            label = image.parent.parent / "labels" / f"{image.stem}.txt"
            for line in label.read_text().splitlines():
                values = list(map(float, line.split()))
                assert len(values) == 5 and values[0] == 0, f"Invalid class/row: {label}"
                assert all(math.isfinite(x) and 0 <= x <= 1 for x in values[1:]), str(label)
                assert values[3] > 0 and values[4] > 0, str(label)
                boxes += 1
        summary[split] = {"images": len(images), "boxes": boxes}
    return summary


def evaluate(weights, data, size, device, folder, split="val"):
    metrics = YOLO(str(weights)).val(
        data=str(data), split=split, imgsz=size, batch=4, device=device,
        workers=0, project=str(folder), name=split, plots=True, verbose=False,
    )
    return {"precision": float(metrics.box.mp), "recall": float(metrics.box.mr),
            "map50": float(metrics.box.map50), "map50_95": float(metrics.box.map),
            "speed_ms": metrics.speed}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--epochs", type=int, default=40)
    parser.add_argument("--imgsz", type=int, default=416)
    args = parser.parse_args()
    torch.set_num_threads(4)
    device = 0 if torch.cuda.is_available() else "cpu"
    run = ROOT / "runs" / f"improved_{datetime.now():%Y%m%d_%H%M%S}"
    run.mkdir(parents=True)
    dataset = check_dataset()
    data = run / "data.yaml"
    data.write_text(yaml.safe_dump({"path": str(ROOT / "public_baseline"),
                                  "train": "train/images", "val": "valid/images",
                                  "test": "test/images", "names": {0: "pothole"}}))
    baseline = ROOT / "runs/baseline_20ep/weights/best.pt"
    print("Dataset verified:", dataset, flush=True)
    print("Training folder:", run, flush=True)
    YOLO(str(baseline)).train(
        data=str(data), epochs=args.epochs, imgsz=args.imgsz, batch=4,
        device=device, workers=0, project=str(run), name="train",
        optimizer="AdamW", lr0=0.0005, lrf=0.1, patience=12,
        warmup_epochs=3, close_mosaic=10, seed=0, deterministic=True,
        plots=True, cache=False, amp=False,
    )
    candidate = run / "train/weights/best.pt"
    old = evaluate(baseline, data, args.imgsz, device, run / "baseline")
    new = evaluate(candidate, data, args.imgsz, device, run / "candidate")
    selected = candidate if new["map50_95"] > old["map50_95"] else baseline
    test = evaluate(selected, data, args.imgsz, device, run / "selected", "test")
    report = {"dataset": dataset, "device": str(device), "imgsz": args.imgsz,
              "baseline_validation": old, "candidate_validation": new,
              "selection_criterion": "validation mAP50-95", "selected_test": test,
              "selected_checkpoint": selected.relative_to(ROOT).as_posix()}
    (run / "evaluation.json").write_text(json.dumps(report, indent=2))
    config = {"checkpoint": selected.relative_to(ROOT).as_posix(),
              "imgsz": args.imgsz, "default_confidence": 0.20,
              "label": "YOLOv8n pothole detector",
              "evaluation": (run / "evaluation.json").relative_to(ROOT).as_posix()}
    temporary = ROOT / "model_config.tmp"
    temporary.write_text(json.dumps(config, indent=2))
    temporary.replace(ROOT / "model_config.json")
    print("Evaluation:", json.dumps(report, indent=2), flush=True)
    print("Model configuration published. Restart app.py to load it.", flush=True)


if __name__ == "__main__":
    main()
