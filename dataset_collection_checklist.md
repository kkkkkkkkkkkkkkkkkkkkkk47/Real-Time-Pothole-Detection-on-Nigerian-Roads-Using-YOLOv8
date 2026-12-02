# Nigerian Road Dataset Collection Checklist

## Recommended minimum target

- 500 or more labelled images for the first baseline
- At least 100 images without potholes
- Images from at least 2 routes or locations where possible
- Daylight and lower-light examples where safe and available
- A separate video or route reserved for final testing

## Record for each image or video

- File name
- Location or route
- Date and time
- Weather condition
- Lighting condition
- Camera/device
- Camera position and approximate height
- Road type or surface
- Pothole present: yes/no
- Notes about blur, water, traffic, shadow, or obstruction

## Collection rules

1. Obtain permission where required and do not photograph people or vehicle plates unnecessarily.
2. Do not record while operating a vehicle by hand; use a passenger, mounted camera, or existing permitted footage.
3. Keep original files unchanged in an archive outside the training folders.
4. Extract video frames at a controlled interval to avoid near-duplicate images.
5. Keep frames from the same video or route in one split only.
6. Include difficult negative examples such as shadows, patches, drains, road markings, and dark stains.
7. Draw a bounding box around every visible pothole and review labels before training.

## YOLO label format

Each image has a matching `.txt` file with one row per pothole:

```text
0 center_x center_y width height
```

Coordinates must be normalized to values between 0 and 1. Class `0` is `pothole`.

## Folder placement

- `dataset/images/train/` and `dataset/labels/train/`: training data
- `dataset/images/val/` and `dataset/labels/val/`: validation data
- `dataset/images/test/` and `dataset/labels/test/`: held-out test data

Do not place an image in a split without its matching label file. For a negative image, create an empty label file with the same base name.

## Dataset log template

| File or video | Location/route | Date | Weather | Lighting | Device | Pothole count | Split | Notes |
|---|---|---|---|---|---|---:|---|---|
|  |  |  |  |  |  |  |  |  |
