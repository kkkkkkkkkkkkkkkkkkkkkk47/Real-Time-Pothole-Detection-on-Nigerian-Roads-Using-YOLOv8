# Production Readiness Checklist

Use this checklist before calling the pothole detection system production-ready.

## Data and model

- [ ] A real Nigerian dataset is available and documented.
- [ ] Train/validation/test splits are location-aware and non-overlapping.
- [ ] Annotation quality is consistent across the dataset.
- [ ] Detection metrics are reported on a held-out Nigerian test set.
- [ ] Model versioning is in place.
- [ ] Model metadata includes training date, dataset version, and threshold policy.

## Inference quality

- [ ] Confidence thresholds are justified and documented.
- [ ] False positives are tracked and reviewed.
- [ ] Real-time video processing is tested under field-like conditions.
- [ ] Temporal smoothing is used for video streams where needed.
- [ ] Model performance is assessed under different lighting and weather conditions.

## Operations

- [ ] There is a stable API service with health checks.
- [ ] Logs capture failures, latency, and model version information.
- [ ] Monitoring and alerts are configured.
- [ ] There is a rollback plan for new model deployments.
- [ ] There is a support process for reviewing uncertain detections.

## Deployment

- [ ] The app is containerized or runs through a repeatable deployment pipeline.
- [ ] Resource usage and scaling requirements are documented.
- [ ] Storage and retention policies are defined.
- [ ] Security and access control requirements are in place.
- [ ] Backup and restore for results and model artifacts are planned.

## User value

- [ ] The dashboard clearly shows detections, confidence, and status.
- [ ] Operators can review and correct outcomes.
- [ ] Results can be exported or shared for maintenance decisions.
- [ ] There is a clear distinction between validated and uncertain detections.
- [ ] The system supports a real inspection workflow, not only a demo interaction.

## Sign-off rule

The system is not production-ready until the team has evidence that it performs reliably on real road conditions and supports operational review and maintenance decisions.
