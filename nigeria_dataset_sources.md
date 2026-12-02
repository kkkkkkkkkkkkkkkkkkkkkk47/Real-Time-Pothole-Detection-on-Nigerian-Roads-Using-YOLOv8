# Nigeria-Specific Dataset Sources

## Current finding

No verified, directly downloadable Nigeria-specific pothole image archive was found during the initial search on 2026-09-15. Do not label the existing `public_baseline` images as Nigerian data.

## Strongest leads

### Nigerian Roads Autonomous-Vehicle Dataset

- Article: https://journals.ijramt.com/index.php/ijramt/article/view/3168
- PDF: https://journals.ijramt.com/index.php/ijramt/article/view/3168/3229
- Reported size: 8,093 real-world Nigerian road images
- Reported scope: 22 classes, including potholes
- Collection context: Nigerian roads; authors affiliated with the Nigerian Defence Academy and Kaduna Polytechnic
- Access status: paper is readable, but no dataset archive, annotation download, or dataset-specific license was found

### Afe Babalola University dataset

- Article: https://journals.nipes.org/index.php/jstrissue/article/view/2309
- PDF: https://journals.nipes.org/index.php/jstrissue/article/view/2309/1432
- Reported size: 3,200 pothole images
- Collection context: Afe Babalola University, Ekiti State, Nigeria; multiple weather conditions
- Access status: no public image or annotation archive was found

### Ahmadu Bello University images

- Article: https://www.mecs-press.org/ijigsp/ijigsp-v16-n1/v16n1-3.html
- PDF: https://www.mecs-press.org/ijigsp/ijigsp-v16-n1/IJIGSP-V16-N1-3.pdf
- Collection context: Nigerian road-surface potholes under bright, hazy, and dim conditions
- Reported image size: 400x300 pixels after processing
- Access status: no public image or annotation archive was found

## Recommended data route

1. Contact the authors of the 8,093-image dataset and request images, YOLO annotations, class mapping, split information, and dataset license.
2. In parallel, collect original Nigerian road images or video with permission and record location, date, lighting, weather, device, and route.
3. Keep the public international dataset in `public_baseline/` for pretraining or a baseline only.
4. Put locally collected or author-provided Nigerian data in `dataset/` and reserve a complete route/video for testing.

## Important research rule

The final project should state exactly which images are Nigerian. A model trained only on international images cannot support the claim "detection on Nigerian roads" without Nigerian-specific evaluation data.
