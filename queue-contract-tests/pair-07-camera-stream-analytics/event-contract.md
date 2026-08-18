# Event Contract - Pair 07 Camera Stream -> Analytics

## 1. Thông tin dependency

| Mục | Giá trị |
|---|---|
| Pair | 07 |
| Producer | Camera Stream / AI Vision |
| Consumer | Analytics Service |
| Topic/Queue | `camera.events` |
| Event trọng tâm | `camera.motion.detected`, `camera.frame.analyzed`, `camera.status.changed` |
| Canonical contract owner | Producer |

## 2. Mục đích nghiệp vụ

- Camera Stream và AI Vision phát hành motion, frame analyzed và status event để Analytics aggregate và theo dõi camera.
- Consumer cần kiểm tra imageRef, confidence, detectionId, trạng thái camera, idempotency và retry/DLQ.

## 3. Quy ước chung của envelope

```json
{
  "eventId": "EVT-07-camera-motion-detected-001",
  "eventType": "camera.motion.detected",
  "eventVersion": "1.0",
  "occurredAt": "2026-08-11T03:20:10Z",
  "correlationId": "COR-07-camera-motion-detected-001",
  "source": "camera-stream",
  "data": {
    "cameraId": "CAM-A101-01",
    "locationId": "A101",
    "detectionId": "DET-001",
    "confidence": 0.95,
    "detectedAt": "2026-08-11T03:20:10Z"
  }
}
```

- `eventId` là định danh duy nhất của một event.
- `correlationId` dùng để nối nhiều event cùng một luồng nghiệp vụ.
- `source` phải là `camera-stream`.
- `eventVersion` hiện tại là `1.0`.
- Consumer phải idempotent theo `eventId`.

## 4. Event trọng tâm và payload

## camera.motion.detected

### Payload tối thiểu

```json
{
  "eventId": "EVT-07-camera-motion-detected-001",
  "eventType": "camera.motion.detected",
  "eventVersion": "1.0",
  "occurredAt": "2026-08-11T03:20:10Z",
  "correlationId": "COR-07-camera-motion-detected-001",
  "source": "camera-stream",
  "data": {
    "cameraId": "CAM-A101-01",
    "locationId": "A101",
    "detectionId": "DET-001",
    "confidence": 0.95,
    "detectedAt": "2026-08-11T03:20:10Z"
  }
}
```

### Ràng buộc

- cameraId, locationId và detectionId bắt buộc.
- confidence phải nằm trong khoảng 0..1.
- detectedAt là ISO 8601 UTC.
- Consumer nhận biết duplicate theo eventId.

## camera.frame.analyzed

### Payload tối thiểu

```json
{
  "eventId": "EVT-07-camera-frame-analyzed-001",
  "eventType": "camera.frame.analyzed",
  "eventVersion": "1.0",
  "occurredAt": "2026-08-11T03:20:12Z",
  "correlationId": "COR-07-camera-frame-analyzed-001",
  "source": "camera-stream",
  "data": {
    "cameraId": "CAM-A101-01",
    "locationId": "A101",
    "frameId": "FRAME-001",
    "detectionId": "DET-001",
    "imageRef": "camera/A101/FRAME-001",
    "analysisResult": "NORMAL",
    "confidence": 0.92,
    "analyzedAt": "2026-08-11T03:20:12Z"
  }
}
```

### Ràng buộc

- frameId và imageRef bắt buộc.
- analysisResult phải nằm trong enum đã chốt.
- confidence phải nằm trong khoảng 0..1.
- imageRef dùng để tham chiếu ảnh, không nhét ảnh lớn vào event.

## camera.status.changed

### Payload tối thiểu

```json
{
  "eventId": "EVT-07-camera-status-changed-001",
  "eventType": "camera.status.changed",
  "eventVersion": "1.0",
  "occurredAt": "2026-08-11T03:25:00Z",
  "correlationId": "COR-07-camera-status-changed-001",
  "source": "camera-stream",
  "data": {
    "cameraId": "CAM-A101-01",
    "locationId": "A101",
    "previousStatus": "ONLINE",
    "currentStatus": "OFFLINE",
    "changedAt": "2026-08-11T03:25:00Z"
  }
}
```

### Ràng buộc

- cameraId và locationId bắt buộc.
- previousStatus/currentStatus phải nằm trong enum.
- changedAt là ISO 8601 UTC.
- Consumer phải xử lý duplicate theo eventId.


## 5. Quy tắc kiểm thử

- JSON Schema phải phản ánh đúng contract đã chốt.
- Valid sample phải PASS.
- Invalid sample phải FAIL đúng lý do.
- Không tạo schema khác giữa Producer và Consumer cho cùng event.
- Các thay đổi contract phải quay lại negotiation và tăng version.

## 6. Bảng sự kiện

| Event | Mục đích | Điểm kiểm thử |
|---|---|---|
| `camera.motion.detected` | Camera phát hiện chuyển động trong khu vực giám sát. | confidence, detectionId, timestamp/location, imageRef thay vì ảnh lớn |
| `camera.frame.analyzed` | AI Vision phân tích xong frame của camera. | imageRef, confidence, detectionId, frameId, analysisResult |
| `camera.status.changed` | Trạng thái camera thay đổi. | previousStatus/currentStatus, timestamp, idempotency |
