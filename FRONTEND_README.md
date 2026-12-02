# Roadwatch Frontend

This local frontend uses the pothole checkpoint selected in `model_config.json`.
Before the first completed fine-tuning run, it falls back to `runs/baseline_20ep/weights/best.pt`.
The model is loaded when the server starts. Restart the server after changing the configuration.

## Start

```powershell
& "C:\Users\pc\AppData\Local\Programs\Python\Python312\python.exe" app.py
```

Open `http://127.0.0.1:5000` in a browser.
You can also run `./start_app.ps1`. Run only one server on port 5000.

The interface supports JPG/PNG/WebP upload (up to 15 MB), drag-and-drop, input preview, webcam snapshots, confidence adjustment, original/annotated view switching, detection counts, and processing time. Images are processed locally by the Flask service.

1. Choose an image, use **Try a sample road image**, or open the camera and capture a frame.
2. Set the confidence threshold and select **Run detection**.
3. Switch between **Original** and **Detections** to compare the result.
4. Download the annotated JPG or export a JSON report containing the filename, timestamp, model, threshold, detection boxes, confidence scores, and processing time.
5. Select **Clear inspection** to start again.

Changing the confidence slider requires another detection run. Existing results and exports keep the threshold used for that run. Camera mode captures individual frames; it does not run continuous video detection. Processing time measures the server prediction call, not end-to-end FPS. The model is intentionally trained on international pothole data.

## Train and connect a model

```powershell
& "C:\Users\pc\AppData\Local\Programs\Python\Python312\python.exe" train_model.py
```

The script checks images and labels, fine-tunes the previous pothole checkpoint for up to 40 epochs at 416 pixels, and compares both checkpoints using validation mAP@0.5:0.95 at that resolution. It evaluates the selected checkpoint on the test split, writes an `evaluation.json` under its timestamped `runs/improved_*` folder, and updates `model_config.json`. Existing checkpoints are preserved. CPU training may take tens of minutes; early stopping is enabled. The default display threshold is 20%; this is an adjustable starting point, not an optimized operating threshold.

Restart the app once training finishes. `http://127.0.0.1:5000/api/health` reports the loaded checkpoint, image size, class mapping, and default confidence. Exported reports include the same checkpoint identity.

## If there are no detections

- Refresh the page, choose **Try a sample road image**, then **Run detection**.
- Confirm `/api/health` reports a pothole checkpoint and `ready: true`.
- Try a lower confidence threshold and run again; this may also introduce false positives.
- A road image can still produce zero predictions. The training set has only 100 images and cannot cover every camera angle or road condition.
- If you see old model details, stop the previous Python server and restart it. Editing a file does not reload a running model.

Dependencies from the working environment are recorded in `requirements.txt`. `check_frontend.cjs` verifies the browser workflow against a local Chromium debugging instance on port 9222.
