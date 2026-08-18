# Producer-Consumer Handshake - Pair 08

## Thông tin chung

- Pair: 08
- Producer: Core Business
- Consumer: Analytics Service
- Event type đã kiểm tra: `business.alert.created`, `business.policy.decision.created`, `business.alert.resolved`
- EventVersion hiện tại: `1.0`

## Contract canonical

- Canonical schema nằm trong thư mục `schema/`.
- Consumer không tự sửa schema riêng.
- Mọi thay đổi phải quay lại negotiation và cập nhật version.

## Sample đã đối chiếu

- `samples/valid/business.alert.created/01-valid.json`
- `samples/valid/business.alert.created/02-boundary.json`
- `samples/valid/business.policy.decision.created/01-valid.json`
- `samples/valid/business.policy.decision.created/02-boundary.json`
- `samples/valid/business.alert.resolved/01-valid.json`
- `samples/valid/business.alert.resolved/02-boundary.json`

## Duplicate và idempotency

- Consumer nhận biết duplicate theo `eventId`.
- Nếu cùng `eventId` đến lại, Consumer không lặp business action.
- `correlationId` chỉ phục vụ trace giữa các event trong cùng luồng.

## Retry và DLQ assumption

- Retry owner: Consumer.
- Số lần retry dự kiến: 3 lần.
- Sau khi retry hết giới hạn, message chuyển DLQ hoặc cơ chế cách ly tương đương.
- Chưa kiểm tra broker-level trong Lab 03.

## Kết luận

- READY

## Xác nhận

- Producer representative:
- Consumer representative:
