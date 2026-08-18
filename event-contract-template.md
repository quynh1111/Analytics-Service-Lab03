# EVENT CONTRACT SƠ BỘ — DEPENDENCY QUEUE ASYNC

> Tài liệu này ghi nhận sơ bộ các hợp đồng sự kiện giữa **Analytics Service (Product A)** và các service cung cấp dữ liệu đầu vào trong Lab 02.
> Các nội dung chi tiết về AsyncAPI, retry policy, Dead-Letter Queue, delivery guarantee, retention và partition sẽ được hoàn thiện trong Lab 03.

---

## 1. Dependency số 06 — IoT Ingestion → Analytics Service
## 1.1. Thông tin dependency
Nội dung	Giá trị
Dependency	Pair 06
Producer	IoT Ingestion (Product B)
Consumer	Analytics Service (Product A)
Cơ chế	Message Queue / Event Bus
Event	telemetry.ingested, device.status.changed
Topic/Queue	iot.telemetry
Người ghi	Nhóm Analytics Service (Product A)
Ngày	11/08/2026
## 1.2. Mục đích nghiệp vụ

IoT Ingestion phát sinh event khi nhận được telemetry từ các thiết bị cảm biến hoặc khi trạng thái của thiết bị thay đổi.

Analytics Service sử dụng các event để:

Tiếp nhận và lưu trữ dữ liệu telemetry.
Aggregate dữ liệu theo giờ/ngày.
Tính toán các metric theo thiết bị hoặc khu vực.
Theo dõi trạng thái hoạt động của thiết bị.
Phát hiện thiết bị mất kết nối hoặc thay đổi trạng thái.
Cung cấp dữ liệu cho Dashboard.
Tổng hợp các chỉ số phục vụ TemperatureMetric và DailySummaryReport.
## 1.3. Event và Topic

Analytics Service cần nhận 2 loại event từ IoT Ingestion:

Event name	Topic/Queue	Mục đích
telemetry.ingested	iot.telemetry	Gửi dữ liệu telemetry mới từ cảm biến
device.status.changed	iot.telemetry	Thông báo khi trạng thái thiết bị thay đổi
Thành phần	Giá trị
Producer	IoT Ingestion
Consumer	Analytics Service
Topic/Queue	iot.telemetry
Cơ chế	Message Queue / Event Bus
Số loại event cần nhận	2

Quyết định của Analytics Service: Analytics Service cần nhận cả telemetry.ingested và device.status.changed để vừa aggregate dữ liệu cảm biến, vừa theo dõi trạng thái của các thiết bị IoT.

## 1.4. Payload tối thiểu
## 1.4.1. Event telemetry.ingested

Event được phát sinh khi IoT Ingestion nhận được một bản ghi telemetry từ thiết bị.

