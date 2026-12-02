# YOLOv8 Baseline Results

## Experiment

- Model: YOLOv8n
- Dataset: `public_baseline/`
- Dataset type: public international pothole dataset, not Nigerian-specific
- Training images: 100
- Validation images: 100
- Test images: 100
- Training epochs: 20
- Image size: 320 x 320
- Batch size: 4
- Device: CPU
- Ultralytics: 8.4.153
- Best weights: `runs/baseline_20ep/weights/best.pt`

## Validation results

- Precision: 0.513
- Recall: 0.336
- mAP@0.5: 0.351
- mAP@0.5:0.95: 0.135
- Inference: approximately 25.4 ms per image

## Held-out test results

- Precision: 0.532
- Recall: 0.461
- mAP@0.5: 0.458
- mAP@0.5:0.95: 0.175
- Inference: approximately 21.6 ms per image

## Interpretation

This is a working technical baseline, not the final Nigerian-road result. The test metrics show that YOLOv8n can learn the public pothole task, but the dataset is small and international. The results cannot be used to claim performance on Nigerian roads.

## Next experiments

1. Inspect prediction images and identify false positives and missed potholes.
2. Run inference on the four open Nigerian images and record qualitative results only.
3. Add more permitted Nigerian data or locally collected footage.
4. Repeat training with the Nigerian data and reserve a route-level test split.
5. Measure webcam or recorded-video FPS for the demonstration.
