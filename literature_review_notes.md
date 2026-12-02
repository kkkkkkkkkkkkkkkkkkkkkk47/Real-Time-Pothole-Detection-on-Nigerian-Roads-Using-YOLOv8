# Literature Review Notes

Project: Real-Time Pothole Detection on Nigerian Roads Using YOLOv8

## Comparison Table

| No. | Study | Context and dataset | Method | Reported result | Strength | Limitation or relevance to this project |
|---:|---|---|---|---|---|---|
| 1 | Oyinbo et al. (2020), *Towards an Improved Potholes Anomaly Detection Based on Discrete Wavelet Transform and Convolution Neural Network* | Nigerian road-anomaly context; exact dataset size and collection details require full-text verification | Median filtering, discrete wavelet transform, Canny edge extraction, CNN classification/detection | Preliminary results: about 96% accuracy, 95% precision, and 5% false-alarm rate | Directly relevant to Nigerian roads and illumination concerns | Uses handcrafted preprocessing and CNN rather than YOLOv8; preliminary results are not a modern real-time benchmark |
| 2 | Al-Shaghouri, Alkhatib and Berjaoui (2021), *Real-Time Pothole Detection Using Deep Learning* | 1,087 images containing more than 2,000 potholes; cellphone images plus internet images | SSD, YOLOv3 and YOLOv4 comparisons | YOLOv4: 81% recall, 85% precision, 85.39% mAP; approximately 20 FPS at 832x832 | Clear real-time benchmark with detection-distance discussion | Dataset is not Nigerian and combines sources with potentially different visual conditions; uses YOLOv4, not YOLOv8 |
| 3 | Prodhan and Hossain (2026), *Depth-Aware Pothole Detection Using YOLO and RT-DETR at the Edge* | PothRGBD dataset; 80% training and 20% validation; RGB-D data | YOLOv8n, YOLOv8n-Seg, YOLOv9t, RT-DETR-L and RT-DETR-X; RANSAC ground-plane correction | YOLOv8n-Seg mAP@50 0.9556, mAP@50-95 0.6758; YOLOv8n fastest at 3.6 ms; depth estimate 2.96 cm with pixel-precise segmentation | Shows how YOLOv8 can support severity/dimension measurement and edge inference | Requires RGB-D hardware and a specialized dataset; more complex than the proposed first Nigerian-road detector |
| 4 | *Using Stereo Vision and Transfer Learning to Identify Potholes on the Road* | Stereo-vision road data and datasets recorded on different days/light conditions; exact sample details require full-text verification | 3D plane reconstruction plus Mask R-CNN and YOLOv2 transfer learning | Reports promising pothole-identification accuracy without a single comparable headline metric in the extracted abstract | Addresses weather, lighting, and 3D road-surface structure | Depends on stereo/3D processing and older YOLOv2; does not establish Nigerian-road generalization |
| 5 | *AI-Powered YOLOv8-Based Intelligent Pothole Detection and Road Condition Monitoring System* | Public Kaggle pothole dataset; images annotated in YOLO format using Label Studio | YOLOv8 object detection | mAP@0.5 0.779 and mAP@0.5:0.95 0.512 | Closely matches the planned YOLOv8 workflow and annotation process | Public dataset is not Nigerian; reported real-time suitability needs hardware/FPS details and independent validation |
| 6 | More et al. (2025), *RoadAware: Real-Time Hazard Detection and Driver Awareness System for Mobile Devices* | Smartphone camera, accelerometer, gyroscope and GPS; exact pothole image dataset details require full-text verification | Multimodal sensing, computer vision, lane detection and driver alerts | Reports 93% pothole-identification accuracy and 0.5% sudden-braking false-positive rate | Demonstrates practical mobile deployment and alert integration | Broader hazard-awareness system rather than a pothole-only YOLOv8 study; the abstract does not establish Nigerian-road testing |
| 7 | Vidhwan and Maruthiram (2026), *AI-Driven Road Damage Assessment Using Drone-Captured Images and Deep Learning-Based Object Detection* | Merged RDD2022 and regional Spanish road-imagery datasets; UAV imagery | YOLOv4, YOLOv5, transformer-head YOLOv5 and YOLOv7 in a Django system | mAP@0.5: 26.8% YOLOv4, 59.9% YOLOv5, 65.7% transformer YOLOv5, 73.2% YOLOv7 | Combines data acquisition, detection and maintenance dashboard deployment | Uses drone imagery and non-Nigerian datasets; not YOLOv8 and not vehicle-mounted real-time road monitoring |
| 8 | *PWDR-YOLO: Enhanced Road Damage Detection* (2025) | RDD2022 road-damage dataset | YOLOv11n with P2 small-object head, WTConv, DynamicConv and REMA attention | mAP50 87.6%; precision and recall improved over YOLOv11n | Addresses small targets and complex backgrounds | Architecture is YOLOv11-focused and may be too complex for a student YOLOv8 implementation; RDD2022 is not Nigerian |
| 9 | Ghorbani et al. (2026), *RMR-P: Road Metadata-Aware Restoration for Pavement Inspection* | IVCNZ and PCM datasets with synthetic blur, defocus, noise and illumination degradations | Image-restoration network followed by clean-trained YOLO11s detector | Highest mAP50 in 7 of 8 held-out degradation conditions; examples improve from 0.140 to 0.427 and 0.060 to 0.233 | Directly highlights image-quality problems relevant to moving vehicle cameras | Focuses on restoration and YOLO11, not a Nigerian pothole dataset or a standalone YOLOv8 baseline |
| 10 | *Intelligent Road Anomaly Detection with Real-Time Notification System for Enhanced Road Safety* (2025) | Dataset and exact collection details require full-text verification | Real-time road-anomaly detection with notification | Relevant evidence is present in the paper, but exact pothole-specific metrics should be verified from the full text | Connects detection to real-time notification and road safety | Broad road-anomaly scope; does not by itself establish Nigerian conditions or a YOLOv8-specific contribution |

