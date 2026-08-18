# Queue Contract Tests

Bộ artefact Lab 03 cho nhánh Queue Async. Repository này chỉ bao phủ các pair liên quan Analytics theo file Lab03_Kiểm thử Queue-Async và event-contract-template.

## Pair đã triển khai

| Pair | Producer | Consumer | Event trọng tâm |
|---|---|---|---|
| 06 | IoT Ingestion | Analytics Service | telemetry.ingested<br>device.status.changed |
| 07 | Camera Stream / AI Vision | Analytics Service | camera.motion.detected<br>camera.frame.analyzed<br>camera.status.changed |
| 08 | Core Business | Analytics Service | business.alert.created<br>business.policy.decision.created<br>business.alert.resolved |
| 09 | Access Gate | Analytics Service | access.log.created<br>access.denied |

## Cách chạy

```powershell
node .\queue-contract-tests\pair-06-iot-analytics\scripts\test-event-contract.js
node .\queue-contract-tests\pair-07-camera-stream-analytics\scripts\test-event-contract.js
node .\queue-contract-tests\pair-08-core-business-analytics\scripts\test-event-contract.js
node .\queue-contract-tests\pair-09-access-gate-analytics\scripts\test-event-contract.js
```

Mỗi pair đều có script `scripts/test-event-contract.js` riêng và thư mục `reports/` để lưu bằng chứng.