{
  "eventId": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "eventType": "telemetry.ingested",
  "occurredAt": "2026-08-11T09:15:00Z",
  "correlationId": "f1e2d3c4-b5a6-7890-abcd-ef1234567890",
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

Analytics Service sử dụng event này để:

Aggregate telemetry theo deviceId.
Aggregate telemetry theo zoneId.
Tính trung bình theo giờ/ngày.
Tính min, max và các metric liên quan.
Cung cấp dữ liệu cho Dashboard.
## 1.4.2. Event device.status.changed

Event được phát sinh khi trạng thái của thiết bị IoT thay đổi.

{
  "eventId": "b2c3d4e5-f6a7-8901-bcde-f12345678901",
  "eventType": "device.status.changed",
  "occurredAt": "2026-08-11T09:20:00Z",
  "correlationId": "a2b3c4d5-e6f7-8901-abcd-234567890123",
  "source": "iot-ingestion",
  "data": {
    "deviceId": "SENSOR-001",
    "zoneId": "ZONE-A",
    "previousStatus": "ONLINE",
    "currentStatus": "OFFLINE",
    "changedAt": "2026-08-11T09:20:00Z"
  }
}

Analytics Service sử dụng event này để:

Theo dõi trạng thái thiết bị.
Thống kê số thiết bị ONLINE / OFFLINE.
Xác định thiết bị mất kết nối.
Tổng hợp trạng thái thiết bị theo khu vực.
Phục vụ các KPI về tình trạng hệ thống IoT.
## 1.5. Khóa aggregate

Để phục vụ yêu cầu aggregate theo giờ/ngày, cần thống nhất khóa dùng để nhóm dữ liệu.

Đề xuất sơ bộ

Analytics Service sử dụng:

deviceId
zoneId
time_bucket

Trong đó:

Khóa	Ý nghĩa
deviceId	Xác định thiết bị phát sinh telemetry
zoneId	Xác định khu vực của thiết bị
time_bucket	Khoảng thời gian aggregate theo giờ/ngày

Ví dụ:

deviceId = SENSOR-001
zoneId   = ZONE-A
date     = 2026-08-11
hour     = 09

Điểm cần đàm phán: Analytics Service cần thống nhất với Provider về việc aggregate chính theo deviceId, zoneId hay kết hợp cả hai.

Trong Lab 02, chỉ ghi nhận thỏa thuận sơ bộ; chưa cần chốt thiết kế aggregate chi tiết.

## 1.6. Ràng buộc sơ bộ
Vấn đề	Quyết định tạm thời
eventId bắt buộc	Có
eventType bắt buộc	Có
occurredAt bắt buộc	Có
correlationId bắt buộc	Có
source bắt buộc	Có
deviceId bắt buộc	Có
zoneId	Cần thống nhất với Provider
Timestamp	ISO 8601 UTC
value được null	Không đối với telemetry.ingested hợp lệ
Event có thể gửi trùng	Có
Consumer phải idempotent	Có
Retry	Đặc tả tại Lab 03
Dead-Letter Queue	Đặc tả tại Lab 03
## 1.7. Error case / Issue cần nghĩ trước

Các vấn đề cần được hai bên thống nhất trong quá trình đàm phán:

Dữ liệu telemetry sai định dạng.
Thiếu deviceId, zoneId hoặc correlationId.
Producer và Consumer hiểu khác nhau về trạng thái ONLINE / OFFLINE.
Event bị gửi trùng hoặc được retry gây xử lý lặp.
Event đến không đúng thứ tự.
Consumer không xử lý được event.
Lỗi hoặc timeout ở downstream.
---
## 2. Dependency số 07 — Camera Stream → Analytics Service
## 2.1. Thông tin dependency
Nội dung	Giá trị
Dependency	Pair 07
Producer	Camera Stream / AI Vision (Product B)
Consumer	Analytics Service (Product A)
Cơ chế	Message Queue / Event Bus
Event	camera.motion.detected / camera.frame.analyzed / camera.status.changed
Topic/Queue	camera.events
Người ghi	Nhóm Analytics Service (Product A)
Ngày	11/08/2026
## 2.2. Mục đích nghiệp vụ

Camera Stream / AI Vision phát sinh các event liên quan đến hoạt động của camera và kết quả phân tích hình ảnh.

Analytics Service sử dụng các event để:

Ghi nhận chuyển động được phát hiện.
Theo dõi kết quả phân tích frame.
Ghi nhận trạng thái hoạt động của camera.
Thống kê số lượng motion/detection.
Tổng hợp các sự kiện bất thường.
Theo dõi tình trạng camera online/offline.
Kết hợp dữ liệu camera với dữ liệu IoT, Access Gate và Core Business.
Cung cấp dữ liệu tổng hợp cho Dashboard.
## 2.3. Event và Topic
Thành phần	Giá trị
Event 1	camera.motion.detected
Event 2	camera.frame.analyzed
Event 3	camera.status.changed
Topic/Queue	camera.events
Producer	Camera Stream / AI Vision
Consumer	Analytics Service
## 2.4. Event 1 — camera.motion.detected
Mục đích

Event được phát sinh khi hệ thống Camera Stream / AI Vision phát hiện chuyển động trong khu vực được giám sát.

{
  "eventId": "660e8400-e29b-41d4-a716-446655440001",
  "eventType": "camera.motion.detected",
  "occurredAt": "2026-08-11T03:20:10Z",
  "correlationId": "8e555951-f30c-52e5-b827-557766551111",
  "source": "camera-stream",
  "data": {
    "cameraId": "CAM-A101-01",
    "locationId": "A101",
    "detectionId": "DET-001",
    "confidence": 0.95,
    "detectedAt": "2026-08-11T03:20:10Z"
  }
}
## 2.5. Event 2 — camera.frame.analyzed
Mục đích

Event được phát sinh khi một frame từ camera đã được hệ thống AI Vision phân tích.

{
  "eventId": "770e8400-e29b-41d4-a716-446655440002",
  "eventType": "camera.frame.analyzed",
  "occurredAt": "2026-08-11T03:20:12Z",
  "correlationId": "8e555951-f30c-52e5-b827-557766551111",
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
## 2.6. Event 3 — camera.status.changed
Mục đích

Event được phát sinh khi trạng thái của camera thay đổi.

{
  "eventId": "880e8400-e29b-41d4-a716-446655440003",
  "eventType": "camera.status.changed",
  "occurredAt": "2026-08-11T03:25:00Z",
  "correlationId": "9f666062-a41d-63f6-c938-668877662222",
  "source": "camera-stream",
  "data": {
    "cameraId": "CAM-A101-01",
    "locationId": "A101",
    "previousStatus": "ONLINE",
    "currentStatus": "OFFLINE",
    "changedAt": "2026-08-11T03:25:00Z"
  }
}
## 2.7. Ràng buộc sơ bộ
Vấn đề	Quyết định tạm thời
eventId bắt buộc	Có
eventType bắt buộc	Có
occurredAt bắt buộc	Có
correlationId bắt buộc	Có
Timestamp	ISO 8601 UTC
cameraId bắt buộc	Có
locationId bắt buộc	Có
detectionId	Có đối với event liên quan detection
imageRef	Sử dụng để tham chiếu frame/ảnh
Event có thể gửi trùng	Có
Consumer phải idempotent	Có
Retry	Đặc tả tại Lab 03
Dead-Letter Queue	Đặc tả tại Lab 03
## 2.8. Error case / Issue cần nghĩ trước
Dữ liệu event sai định dạng.
Thiếu thông tin định danh hoặc correlationId.
Consumer và Provider hiểu khác nhau về trạng thái nghiệp vụ.
Trùng event hoặc retry gây xử lý lặp.
Event đến không đúng thứ tự.
Camera mất kết nối.
AI Vision không trả về kết quả phân tích.
imageRef không tồn tại hoặc không thể truy cập.
Timeout hoặc lỗi downstream.
## 2.9. Câu hỏi cần thống nhất khi đàm phán
Có gửi ảnh thật trong event hay chỉ gửi imageRef?
Event camera.motion.detected có bắt buộc confidence không?
detectionId có bắt buộc đối với camera.frame.analyzed không?
Những giá trị nào được phép cho analysisResult?
Những trạng thái nào được phép cho camera.status.changed?
Camera offline bao lâu thì phát camera.status.changed?
Nếu event bị gửi lại, Analytics xử lý idempotency bằng eventId hay detectionId/frameId?
## 2.10. Nội dung chuyển sang Lab 03
AsyncAPI schema chi tiết cho 3 event.
Retry policy.
Dead-Letter Queue.
Delivery guarantee.
Chính sách xử lý duplicate event.
Quy tắc xử lý event đến không đúng thứ tự.
Quy định retention của topic/queue.
Quy định consumer group.
Quy định partition nếu sử dụng Event Bus.
Tóm lại

Cấu trúc đúng là:

2. Dependency số 07
├── 2.1. Thông tin dependency
├── 2.2. Mục đích nghiệp vụ
├── 2.3. Event và Topic
├── 2.4. Event 1 — camera.motion.detected
├── 2.5. Event 2 — camera.frame.analyzed
├── 2.6. Event 3 — camera.status.changed
├── 2.7. Ràng buộc sơ bộ
├── 2.8. Error case / Issue cần nghĩ trước
├── 2.9. Câu hỏi cần thống nhất
└── 2.10. Nội dung chuyển sang Lab 03

---

## 3. Dependency số 08 — Core Business → Analytics Service
## 3.1. Thông tin dependency
Nội dung	Giá trị
Dependency	Pair 08
Producer	Core Business (Product B)
Consumer	Analytics Service (Product A)
Cơ chế	Message Queue / Event Bus
Event	business.alert.created, business.policy.decision.created, business.alert.resolved
Topic/Queue	business.events
Người ghi	Nhóm Analytics Service (Product A)
Ngày	11/08/2026
## 3.2. Mục đích nghiệp vụ

Core Business phát sinh các event liên quan đến cảnh báo và quyết định nghiệp vụ. Analytics Service cần tiêu thụ cả ba loại event để theo dõi đầy đủ vòng đời và kết quả xử lý nghiệp vụ.

Analytics Service sử dụng các event để:

Ghi nhận cảnh báo mới được tạo.
Ghi nhận các quyết định policy ra/vào.
Ghi nhận cảnh báo đã được xử lý.
Tính toán số lượng cảnh báo phát sinh.
Tính toán số lượng cảnh báo đã được giải quyết.
Theo dõi trạng thái và vòng đời của cảnh báo.
Phân tích các quyết định policy theo thời gian, khu vực và loại quyết định.
Kết hợp dữ liệu nghiệp vụ với dữ liệu IoT, Camera và Access Gate.
Tạo KPI vận hành.
Cung cấp dữ liệu tổng hợp cho Dashboard.
## 3.3. Event và Topic

Analytics Service cần nhận cả 3 loại event từ Core Business:

Event name	Topic/Queue	Mục đích
business.alert.created	business.events	Khi một cảnh báo mới được tạo
business.policy.decision.created	business.events	Khi Core Business kiểm tra policy và đưa ra quyết định
business.alert.resolved	business.events	Khi một cảnh báo đã được xử lý/giải quyết
Thành phần	Giá trị
Producer	Core Business
Consumer	Analytics Service
Topic/Queue	business.events
Cơ chế	Message Queue / Event Bus
Số loại event cần nhận	3

Quyết định của Analytics Service: Analytics cần nhận cả 3 event để có đầy đủ dữ liệu về quá trình phát sinh → quyết định → giải quyết cảnh báo.

## 3.4. Payload tối thiểu
## 3.4.1. business.alert.created

Event được phát sinh khi Core Business tạo một cảnh báo mới.

{
  "eventId": "880e8400-e29b-41d4-a716-446655440003",
  "eventType": "business.alert.created",
  "occurredAt": "2026-08-11T03:22:00Z",
  "correlationId": "af777173-b52e-74g7-d049-779988773333",
  "source": "core-business",
  "data": {
    "alert_id": "ALT-001",
    "alert_type": "CAPACITY_LIMIT",
    "location": "BUILDING-A",
    "severity": "MEDIUM",
    "created_at": "2026-08-11T03:22:00Z"
  }
}

Analytics sử dụng event này để ghi nhận cảnh báo mới phát sinh.

## 3.4.2. business.policy.decision.created

Event được phát sinh mỗi khi Core Business kiểm tra policy ra/vào và đưa ra quyết định.

{
  "eventId": "990f9511-f30c-52e5-b827-668877664444",
  "eventType": "business.policy.decision.created",
  "occurredAt": "2026-08-11T03:23:10Z",
  "correlationId": "bf888284-c63f-85h8-e158-880099884444",
  "source": "core-business",
  "data": {
    "decision_id": "DEC-001",
    "policy_type": "ACCESS_POLICY",
    "decision": "ALLOW",
    "location": "GATE-01",
    "subject_type": "student",
    "decided_at": "2026-08-11T03:23:10Z"
  }
}

Analytics sử dụng event này để:

Thống kê số lượng quyết định policy.
Phân tích tỷ lệ ALLOW / DENY.
Theo dõi quyết định theo cổng, khu vực và thời gian.
Tạo KPI liên quan đến policy.
## 3.4.3. business.alert.resolved

Event được phát sinh khi một cảnh báo đã được xử lý xong.

{
  "eventId": "aa0fa622-a41d-63f6-c938-779988775555",
  "eventType": "business.alert.resolved",
  "occurredAt": "2026-08-11T03:30:00Z",
  "correlationId": "cf999395-d74f-96i9-f269-991100995555",
  "source": "core-business",
  "data": {
    "alert_id": "ALT-001",
    "resolution_status": "RESOLVED",
    "resolved_by": "operator",
    "resolved_at": "2026-08-11T03:30:00Z"
  }
}

Analytics sử dụng event này để:

Cập nhật trạng thái cảnh báo.
Tính số lượng cảnh báo đã giải quyết.
Tính thời gian xử lý cảnh báo.
Phân tích tỷ lệ cảnh báo được giải quyết.
Phục vụ KPI về hiệu quả xử lý cảnh báo.
## 3.5. Ràng buộc sơ bộ
Vấn đề	Quyết định tạm thời
eventId bắt buộc	Có
eventType bắt buộc	Có
occurredAt bắt buộc	Có
correlationId bắt buộc	Có
source bắt buộc	Có
Timestamp	ISO 8601 UTC
alert_id bắt buộc	Có đối với alert.created và alert.resolved
decision_id bắt buộc	Có đối với policy.decision.created
alert_type bắt buộc	Có đối với alert.created
severity	Có đối với cảnh báo
decision bắt buộc	Có đối với policy.decision.created
resolution_status bắt buộc	Có đối với alert.resolved
Event có thể gửi trùng	Có
Consumer phải idempotent	Có
Retry	Đặc tả tại Lab 03
Dead-Letter Queue	Đặc tả tại Lab 03
## 3.6. Analytics xử lý 3 event như thế nào?
                    Core Business
                         │
            ┌────────────┼────────────┐
            │            │            │
            ▼            ▼            ▼
   alert.created   policy.decision   alert.resolved
                         .created
            │            │            │
            └────────────┼────────────┘
                         ▼
                business.events
                         │
                         ▼
                 Analytics Service
                         │
              ┌──────────┼──────────┐
              ▼          ▼          ▼
          Alert KPI  Policy KPI  Resolution KPI
              │          │          │
              └──────────┼──────────┘
                         ▼
                      Dashboard
Luồng nghiệp vụ
1. Core tạo cảnh báo
        ↓
business.alert.created
        ↓
Analytics ghi nhận cảnh báo

2. Core kiểm tra policy
        ↓
business.policy.decision.created
        ↓
Analytics ghi nhận quyết định

3. Cảnh báo được xử lý xong
        ↓
business.alert.resolved
        ↓
Analytics cập nhật trạng thái + thời gian xử lý

Như vậy Analytics không chỉ biết có bao nhiêu cảnh báo, mà còn biết:

cảnh báo nào được tạo;
policy đã đưa ra quyết định gì;
cảnh báo nào đã được giải quyết;
thời gian từ lúc tạo đến lúc giải quyết.

---

## 4. Dependency số 09 — Access Gate → Analytics Service
## 4.1. Thông tin dependency
Nội dung	Giá trị
Dependency	Pair 09
Producer	Access Gate (Product B)
Consumer	Analytics Service (Product A)
Cơ chế	Message Queue / Event Bus
Event	access.log.created, access.denied
Topic/Queue	access.events
Người ghi	Nhóm Analytics Service (Product A)
Ngày	11/08/2026
## 4.2. Mục đích nghiệp vụ

Access Gate phát sinh event khi hệ thống ghi nhận hoạt động ra/vào hoặc một lượt truy cập bị từ chối.

Analytics Service sử dụng các event để:

Ghi nhận log ra/vào.
Thống kê lưu lượng người qua cổng.
Phân tích lưu lượng theo thời gian.
Xác định các khung giờ cao điểm.
Thống kê số lượt truy cập bị từ chối.
Tính toán tỷ lệ deny.
Cung cấp dữ liệu cho AccessStatMetric.
Tổng hợp dữ liệu truy cập cho DailySummaryReport.
## 4.3. Event và Topic

Analytics Service cần nhận 2 loại event từ Access Gate:

Event name	Topic/Queue	Mục đích
access.log.created	access.events	Ghi nhận hoạt động truy cập/ra vào
access.denied	access.events	Ghi nhận lượt truy cập bị từ chối
Thành phần	Giá trị
Producer	Access Gate
Consumer	Analytics Service
Topic/Queue	access.events
Cơ chế	Message Queue / Event Bus
Số loại event cần nhận	2

Quyết định của Analytics Service: Analytics cần nhận cả access.log.created và access.denied để có thể thống kê đầy đủ lưu lượng truy cập và tỷ lệ truy cập bị từ chối.

## 4.4. Payload tối thiểu
## 4.4.1. Event access.log.created

Event được phát sinh khi Access Gate ghi nhận một hoạt động truy cập.

{
  "eventId": "770e8400-e29b-41d4-a716-446655440002",
  "eventType": "access.log.created",
  "occurredAt": "2026-08-11T03:25:30Z",
  "correlationId": "9f666062-a41d-63f6-c938-668877662222",
  "source": "access-gate",
  "data": {
    "gate_id": "GATE-01",
    "direction": "IN",
    "card_id_hash": "sha256:abc123...",
    "user_type": "student",
    "recorded_at": "2026-08-11T03:25:30Z"
  }
}

Analytics sử dụng event này để:

Đếm lượt truy cập.
Phân biệt hướng IN và OUT.
Thống kê lưu lượng theo cổng.
Thống kê lưu lượng theo thời gian.
Xác định giờ cao điểm.
## 4.4.2. Event access.denied

Event được phát sinh khi một lượt truy cập bị Access Gate từ chối.

{
  "eventId": "880f9511-f30c-52e5-b827-668877663333",
  "eventType": "access.denied",
  "occurredAt": "2026-08-11T03:27:10Z",
  "correlationId": "af777173-b52e-74g7-d049-779988773333",
  "source": "access-gate",
  "data": {
    "gate_id": "GATE-01",
    "card_id_hash": "sha256:def456...",
    "user_type": "student",
    "deny_reason": "INVALID_PERMISSION",
    "recorded_at": "2026-08-11T03:27:10Z"
  }
}

Analytics sử dụng event này để:

Ghi nhận lượt truy cập bị từ chối.
Thống kê số lượt deny.
Phân tích nguyên nhân bị từ chối.
Tính tỷ lệ truy cập bị từ chối.
Theo dõi các cổng có tỷ lệ từ chối cao.
## 4.5. Ràng buộc sơ bộ
Vấn đề	Quyết định tạm thời
eventId bắt buộc	Có
eventType bắt buộc	Có
occurredAt bắt buộc	Có
correlationId bắt buộc	Có
source bắt buộc	Có
Timestamp	ISO 8601 UTC
gate_id bắt buộc	Có
direction bắt buộc	Có đối với access.log.created
Giá trị direction	IN, OUT
card_id	Sử dụng dạng hash để hạn chế lộ dữ liệu định danh
deny_reason bắt buộc	Có đối với access.denied
Event có thể gửi trùng	Có
Consumer phải idempotent	Có
Retry	Đặc tả tại Lab 03
Dead-Letter Queue	Đặc tả tại Lab 03
## 4.6. Các vấn đề cần thống nhất với Provider
1. Direction

Cần thống nhất giá trị của hướng di chuyển:

IN / OUT

hoặc:

ENTER / EXIT

Đề xuất tạm thời: sử dụng IN / OUT để biểu diễn hướng truy cập.

2. Card ID

Cần thống nhất cách xử lý cardId để tránh truyền trực tiếp thông tin định danh qua hệ thống Analytics.

Đề xuất tạm thời:

card_id_hash

thay vì:

card_id

Analytics chỉ cần giá trị hash nếu cần nhận diện một lượt truy cập mà không cần biết trực tiếp mã thẻ.

3. Quẹt thẻ lỗi

Cần thống nhất:

Một lần quẹt thẻ thất bại hoặc lỗi thiết bị có tạo access.log.created hay không?

Đề xuất tạm thời:

Nếu hệ thống xác định đây là một lượt truy cập hợp lệ → tạo access.log.created.
Nếu bị từ chối do policy/quyền truy cập → tạo access.denied.
Nếu lỗi kỹ thuật khiến hệ thống không thể xác định được hoạt động truy cập → cần thống nhất riêng với Provider.

## 4.7. Error case / Issue cần nghĩ trước
Vấn đề	Ảnh hưởng	Hướng xử lý sơ bộ
Dữ liệu sai định dạng	Analytics không thể xử lý event	Validate schema
Thiếu eventId	Không đảm bảo idempotency	Reject event
Thiếu correlationId	Khó trace luồng xử lý	Ghi nhận lỗi / chuyển DLQ
Hai bên hiểu khác nhau về IN/OUT	Sai thống kê lưu lượng	Thống nhất enum
Event bị gửi trùng	Tính trùng lượt truy cập	Kiểm tra eventId
Retry gây xử lý lặp	Metric bị cộng nhiều lần	Idempotent Consumer
Event đến không đúng thứ tự	Có thể ảnh hưởng thống kê	Xử lý theo occurredAt
Access Gate mất kết nối	Thiếu dữ liệu Analytics	Queue giữ message và xử lý lại
Payload chứa dữ liệu định danh	Rủi ro bảo mật	Ưu tiên card_id_hash

---

# 5. Quy ước chung cho Event

Tất cả event gửi tới Analytics Service sử dụng chung một **event envelope**:

```json
{
  "eventId": "uuid",
  "eventType": "domain.event.action",
  "occurredAt": "2026-08-11T03:25:30Z",
  "correlationId": "uuid",
  "source": "service-name",
  "data": {}
}
```
## 5.1. Ý nghĩa các trường

| Field           | Ý nghĩa                                | Bắt buộc |
| --------------- | -------------------------------------- | -------- |
| `eventId`       | Định danh duy nhất của event           | Có       |
| `eventType`     | Xác định loại sự kiện nghiệp vụ        | Có       |
| `occurredAt`    | Thời điểm event xảy ra                 | Có       |
| `correlationId` | Liên kết event với một luồng nghiệp vụ | Có       |
| `source`        | Service phát sinh event                | Có       |
| `data`          | Payload nghiệp vụ của event            | Có       |

## 5.2. Quy tắc xử lý

Analytics Service phải xử lý event theo nguyên tắc **idempotent**.

Một event có thể được gửi lại do cơ chế retry của Message Queue / Event Bus. Analytics Service sử dụng `eventId` để phát hiện event đã được xử lý và tránh ghi nhận hoặc tính toán trùng.

Timestamp của event sử dụng:

```text
ISO 8601 UTC
```

Ví dụ:

```text
2026-08-11T03:25:30Z
```

Ngày báo cáo của Analytics Service được quy đổi theo:

```text
Asia/Ho_Chi_Minh
```

---

# 6. Tổng hợp các Dependency Queue Async

| Pair   | Producer                  | Consumer          | Event                                                      | Topic/Queue                 | Mục đích                    |
| ------ | ------------------------- | ----------------- | ---------------------------------------------------------- | --------------------------- | --------------------------- |
| **06** | IoT Ingestion             | Analytics Service | `iot.telemetry.temperature.recorded`                       | `iot.telemetry.temperature` | Thu thập telemetry nhiệt độ |
| **07** | Camera Stream / AI Vision | Analytics Service | `camera.anomaly.detected`                                  | `camera.anomaly.event`      | Ghi nhận sự kiện bất thường |
| **08** | Core Business             | Analytics Service | `business.alert.created`                                   | `business.events`           | Thu thập cảnh báo nghiệp vụ |
| **09** | Access Gate               | Analytics Service | `access.gate.entry_recorded` / `access.gate.exit_recorded` | `access.gate.event`         | Thu thập log ra/vào         |

---

# 7. Vai trò của Analytics Service

Trong các dependency Queue Async trên, Analytics Service luôn đóng vai trò:

```text
                 PRODUCER
                    │
                    │ Event
                    ▼
            Message Queue /
              Event Bus
                    │
                    ▼
          ANALYTICS SERVICE
              CONSUMER
```

Cụ thể:

```text
IoT Ingestion ───────────────┐
                             │
Camera Stream / AI Vision ───┤
                             │
Core Business ───────────────┤
                             ├──► Message Queue/Event Bus
Access Gate ─────────────────┘             │
                                           ▼
                                  Analytics Service
                                     (Consumer)
```

Analytics Service **không cung cấp REST API để các service trên gửi dữ liệu nghiệp vụ trực tiếp**.

REST API của Analytics Service được sử dụng ở dependency:

```text
Dashboard App
     │
     │ HTTP Request
     ▼
Analytics Service
     │
     │ JSON Response
     ▼
Dashboard App
```

Trong luồng này, **Analytics Service là Provider và Dashboard App là Consumer**.

---

# 8. Nội dung để hoàn thiện ở Lab 03

Các nội dung sau chưa được đặc tả chi tiết trong Lab 02:

1. AsyncAPI specification.
2. JSON Schema đầy đủ cho từng event.
3. Retry policy.
4. Dead-Letter Queue.
5. Delivery guarantee.
6. Message retention.
7. Consumer group.
8. Partition hoặc routing strategy.
9. Ordering guarantee.
10. Chính sách xử lý duplicate event.
11. Versioning của event schema.

Các quyết định trên sẽ được hai bên Provider/Consumer tiếp tục đàm phán và thống nhất trong **Lab 03**.
