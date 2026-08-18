# Event Contract - Pair 08 Core Business -> Analytics

## 1. Thông tin dependency

| Mục | Giá trị |
|---|---|
| Pair | 08 |
| Producer | Core Business |
| Consumer | Analytics Service |
| Topic/Queue | `business.events` |
| Event trọng tâm | `business.alert.created`, `business.policy.decision.created`, `business.alert.resolved` |
| Canonical contract owner | Producer |

## 2. Mục đích nghiệp vụ

- Core Business phát hành alert và policy decision event để Analytics theo dõi vòng đời nghiệp vụ.
- Consumer cần kiểm tra alert_id, decision_id, severity, result, reason, duration và idempotency.

## 3. Quy ước chung của envelope

```json
{
  "eventId": "EVT-08-business-alert-created-001",
  "eventType": "business.alert.created",
  "eventVersion": "1.0",
  "occurredAt": "2026-08-11T03:22:00Z",
  "correlationId": "COR-08-business-alert-created-001",
  "source": "core-business",
  "data": {
    "alert_id": "ALT-001",
    "alert_type": "CAPACITY_LIMIT",
    "location": "BUILDING-A",
    "severity": "MEDIUM",
    "created_at": "2026-08-11T03:22:00Z"
  }
}
```

- `eventId` là định danh duy nhất của một event.
- `correlationId` dùng để nối nhiều event cùng một luồng nghiệp vụ.
- `source` phải là `core-business`.
- `eventVersion` hiện tại là `1.0`.
- Consumer phải idempotent theo `eventId`.

## 4. Event trọng tâm và payload

## business.alert.created

### Payload tối thiểu

```json
{
  "eventId": "EVT-08-business-alert-created-001",
  "eventType": "business.alert.created",
  "eventVersion": "1.0",
  "occurredAt": "2026-08-11T03:22:00Z",
  "correlationId": "COR-08-business-alert-created-001",
  "source": "core-business",
  "data": {
    "alert_id": "ALT-001",
    "alert_type": "CAPACITY_LIMIT",
    "location": "BUILDING-A",
    "severity": "MEDIUM",
    "created_at": "2026-08-11T03:22:00Z"
  }
}
```

### Ràng buộc

- alert_id bắt buộc.
- alert_type phải nằm trong enum đã thống nhất.
- severity phải nằm trong enum.
- created_at là ISO 8601 UTC.

## business.policy.decision.created

### Payload tối thiểu

```json
{
  "eventId": "EVT-08-business-policy-decision-created-001",
  "eventType": "business.policy.decision.created",
  "eventVersion": "1.0",
  "occurredAt": "2026-08-11T03:23:10Z",
  "correlationId": "COR-08-business-policy-decision-created-001",
  "source": "core-business",
  "data": {
    "decision_id": "DEC-001",
    "policy_id": "POL-001",
    "policy_type": "ACCESS_POLICY",
    "result": "ALLOW",
    "reason": "All conditions satisfied",
    "duration_ms": 12,
    "location": "GATE-01",
    "subject_type": "student",
    "decided_at": "2026-08-11T03:23:10Z"
  }
}
```

### Ràng buộc

- decision_id và policy_id bắt buộc.
- result phải là ALLOW hoặc DENY.
- duration_ms không được âm.
- decided_at là ISO 8601 UTC.

## business.alert.resolved

### Payload tối thiểu

```json
{
  "eventId": "EVT-08-business-alert-resolved-001",
  "eventType": "business.alert.resolved",
  "eventVersion": "1.0",
  "occurredAt": "2026-08-11T03:30:00Z",
  "correlationId": "COR-08-business-alert-resolved-001",
  "source": "core-business",
  "data": {
    "alert_id": "ALT-001",
    "resolution_status": "RESOLVED",
    "resolved_by": "operator",
    "resolved_at": "2026-08-11T03:30:00Z",
    "duration_ms": 480000
  }
}
```

### Ràng buộc

- alert_id bắt buộc.
- resolution_status phải nằm trong enum.
- duration_ms không được âm.
- resolved_at là ISO 8601 UTC.


## 5. Quy tắc kiểm thử

- JSON Schema phải phản ánh đúng contract đã chốt.
- Valid sample phải PASS.
- Invalid sample phải FAIL đúng lý do.
- Không tạo schema khác giữa Producer và Consumer cho cùng event.
- Các thay đổi contract phải quay lại negotiation và tăng version.

## 6. Bảng sự kiện

| Event | Mục đích | Điểm kiểm thử |
|---|---|---|
| `business.alert.created` | Core Business tạo cảnh báo mới. | alert_id, alert_type, severity, created_at, xử lý duplicate theo eventId |
| `business.policy.decision.created` | Core Business tạo quyết định policy. | decision_id, policy_id, result, reason, duration_ms, xử lý idempotency |
| `business.alert.resolved` | Core Business đóng vòng đời alert. | alert_id, resolution_status, duration, thời gian xử lý cảnh báo |
