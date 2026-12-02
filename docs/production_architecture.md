# Production Architecture for the Road Inspection System

## 1. System goal

Provide a reliable pothole detection and inspection service that supports image and video analysis, human review, monitoring, and maintenance reporting for Nigerian roads.

## 2. Core components

```mermaid
flowchart LR
    UI[Web Dashboard / Mobile Client]
    API[Inference API Service]
    Worker[Background Inference Worker]
    Model[Model Registry]
    DB[(Detection Database)]
    Review[Review / Administration Panel]
    Monitor[Monitoring and Logs]
    Storage[(Image / Video Storage)]

    UI --> API
    API --> Worker
    Worker --> Model
    Worker --> Storage
    Worker --> DB
    DB --> Review
    API --> Monitor
    Worker --> Monitor
```

## 3. Responsibilities by layer

### Frontend layer

- Upload images and videos
- Display results and confidence
- Show original and annotated versions
- Support review workflows
- Present trends, summaries, and maps

### API layer

- Accept requests from the UI
- Validate inputs
- Dispatch jobs to the inference worker
- Return standardized results
- Expose health and status endpoints

### Inference layer

- Load the correct model version
- Run preprocessing and prediction
- Filter detections by quality thresholds
- Optionally smooth across frames for video
- Produce structured detection output

### Data layer

- Store images, detections, timestamps, and metadata
- Keep model version history
- Track review and labeling states
- Support auditing and operational debugging

### Monitoring layer

- Track uptime, inference latency, fps, and errors
- Record model performance over time
- Notify operators when drift or failures occur

## 4. Recommended deployment model

### Option A: Local/prototype deployment

- Flask API service
- local image/video ingestion
- local model registry
- local dashboard

Suitable for: evaluation, demos, research validation.

### Option B: Server deployment

- Dockerized API and dashboard
- reverse proxy
- database and object storage
- model registry service
- monitoring stack

Suitable for: real road inspection service.

### Option C: Edge deployment

- camera or vehicle-mounted device
- optimized lightweight model
- local inference and queueing
- later upload of flagged events to the backend

Suitable for: real-time field deployment and mobile use.

## 5. Production requirements

- Model versioning
- API authentication and permission checks
- Secure file handling
- Storage quotas and cleanup policies
- Health endpoints and service checks
- Log correlation across API and workers
- Model rollback strategy
- Repeatable deployment through Docker or a similar platform

## 6. Operational workflow

1. A user uploads an image or submits a frame stream.
2. The API validates the request and creates a job.
3. The worker loads the configured model version.
4. Inference runs and produces detection results.
5. Results are saved and returned to the dashboard.
6. Operators review doubtful detections.
7. Accepted findings are logged for maintenance or reporting.
8. The dataset and metrics are updated to support retraining.

## 7. Design principle

The system should prioritize operational reliability and explainable decisions over a flashy demo. Real-world road inspection depends on consistent performance, accurate review, and trusted reporting.
