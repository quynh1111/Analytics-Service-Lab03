# Event Test Matrix - Pair 09

| Mã | Tình huống | Kỳ vọng Lab 03 | Bằng chứng |
|---|---|---|---|
| Q01 | Event hợp lệ, đủ field, đúng type | Schema PASS | samples/valid/** |
| Q02 | Thiếu field bắt buộc, ví dụ eventId | Schema FAIL | samples/invalid/**/01-missing-eventId.json |
| Q03 | Sai enum/type/format | Schema FAIL | samples/invalid/**/02-invalid-*.json |
| Q04 | eventType hoặc source không đúng contract | Schema FAIL | samples/invalid/**/03-invalid-*.json |
| Q05 | Cùng eventId xuất hiện hai lần | Consumer idempotent theo eventId | Expected behavior |
| Q06 | Consumer xử lý lỗi | Ghi rõ owner retry, số lần thử, chiến lược backoff | Expected behavior |
| Q07 | Retry hết giới hạn | Chuyển sang DLQ hoặc cơ chế cách ly message lỗi | Expected behavior |
| Q08 | eventVersion không hỗ trợ | Từ chối hoặc xử lý theo quy tắc versioning đã chốt | Expected behavior |
| Q09 | Event đến trễ hoặc out-of-order | Ghi rõ quy tắc xử lý theo domain | Expected behavior |

## Ghi chú

- Q01-Q04 phải được script tự động kiểm tra trong Lab 03.
- Q05-Q09 là semantic test và expected behavior cho giai đoạn tích hợp tiếp theo.
- Retry/DLQ qua broker thật chưa bắt buộc ở Lab 03.
