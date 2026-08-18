# Giải thích chi tiết bài Lab 03 Queue-Async cho 4 Pair Analytics

Tài liệu này giải thích rõ ràng mục đích, cấu trúc, cách làm và cách chấm của phần Queue-Async trong Lab 03, chỉ áp dụng cho 4 pair liên quan Analytics:

- Pair 06: IoT Ingestion -> Analytics
- Pair 07: Camera Stream / AI Vision -> Analytics
- Pair 08: Core Business -> Analytics
- Pair 09: Access Gate -> Analytics

## 1. Bài này đang làm gì?

Ở Lab 02, mỗi nhóm đã xác định Event Contract ở mức thỏa thuận giữa Producer và Consumer. Sang Lab 03, nhiệm vụ không còn là thiết kế lại hợp đồng nữa, mà là biến hợp đồng đó thành bộ kiểm thử có thể chạy được.

Nói ngắn gọn, bài này trả lời 4 câu hỏi:

1. Event có đúng format đã chốt không?
2. Dữ liệu hợp lệ có đi qua được schema không?
3. Dữ liệu sai có bị từ chối đúng cách không?
4. Producer và Consumer đã thống nhất cách xử lý duplicate, retry, DLQ, versioning chưa?

Đây là kiểm thử contract cho Queue async, không phải kiểm thử REST.

## 2. Vì sao không dùng Postman như REST?

Queue async khác REST ở chỗ:

- Không có endpoint HTTP để gọi trực tiếp.
- Dữ liệu được truyền theo event/message.
- Mục tiêu chính là kiểm tra cấu trúc event và quy tắc xử lý event.

Vì vậy Lab 03 cho Queue async yêu cầu:

- Event Contract.
- JSON Schema.
- Valid samples.
- Invalid samples.
- Script kiểm thử tự động.
- Report làm bằng chứng.
- Handshake giữa Producer và Consumer.

Không được biến Queue thành REST chỉ để dùng Postman.

## 3. 4 pair Analytics gồm những gì?

### Pair 06 - IoT Ingestion -> Analytics

Producer phát event từ thiết bị IoT, Consumer là Analytics Service.

Event trọng tâm:

- `telemetry.ingested`
- `device.status.changed`

Mục tiêu là kiểm tra dữ liệu cảm biến, trạng thái thiết bị, và việc Analytics có thể aggregate dữ liệu đúng hay không.

### Pair 07 - Camera Stream / AI Vision -> Analytics

Producer là Camera Stream hoặc AI Vision, Consumer là Analytics Service.

Event trọng tâm:

- `camera.motion.detected`
- `camera.frame.analyzed`
- `camera.status.changed`

Mục tiêu là kiểm tra sự kiện phát hiện chuyển động, phân tích frame, và thay đổi trạng thái camera.

### Pair 08 - Core Business -> Analytics

Producer là Core Business, Consumer là Analytics Service.

Event trọng tâm:

- `business.alert.created`
- `business.policy.decision.created`
- `business.alert.resolved`

Mục tiêu là theo dõi vòng đời cảnh báo và quyết định policy.

### Pair 09 - Access Gate -> Analytics

Producer là Access Gate, Consumer là Analytics Service.

Event trọng tâm:

- `access.log.created`
- `access.denied`

Mục tiêu là thống kê lượt vào/ra, kiểm tra `direction`, và đo tỷ lệ bị từ chối.

## 4. Cấu trúc thư mục cần có

Mỗi pair phải có các phần sau:

