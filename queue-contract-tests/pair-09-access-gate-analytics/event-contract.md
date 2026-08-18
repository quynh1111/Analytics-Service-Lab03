# Event Contract - Pair 09 Access Gate -> Analytics

## 1. Thông tin dependency

| Mục | Giá trị |
|---|---|
| Pair | 09 |
| Producer | Access Gate |
| Consumer | Analytics Service |
| Topic/Queue | `access.events` |
| Event trọng tâm | `access.log.created`, `access.denied` |
| Canonical contract owner | Producer |

## 2. Mục đích nghiệp vụ

- Access Gate phát hành log truy cập và deny event để Analytics thống kê lưu lượng và tỷ lệ từ chối.
- Consumer cần kiểm tra direction, card_id_hash, deny_reason, timestamp, idempotency và retry/DLQ.

## 3. Quy ước chung của envelope

```json
{
  "eventId": "EVT-09-access-log-created-001",
  "eventType": "access.log.created",
  "eventVersion": "1.0",
  "occurredAt": "2026-08-11T03:25:30Z",
  "correlationId": "COR-09-access-log-created-001",
  "source": "access-gate",
  "data": {
    "gate_id": "GATE-01",
    "direction": "IN",
    "card_id_hash": "sha256:abc123",
    "user_type": "student",
    "recorded_at": "2026-08-11T03:25:30Z"
  }
}
```

- `eventId` là định danh duy nhất của một event.
- `correlationId` dùng để nối nhiều event cùng một luồng nghiệp vụ.
- `source` phải là `access-gate`.
- `eventVersion` hiện tại là `1.0`.
- Consumer phải idempotent theo `eventId`.

## 4. Event trọng tâm và payload

## access.log.created

### Payload tối thiểu

```json
{
  "eventId": "EVT-09-access-log-created-001",
  "eventType": "access.log.created",
  "eventVersion": "1.0",
  "occurredAt": "2026-08-11T03:25:30Z",
  "correlationId": "COR-09-access-log-created-001",
  "source": "access-gate",
  "data": {
    "gate_id": "GATE-01",
    "direction": "IN",
    "card_id_hash": "sha256:abc123",
    "user_type": "student",
    "recorded_at": "2026-08-11T03:25:30Z"
  }
}
```

### Ràng buộc

- gate_id bắt buộc.
- direction chỉ nhận IN hoặc OUT.
- card_id_hash dùng hash thay vì card_id gốc.
- recorded_at là ISO 8601 UTC.

## access.denied

### Payload tối thiểu

```json
{
  "eventId": "EVT-09-access-denied-001",
  "eventType": "access.denied",
  "eventVersion": "1.0",
  "occurredAt": "2026-08-11T03:27:10Z",
  "correlationId": "COR-09-access-denied-001",
  "source": "access-gate",
  "data": {
    "gate_id": "GATE-01",
    "card_id_hash": "sha256:def456",
    "user_type": "student",
    "deny_reason": "INVALID_PERMISSION",
    "recorded_at": "2026-08-11T03:27:10Z"
  }
}
```

### Ràng buộc

- gate_id bắt buộc.
- deny_reason phải mô tả lý do từ chối.
- card_id_hash là định danh đã hash.
- recorded_at là ISO 8601 UTC.


## 5. Quy tắc kiểm thử

- JSON Schema phải phản ánh đúng contract đã chốt.
- Valid sample phải PASS.
- Invalid sample phải FAIL đúng lý do.
- Không tạo schema khác giữa Producer và Consumer cho cùng event.
- Các thay đổi contract phải quay lại negotiation và tăng version.

## 6. Bảng sự kiện

| Event | Mục đích | Điểm kiểm thử |
|---|---|---|
| `access.log.created` | Một lượt truy cập hợp lệ được ghi nhận. | direction enum, card_id_hash, user_type, recorded_at, idempotency |
| `access.denied` | Một lượt truy cập bị từ chối. | deny_reason, card_id_hash, user_type, thống kê deny |
