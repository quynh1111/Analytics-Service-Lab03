# Event Contract - Pair 06 IoT Ingestion -> Analytics

## 1. Thông tin dependency

| Mục | Giá trị |
|---|---|
| Pair | 06 |
| Producer | IoT Ingestion |
| Consumer | Analytics Service |
| Topic/Queue | `iot.telemetry` |
| Event trọng tâm | `telemetry.ingested`, `device.status.changed` |
| Canonical contract owner | Producer |

## 2. Mục đích nghiệp vụ

- IoT Ingestion phát hành telemetry và device status event để Analytics aggregate và theo dõi trạng thái thiết bị.
- Consumer cần kiểm tra deviceId, zoneId, value/unit, timestamp, idempotency và retry/DLQ.

## 3. Quy ước chung của envelope

```json
{
  "eventId": "EVT-06-telemetry-ingested-001",
  "eventType": "telemetry.ingested",
  "eventVersion": "1.0",
  "occurredAt": "2026-08-11T09:15:00Z",
  "correlationId": "COR-06-telemetry-ingested-001",
  "source": "iot-ingestion",
  "data": {
    "deviceId": "SENSOR-001",
    "zoneId": "ZONE-A",
    "metric": "temperature",
    "value": 38.5,
    "unit": "celsius",
    "sampledAt": "2026-08-11T09:14:58Z"
  }
}
```

- `eventId` là định danh duy nhất của một event.
- `correlationId` dùng để nối nhiều event cùng một luồng nghiệp vụ.
- `source` phải là `iot-ingestion`.
- `eventVersion` hiện tại là `1.0`.
- Consumer phải idempotent theo `eventId`.

## 4. Event trọng tâm và payload

## telemetry.ingested

### Payload tối thiểu

```json
{
  "eventId": "EVT-06-telemetry-ingested-001",
  "eventType": "telemetry.ingested",
  "eventVersion": "1.0",
  "occurredAt": "2026-08-11T09:15:00Z",
  "correlationId": "COR-06-telemetry-ingested-001",
  "source": "iot-ingestion",
  "data": {
    "deviceId": "SENSOR-001",
    "zoneId": "ZONE-A",
    "metric": "temperature",
    "value": 38.5,
    "unit": "celsius",
    "sampledAt": "2026-08-11T09:14:58Z"
  }
}
```

### Ràng buộc

- deviceId và zoneId bắt buộc.
- metric phải nằm trong enum đã thống nhất.
- value là số và không được null.
- sampledAt là ISO 8601 UTC.

## device.status.changed

### Payload tối thiểu

```json
{
  "eventId": "EVT-06-device-status-changed-001",
  "eventType": "device.status.changed",
  "eventVersion": "1.0",
  "occurredAt": "2026-08-11T09:20:00Z",
  "correlationId": "COR-06-device-status-changed-001",
  "source": "iot-ingestion",
  "data": {
    "deviceId": "SENSOR-001",
    "zoneId": "ZONE-A",
    "previousStatus": "ONLINE",
    "currentStatus": "OFFLINE",
    "changedAt": "2026-08-11T09:20:00Z"
  }
}
```

### Ràng buộc

- deviceId và zoneId bắt buộc.
- previousStatus/currentStatus phải nằm trong enum.
- changedAt là ISO 8601 UTC.
- Consumer phát hiện duplicate theo eventId.


## 5. Quy tắc kiểm thử

- JSON Schema phải phản ánh đúng contract đã chốt.
- Valid sample phải PASS.
- Invalid sample phải FAIL đúng lý do.
- Không tạo schema khác giữa Producer và Consumer cho cùng event.
- Các thay đổi contract phải quay lại negotiation và tăng version.

## 6. Bảng sự kiện

| Event | Mục đích | Điểm kiểm thử |
|---|---|---|
| `telemetry.ingested` | Telemetry mới được ingest từ thiết bị. | deviceId, zoneId, metric, value, unit, timestamp/location, event đến trễ |
| `device.status.changed` | Trạng thái của thiết bị IoT thay đổi. | previousStatus/currentStatus, event đến trễ, idempotency |
