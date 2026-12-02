# Connected pothole model — 18 September 2026

The running frontend uses `runs/improved_20260918_021451/train/weights/best.pt`, selected in `model_config.json`. The previous model is preserved.

## Training

- Starting weights: `runs/baseline_20ep/weights/best.pt`.
- Public international dataset: 100 training images (325 boxes), 100 validation images (286 boxes), and 100 test images (269 boxes). No splits were merged or reassigned.
- All images opened successfully; matching labels, class IDs and normalized coordinates passed validation. No byte-identical duplicate images were found across splits.
- YOLOv8n, 416-pixel input, batch 4, AdamW, initial learning rate 0.0005, seed 0.
- CPU: Intel Core i7-7820HQ. Ultralytics 8.4.153, PyTorch 2.14.0+cpu.
- Maximum 40 additional epochs; early stopping ended training after 34. Best checkpoint: epoch 22 of this fine-tuning run.
- Training took approximately 25 minutes, excluding subsequent evaluation.

## Validation comparison

Both checkpoints were evaluated on the same 100 validation images at 416 pixels. Selection used validation mAP@0.5:0.95.

| Metric | Previous checkpoint | Selected checkpoint |
|---|---:|---:|
| Precision | 0.4621 | 0.5166 |
| Recall | 0.3425 | 0.3924 |
| mAP@0.5 | 0.3396 | 0.4077 |
| mAP@0.5:0.95 | 0.1387 | 0.1715 |

## Selected checkpoint: held-out test

| Metric | Result |
|---|---:|
| Precision | 0.6235 |
| Recall | 0.4126 |
| mAP@0.5 | 0.4477 |
| mAP@0.5:0.95 | 0.1784 |
| Validator inference time | Approximately 70 ms/image |

These precision/recall values are evaluator outputs, not a separate evaluation at the frontend's 20% display threshold. Validator inference timing excludes the complete browser/upload/rendering workflow and does not establish end-to-end real-time performance.

The old notes reported test mAP@0.5 of 0.458 and recall of 0.461 at 320 pixels. The new run therefore does not demonstrate an across-the-board test improvement; its validation improvement must not be presented that way. The training set remains small and detections can be missed. The default 20% threshold is adjustable and can increase false positives when lowered.

Exact metrics: [evaluation.json](runs/improved_20260918_021451/evaluation.json). Training arguments, epoch history, curves, and checkpoints are in [the training folder](runs/improved_20260918_021451/train).

## Connection and verification

- Removed the stale server that was serving the previous app on port 5000.
- Restarted the app with the selected checkpoint and verified its identity through `/api/health` and a downloaded prediction report.
- Browser upload of the first alphabetically sorted test image produced three predictions at 20% confidence. This is a functional check, not an accuracy score.
- Verified original/annotated switching, JPG and JSON downloads, sample selection, reset, and mobile layout.
- Verified camera capture, prediction, and camera release using a simulated Chromium camera. Physical camera access still depends on browser permissions and hardware.
- Verified missing/unreadable uploads return HTTP 400.

Open http://127.0.0.1:5000, choose **Try a sample road image**, then **Run detection**. Refresh any browser tab that was open before the server restart.
