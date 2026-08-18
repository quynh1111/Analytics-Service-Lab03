# Hướng dẫn Lab 03 Queue-Async cho 4 Pair Analytics

Tài liệu này hướng dẫn phần Queue-Async của Lab 03 chỉ cho 4 pair liên quan Analytics:

- Pair 06: IoT Ingestion -> Analytics
- Pair 07: Camera Stream / AI Vision -> Analytics
- Pair 08: Core Business -> Analytics
- Pair 09: Access Gate -> Analytics

## 1. Mục tiêu

- Chuyển Event Contract của Lab 02 thành bộ kiểm thử chạy được.
- Có JSON Schema phản ánh đúng contract.
- Có valid samples và invalid samples.
- Có script kiểm thử tự động.
- Có report test làm bằng chứng.
- Có file handshake giữa Producer và Consumer.

## 2. Cấu trúc thư mục

Mỗi pair có cùng cấu trúc:

```text
queue-contract-tests/
└── pair-xx-.../
    ├── event-contract.md
    ├── event-test-matrix.md
    ├── producer-consumer-handshake.md
    ├── schema/
      ├── samples/
    │   ├── valid/
    │   └── invalid/
    ├── scripts/
    │   └── test-event-contract.js
    └── reports/
        └── event-contract-test.txt
```

## 3. Pair đang triển khai

### Pair 06 - IoT Ingestion -> Analytics

- Event trọng tâm: `telemetry.ingested`, `device.status.changed`
- Topic/Queue: `iot.telemetry`
- Mục đích: kiểm tra telemetry, trạng thái thiết bị, idempotency, retry và DLQ assumption.

### Pair 07 - Camera Stream / AI Vision -> Analytics

- Event trọng tâm: `camera.motion.detected`, `camera.frame.analyzed`, `camera.status.changed`
- Topic/Queue: `camera.events`
- Mục đích: kiểm tra motion, frame analyzed, imageRef, confidence, trạng thái camera.

### Pair 08 - Core Business -> Analytics

- Event trọng tâm: `business.alert.created`, `business.policy.decision.created`, `business.alert.resolved`
- Topic/Queue: `business.events`
- Mục đích: kiểm tra alert lifecycle, policy decision, resolution status.

### Pair 09 - Access Gate -> Analytics

- Event trọng tâm: `access.log.created`, `access.denied`
- Topic/Queue: `access.events`
- Mục đích: kiểm tra direction, card_id_hash, deny_reason, thống kê deny.

## 4. Quy trình thực hiện

1. Đọc `event-contract.md` của pair tương ứng.
2. Đối chiếu `event-test-matrix.md` để hiểu các case Q01-Q09.
3. Kiểm tra `schema/*.schema.json` để xác nhận contract machine-readable.
4. Đọc `samples/valid/` và `samples/invalid/` để hiểu dữ liệu test.
5. Chạy script:

```powershell
node .\queue-contract-tests\pair-06-iot-analytics\scripts\test-event-contract.js
node .\queue-contract-tests\pair-07-camera-stream-analytics\scripts\test-event-contract.js
node .\queue-contract-tests\pair-08-core-business-analytics\scripts\test-event-contract.js
node .\queue-contract-tests\pair-09-access-gate-analytics\scripts\test-event-contract.js
```

6. Lưu output vào `reports/event-contract-test.txt` của từng pair.

## 5. Kết quả mong đợi

Mỗi pair phải có:

- Ít nhất 2 valid samples.
- Ít nhất 3 invalid samples.
- Script chạy và trả về PASS cho valid cases.
- Script từ chối invalid cases.
- File handshake ghi rõ Producer, Consumer, schema canonical, idempotency, retry/DLQ assumption.

## 6. Checklist nộp bài

- [ ] Chỉ nộp 4 pair Analytics: 06, 07, 08, 09.
- [ ] Có `event-contract.md` cho từng pair.
- [ ] Có JSON Schema cho từng event trọng tâm.
- [ ] Có valid/invalid samples.
- [ ] Có `scripts/test-event-contract.js`.
- [ ] Có `reports/event-contract-test.txt`.
- [ ] Có `event-test-matrix.md`.
- [ ] Có `producer-consumer-handshake.md`.
- [ ] Không tạo REST giả cho luồng Queue.

## 7. Ghi chú quan trọng

- Consumer không tự sửa schema riêng.
- `eventId` dùng cho idempotency.
- `correlationId` chỉ để trace luồng nghiệp vụ.
- Retry/DLQ ở Lab 03 chỉ cần nêu giả định hoặc expected behavior, chưa bắt buộc broker-level.
