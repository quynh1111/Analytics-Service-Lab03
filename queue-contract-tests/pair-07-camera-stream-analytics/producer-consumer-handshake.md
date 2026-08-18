# Producer-Consumer Handshake - Pair 07

## Thông tin chung

- Pair: 07
- Producer: Camera Stream / AI Vision
- Consumer: Analytics Service
- Event type đã kiểm tra: `camera.motion.detected`, `camera.frame.analyzed`, `camera.status.changed`
- EventVersion hiện tại: `1.0`

## Contract canonical

- Canonical schema nằm trong thư mục `schema/`.
- Consumer không tự sửa schema riêng.
- Mọi thay đổi phải quay lại negotiation và cập nhật version.

## Sample đã đối chiếu

- `samples/valid/camera.motion.detected/01-valid.json`
- `samples/valid/camera.motion.detected/02-boundary.json`
- `samples/valid/camera.frame.analyzed/01-valid.json`
- `samples/valid/camera.frame.analyzed/02-boundary.json`
- `samples/valid/camera.status.changed/01-valid.json`
- `samples/valid/camera.status.changed/02-boundary.json`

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