## Recurring Research Gaps

1. **Geographic gap:** Most studies use datasets from Lebanon, public international datasets, India/Asia, Europe, or mixed sources. The reviewed Nigerian study is valuable but predates YOLOv8 and reports preliminary results.
2. **Local-condition gap:** Nigerian road surfaces, drainage-related damage, traffic, dust, rain, camera quality, and lighting conditions are not adequately represented in the international datasets.
3. **Real-time evidence gap:** Some papers claim real-time suitability, but FPS, hardware, resolution, and end-to-end latency are not consistently reported together.
4. **Generalization gap:** Many systems are evaluated on one dataset or a random split. Cross-location testing on unseen Nigerian roads is uncommon.
5. **Deployment gap:** Detection is often evaluated offline, while fewer studies connect a lightweight detector to a practical webcam/mobile/video workflow and a usable alert or reporting interface.
6. **Measurement gap:** Depth and severity estimation are emerging topics, but they require additional sensors or labels. They should be treated as optional extensions rather than mandatory features for the first version of this project.

## Preliminary Research Gap Statement

Existing pothole-detection studies demonstrate that deep-learning and YOLO-family models can localize potholes accurately and, in some cases, operate in real time. However, most studies rely on datasets collected outside Nigeria or on broad international road-damage datasets. The available Nigerian study uses handcrafted image preprocessing and a CNN approach rather than a current YOLOv8 pipeline. There is therefore a need to evaluate a YOLOv8-based pothole detector using Nigerian road images and videos, with explicit testing under local variations in road surface, illumination, traffic, weather, and camera conditions. The study should report both detection quality and practical real-time performance.

## Proposed Contribution

Develop and evaluate a YOLOv8 pothole detector using a documented Nigerian-road dataset, then test it on held-out road scenes and video. The evaluation should report precision, recall, mAP@0.5, mAP@0.5:0.95, FPS, inference time, and false detections. The project should avoid claiming national coverage unless the data represent multiple Nigerian locations.

## Evidence Still To Verify

Before final submission, verify from the full text of each paper:

- Exact locations and collection dates
- Dataset train/validation/test split
- Number of images and pothole instances
- Hardware used for FPS or latency claims
- Whether reported accuracy is classification accuracy, detection precision, or mAP
- Whether the paper was peer reviewed, a conference paper, a preprint, or a project report
