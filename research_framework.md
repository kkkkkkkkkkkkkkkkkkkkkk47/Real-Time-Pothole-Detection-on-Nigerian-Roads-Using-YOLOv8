# Research Framework

## Project Title

Real-Time Pothole Detection on Nigerian Roads Using YOLOv8

## Problem Statement

Potholes are a persistent road-safety and maintenance problem in Nigeria. Manual road inspection is slow, costly, and difficult to perform continuously across large road networks. Existing computer-vision studies show that deep-learning detectors can identify potholes, but many evaluations rely on datasets collected outside Nigeria or on general international road-damage datasets. The Nigerian study reviewed for this project used image preprocessing and a CNN approach, but it did not evaluate a current YOLOv8 detector on a documented Nigerian-road video dataset.

As a result, there is limited evidence about how well YOLOv8 can detect potholes in Nigerian conditions, including differences in pavement appearance, lighting, traffic, weather, camera position, dust, and image quality. A locally evaluated system is needed that measures both detection accuracy and practical real-time performance.

## Aim

To develop and evaluate a YOLOv8-based system for real-time pothole detection on Nigerian roads.

## Objectives

1. To collect and organize images and video frames showing potholes and normal Nigerian road surfaces.
2. To annotate potholes using bounding boxes in YOLO format.
3. To train and validate a YOLOv8 object-detection model using the prepared dataset.
4. To evaluate the model using precision, recall, mAP@0.5, mAP@0.5:0.95, confusion matrix, and detection errors.
5. To measure practical real-time performance using FPS and average inference time on the available computer or camera device.
6. To test the trained model on road images or video scenes that were not used during training.
7. To develop a simple demonstration interface that displays bounding boxes, confidence scores, and pothole counts.

## Research Questions

1. How accurately can YOLOv8 detect potholes in Nigerian road images and videos?
2. How does the model perform under different lighting, weather, pavement, traffic, and camera conditions?
3. What precision, recall, mAP, FPS, and inference time does the system achieve?
4. What types of potholes or road scenes produce false positives and missed detections?
5. Is the trained model suitable for real-time demonstration on the available hardware?

## Scope

The first version will detect potholes as bounding-box objects. It will not claim to measure true pothole depth or structural severity unless additional depth sensors or reliable severity labels are obtained. The system will be evaluated on the Nigerian locations represented in the collected data; it will not be described as representative of every Nigerian road without broader geographic sampling.

## Methodology

### 1. Research Design

An experimental machine-learning design will be used. A labelled Nigerian-road image dataset will be used to train the detector, while separate validation and test data will be used to measure performance.

### 2. Data Collection

Collect road images or video from accessible Nigerian locations using a phone, dash camera, or publicly permitted sources. Record metadata where possible:

- Location or route
- Date and time
- Weather and lighting condition
- Camera type and mounting position
- Road type and pavement condition

Include positive examples containing potholes and negative examples showing normal surfaces, shadows, patches, drains, road markings, vehicles, and other objects that could cause false detections.

### 3. Annotation

Draw one bounding box around each visible pothole. Use a single class initially:

```text
pothole
```

Export labels in YOLO format. Review the annotations twice where possible, because inaccurate boxes can reduce model performance.

### 4. Dataset Split

Use a location-aware split where possible so that frames from the same video or route do not appear in both training and test sets. A starting split may be:

- Training: 70%
- Validation: 20%
- Test: 10%

If multiple videos are available, reserve at least one complete route or video for final testing.

### 5. Preprocessing and Augmentation

Resize images to a consistent training size and apply realistic augmentation such as horizontal flipping where appropriate, brightness variation, moderate blur, scaling, cropping, and changes in exposure. Avoid transformations that create unrealistic Nigerian road scenes or distort pothole geometry excessively.

### 6. Model Training

Start with a small YOLOv8 model, such as YOLOv8n, to support faster training and inference. Record the selected image size, batch size, number of epochs, learning rate, hardware, and random seed. Keep a baseline configuration before experimenting with tuning.

### 7. Evaluation

Report:

- Precision
- Recall
- mAP@0.5
- mAP@0.5:0.95
- F1-score where available
- Confusion matrix
- False positives and false negatives
- FPS
- Average inference time per frame

Evaluate separately on difficult conditions such as low light, rain, shadows, distant potholes, and crowded road scenes when enough examples exist.

### 8. Real-Time Demonstration

Run the trained model on a webcam, recorded road video, or both. Display the annotated frame, pothole label, confidence score, and detection count. Record the hardware and resolution used so that the FPS result is reproducible.

### 9. Error Analysis

Inspect missed potholes and false detections. Group errors by likely cause, such as small objects, poor lighting, water, shadows, road patches, occlusion, motion blur, or confusing background texture.

## Expected Contribution

The project will provide a documented YOLOv8 baseline evaluated on Nigerian-road imagery, together with accuracy and real-time performance measurements. It will also identify the local visual conditions that limit detection and provide a foundation for later improvements such as severity classification, GPS logging, edge deployment, or depth estimation.

## Important Limitations

- A small dataset may not generalize to all Nigerian roads.
- Results depend on the quality and geographic diversity of the collected data.
- Bounding boxes show location but do not directly measure pothole depth.
- FPS depends on the computer, camera resolution, and inference settings.
- A research prototype is not automatically a safety-certified driving system.