```text
pair-xx-.../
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

Ý nghĩa từng phần:

- `event-contract.md`: mô tả hợp đồng nghiệp vụ và payload tối thiểu.
- `schema/`: JSON Schema machine-readable để validate event.
- `samples/valid/`: dữ liệu hợp lệ phải PASS.
- `samples/invalid/`: dữ liệu sai cố ý phải FAIL.
- `scripts/test-event-contract.js`: script chạy test tự động.
- `event-test-matrix.md`: bảng test case Q01-Q09.
- `producer-consumer-handshake.md`: biên bản xác nhận giữa hai bên.
- `reports/event-contract-test.txt`: bằng chứng test đã chạy.

## 5. Envelope chung của event

Tất cả event nên dùng chung envelope:

```json
{
  "eventId": "EVT-001",
  "eventType": "domain.event.name",
  "eventVersion": "1.0",
  "occurredAt": "2026-08-13T01:00:00Z",
  "correlationId": "COR-001",
  "source": "producer-service",
  "data": {}
}
```

Giải thích field:

- `eventId`: định danh duy nhất của một event.
- `eventType`: loại event nghiệp vụ.
- `eventVersion`: phiên bản contract.
- `occurredAt`: thời điểm event xảy ra, chuẩn ISO 8601 UTC.
- `correlationId`: nối nhiều event cùng một luồng nghiệp vụ.
- `source`: service phát sinh event.
- `data`: payload nghiệp vụ chính.

Hai field quan trọng dễ nhầm:

- `eventId` dùng để idempotency.
- `correlationId` dùng để trace.

Không thay thế cho nhau.

## 6. JSON Schema dùng để làm gì?

JSON Schema là phần machine-readable của contract.

Nó giúp kiểm tra:

- Thiếu field bắt buộc.
- Sai kiểu dữ liệu.
- Sai enum.
- Sai format timestamp.
- Sai `eventType` hoặc `source`.
- Có extra field ngoài hợp đồng nếu `additionalProperties: false`.

Trong Lab 03, schema là cơ sở để script quyết định PASS/FAIL.

## 7. Valid sample và invalid sample

### Valid sample

Là event được tạo đúng theo contract.

Mỗi event type nên có ít nhất 2 valid sample:

- Một sample bình thường.
- Một sample biên hoặc cận biên.

### Invalid sample

Là event cố ý sai contract.

Mỗi event type nên có ít nhất 3 invalid sample, ví dụ:

- Thiếu field bắt buộc.
- Sai enum.
- Sai timestamp.
- Sai `eventType`.
- Sai `source`.

Nguyên tắc của invalid sample:

- Mỗi file nên sai một lỗi chính để dễ debug.
- Không nên làm file sai quá nhiều thứ cùng lúc.

## 8. Script kiểm thử hoạt động thế nào?

Script `scripts/test-event-contract.js` có nhiệm vụ:

1. Đọc schema tương ứng.
2. Duyệt tất cả file trong `samples/valid`.
3. Validate từng file valid, file nào pass thì in PASS.
4. Duyệt tất cả file trong `samples/invalid`.
5. Validate từng file invalid, file nào bị từ chối thì in PASS expected-invalid.
6. Nếu có valid bị fail hoặc invalid lại pass thì script trả exit code khác 0.

Ý nghĩa:

- Valid PASS nghĩa là event đúng hợp đồng.
- Invalid FAIL nghĩa là schema chặn đúng lỗi.

## 9. Test matrix Q01-Q09 nói gì?

### Q01

Event hợp lệ, đủ field, đúng type.

Kỳ vọng: schema PASS.

### Q02

Thiếu field bắt buộc.

Kỳ vọng: schema FAIL.

### Q03

Sai enum, type, hoặc format.

Kỳ vọng: schema FAIL.

### Q04

`eventType` hoặc `source` không đúng contract.

Kỳ vọng: schema FAIL.

### Q05

Cùng `eventId` xuất hiện hai lần.

Kỳ vọng: Consumer phải idempotent, không lặp business action.

### Q06

Consumer xử lý lỗi.

Kỳ vọng: ghi rõ retry owner, số lần thử, hoặc chiến lược retry.

### Q07

Retry hết giới hạn.

Kỳ vọng: có DLQ hoặc cơ chế cách ly message lỗi.

### Q08

`eventVersion` không hỗ trợ.

Kỳ vọng: từ chối hoặc xử lý theo quy tắc versioning đã chốt.

### Q09

Event đến trễ hoặc out-of-order.

Kỳ vọng: ghi rõ quy tắc xử lý theo domain.

## 10. Handshake giữa Producer và Consumer là gì?

Handshake là biên bản xác nhận sau khi cả hai bên đọc schema và test samples.

File `producer-consumer-handshake.md` thường phải có:

- Tên pair.
- Tên Producer và Consumer.
- Danh sách event type đã kiểm tra.
- Schema canonical hiện tại.
- Sample đã đối chiếu.
- Quy tắc duplicate và idempotency.
- Retry/DLQ assumption.
- Kết luận READY hoặc NOT READY.

Mục đích của handshake là ghi nhận rằng hai bên đã đồng thuận với contract hiện tại.

## 11. Vì sao phải có report?

Report là bằng chứng chạy thật.

Trong Lab 03, report giúp chứng minh:

- Có test tự động.
- Có valid pass.
- Có invalid fail như mong đợi.
- Không chỉ có file mô tả mà còn có output thực thi.

Vì thế mỗi pair cần file `reports/event-contract-test.txt`.

## 12. Cách kiểm tra kết quả đạt yêu cầu

Một pair được xem là đạt nếu có đủ:

- Event contract rõ ràng.
- Schema đúng với contract.
- Ít nhất 2 valid samples.
- Ít nhất 3 invalid samples.
- Script chạy được bằng Node.js.
- Report test đã lưu.
- Test matrix có Q01-Q09.
- Handshake có READY hoặc NOT READY.

## 13. Các lỗi hay gặp

- Nhầm `eventId` với `correlationId`.
- Dùng schema khác nhau giữa Producer và Consumer.
- Có valid sample nhưng không có invalid sample.
- Ghi retry chung chung mà không nói owner hoặc cơ chế DLQ.
- Dùng event để nhét dữ liệu quá lớn như ảnh/base64 mà không có lý do kiến trúc.
- Ghi contract nhưng không có script chạy được.

## 14. Nộp bài thế nào là hợp lý?

Bạn nên nộp đúng 4 pair Analytics này:

- Pair 06
- Pair 07
- Pair 08
- Pair 09

Không cần nộp các pair 04 và 05 nếu scope của bạn chỉ là Analytics.

## 15. Tóm tắt ngắn

Luồng chuẩn của bài này là:

```text
Event Contract -> JSON Schema -> Valid/Invalid Samples -> Automated Test -> Report -> Handshake
```

Nếu làm đúng, bài Lab 03 của Queue-Async sẽ chứng minh rằng event contract đã trở thành bộ kiểm thử dữ liệu có thể chạy, không chỉ là tài liệu mô tả.
