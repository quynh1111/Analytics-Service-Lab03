const fs = require('fs');
const path = require('path');

const repoRoot = path.resolve(__dirname, '..');
const outputRoot = path.join(repoRoot, 'queue-contract-tests');

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function writeFile(filePath, content) {
  ensureDir(path.dirname(filePath));
  fs.writeFileSync(filePath, content, 'utf8');
}

function writeJson(filePath, value) {
  writeFile(filePath, JSON.stringify(value, null, 2) + '\n');
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function sampleEnvelope(pair, event, data) {
  return {
    eventId: `EVT-${pair.number}-${event.key}-001`,
    eventType: event.eventType,
    eventVersion: '1.0',
    occurredAt: event.occurredAt,
    correlationId: `COR-${pair.number}-${event.key}-001`,
    source: event.source,
    data,
  };
}

function schemaFor(event, source) {
  const tick = '`';
  const code = '```';

  const rows = pair.events.map((event) => {
    return '| ' + tick + event.eventType + tick + ' | ' + event.description + ' | ' + event.notes + ' |';
  }).join('\n');

  const eventSections = pair.events.map((event) => {
    return [
      '## ' + event.eventType,
      '',
      '### Payload tối thiểu',
      '',
      code + 'json',
      JSON.stringify(sampleEnvelope(pair, event, event.baseData), null, 2),
      code,
      '',
      '### Ràng buộc',
      '',
      ...event.constraints.map((constraint) => '- ' + constraint),
      '',
    ].join('\n');
  }).join('\n');

  return [
    '# Event Contract - Pair ' + pair.number + ' ' + pair.title,
    '',
    '## 1. Thông tin dependency',
    '',
    '| Mục | Giá trị |',
    '|---|---|',
    '| Pair | ' + pair.number + ' |',
    '| Producer | ' + pair.producer + ' |',
    '| Consumer | ' + pair.consumer + ' |',
    '| Topic/Queue | ' + tick + pair.queue + tick + ' |',
    '| Event trọng tâm | ' + pair.events.map((event) => tick + event.eventType + tick).join(', ') + ' |',
    '| Canonical contract owner | Producer |',
    '',
    '## 2. Mục đích nghiệp vụ',
    '',
    ...pair.business.map((item) => '- ' + item),
    '',
    '## 3. Quy ước chung của envelope',
    '',
    'Mọi event đều dùng envelope thống nhất:',
    '',
    code + 'json',
    JSON.stringify(sampleEnvelope(pair, pair.events[0], pair.events[0].baseData), null, 2),
    code,
    '',
    'Quy tắc:',
    '',
    '- ' + tick + 'eventId' + tick + ' là định danh duy nhất của một event.',
    '- ' + tick + 'correlationId' + tick + ' dùng để nối nhiều event cùng một luồng nghiệp vụ.',
    '- ' + tick + 'source' + tick + ' phải là ' + pair.source + '.',
    '- ' + tick + 'eventVersion' + tick + ' hiện tại là ' + tick + '1.0' + tick + '.',
    '- Consumer phải idempotent theo ' + tick + 'eventId' + tick + '.',
    '',
    '## 4. Event trọng tâm và payload',
    '',
    eventSections,
    '',
    '## 5. Quy tắc kiểm thử',
    '',
    '- JSON Schema phải phản ánh đúng contract đã chốt.',
    '- Valid sample phải PASS.',
    '- Invalid sample phải FAIL đúng lý do.',
    '- Không tạo schema khác giữa Producer và Consumer cho cùng event.',
    '- Các thay đổi contract phải quay lại negotiation và tăng version.',
    '',
    '## 6. Bảng sự kiện',
    '',
    '| Event | Mục đích | Điểm kiểm thử |',
    '|---|---|---|',
    rows,
  ].join('\n');
    const schema = JSON.parse(fs.readFileSync(schemaPath, 'utf8'));
    cache.set(schemaPath, ajv.compile(schema));
  }

  const validateFn = cache.get(schemaPath);
  return validateFn(readJson(sampleFile));
}

let failed = 0;

for (const file of listJsonFiles(validDir)) {
  const ok = validate(file);
  const rel = path.relative(root, file).replace(/\\\\/g, '/');
  console.log(ok ? '[PASS] ' + rel : '[FAIL] ' + rel);
  if (!ok) {
    const schemaPath = schemaPathFor(file);
    console.log(cache.get(schemaPath).errors);
    failed++;
  }
}

for (const file of listJsonFiles(invalidDir)) {
  const ok = validate(file);
  const rel = path.relative(root, file).replace(/\\\\/g, '/');
  console.log(!ok ? '[PASS expected-invalid] ' + rel : '[FAIL unexpected-valid] ' + rel);
  if (ok) failed++;
}

process.exitCode = failed === 0 ? 0 : 1;
`;
}

function buildEventMarkdown(pair) {
  const rows = pair.events.map((event) => `| \\`${event.eventType}\\` | ${event.description} | ${event.notes} |`);

  const eventSections = pair.events.map((event) => `## ${event.eventType}

### Payload tối thiểu

```json
${JSON.stringify(sampleEnvelope(pair, event, event.baseData), null, 2)}
```

### Ràng buộc

${event.constraints.map((constraint) => `- ${constraint}`).join('\n')}
`).join('\n');

  return `# Event Contract - Pair ${pair.number} ${pair.title}

## 1. Thông tin dependency

| Mục | Giá trị |
|---|---|
| Pair | ${pair.number} |
| Producer | ${pair.producer} |
| Consumer | ${pair.consumer} |
| Topic/Queue | \\`${pair.queue}\\` |
| Event trọng tâm | ${pair.events.map((event) => `\\`${event.eventType}\\``).join(', ')} |
| Canonical contract owner | Producer |

## 2. Mục đích nghiệp vụ

${pair.business.map((item) => `- ${item}`).join('\n')}

## 3. Quy ước chung của envelope

Mọi event đều dùng envelope thống nhất:

```json
${JSON.stringify(sampleEnvelope(pair, pair.events[0], pair.events[0].baseData), null, 2)}
```

Quy tắc:

- \\`eventId\\` là định danh duy nhất của một event.
- \\`correlationId\\` dùng để nối nhiều event cùng một luồng nghiệp vụ.
- \\`source\\` phải là \\`${pair.source}\\`.
- \\`eventVersion\\` hiện tại là \\`1.0\\`.
- Consumer phải idempotent theo \\`eventId\\`.

## 4. Event trọng tâm và payload

${eventSections}

## 5. Quy tắc kiểm thử

- JSON Schema phải phản ánh đúng contract đã chốt.
- Valid sample phải PASS.
- Invalid sample phải FAIL đúng lý do.
- Không tạo schema khác giữa Producer và Consumer cho cùng event.
- Các thay đổi contract phải quay lại negotiation và tăng version.

## 6. Bảng sự kiện

| Event | Mục đích | Điểm kiểm thử |
|---|---|---|
${rows.join('\n')}
`;
}

function buildMatrix(pair) {
  return `# Event Test Matrix - Pair ${pair.number}

| Mã | Tình huống | Kỳ vọng Lab 03 | Bằng chứng |
|---|---|---|---|
| Q01 | Event hợp lệ, đủ field, đúng type | Schema PASS | \\`samples/valid/**\\` |
| Q02 | Thiếu field bắt buộc, ví dụ \\`eventId\\` | Schema FAIL | \\`samples/invalid/**/01-missing-eventId.json\\` |
| Q03 | Sai enum/type/format | Schema FAIL | \\`samples/invalid/**/02-invalid-*.json\\` |
| Q04 | \\`eventType\\` hoặc \\`source\\` không đúng contract | Schema FAIL | \\`samples/invalid/**/03-invalid-*.json\\` |
| Q05 | Cùng \\`eventId\\` xuất hiện hai lần | Consumer dùng idempotency theo \\`eventId\\`, không lặp business action | Expected behavior |
| Q06 | Consumer xử lý lỗi | Ghi rõ owner retry, số lần thử, chiến lược backoff | Expected behavior |
| Q07 | Retry hết giới hạn | Chuyển sang DLQ hoặc cơ chế cách ly message lỗi | Expected behavior |
| Q08 | \\`eventVersion\\` không hỗ trợ | Từ chối hoặc xử lý theo quy tắc versioning đã chốt | Expected behavior |
| Q09 | Event đến trễ hoặc out-of-order | Ghi rõ quy tắc xử lý theo domain | Expected behavior |

## Ghi chú

- Q01-Q04 phải được script tự động kiểm tra trong Lab 03.
- Q05-Q09 là semantic test và expected behavior cho giai đoạn tích hợp tiếp theo.
- Retry/DLQ qua broker thật chưa bắt buộc ở Lab 03.
`;
}

function buildHandshake(pair) {
  const sampleList = pair.events
    .flatMap((event) => [`samples/valid/${event.eventType}/01-valid.json`, `samples/valid/${event.eventType}/02-boundary.json`])
    .map((item) => `- \\`${item}\\``)
    .join('\n');

  return `# Producer-Consumer Handshake - Pair ${pair.number}

## Thông tin chung

- Pair: ${pair.number}
- Producer: ${pair.producer}
- Consumer: ${pair.consumer}
- Event type đã kiểm tra: ${pair.events.map((event) => `\\`${event.eventType}\\``).join(', ')}
- EventVersion hiện tại: \\`1.0\\`

## Contract canonical

- Canonical schema nằm trong thư mục \\`schema/\\`.
- Consumer không tự sửa schema riêng.
- Mọi thay đổi phải quay lại negotiation và cập nhật version.

## Sample đã đối chiếu

${sampleList}

## Duplicate và idempotency

- Consumer nhận biết duplicate theo \\`eventId\\`.
- Nếu cùng \\`eventId\\` đến lại, Consumer không lặp business action.
  const tick = '`';
  const code = '```';

  const rows = pair.events.map((event) =>
    '| ' + tick + event.eventType + tick + ' | ' + event.description + ' | ' + event.notes + ' |'
  ).join('\n');

  const eventSections = pair.events.map((event) => {
    return [
      '## ' + event.eventType,
      '',
      '### Payload tối thiểu',
      '',
      code + 'json',
      JSON.stringify(sampleEnvelope(pair, event, event.baseData), null, 2),
      code,
      '',
      '### Ràng buộc',
      '',
      ...event.constraints.map((constraint) => '- ' + constraint),
      '',
    ].join('\n');
  }).join('\n');

  return [
    '# Event Contract - Pair ' + pair.number + ' ' + pair.title,
    '',
    '## 1. Thông tin dependency',
    '',
    '| Mục | Giá trị |',
    '|---|---|',
    '| Pair | ' + pair.number + ' |',
    '| Producer | ' + pair.producer + ' |',
    '| Consumer | ' + pair.consumer + ' |',
    '| Topic/Queue | ' + tick + pair.queue + tick + ' |',
    '| Event trọng tâm | ' + pair.events.map((event) => tick + event.eventType + tick).join(', ') + ' |',
    '| Canonical contract owner | Producer |',
    '',
    '## 2. Mục đích nghiệp vụ',
    '',
    ...pair.business.map((item) => '- ' + item),
    '',
    '## 3. Quy ước chung của envelope',
    '',
    'Mọi event đều dùng envelope thống nhất:',
    '',
    code + 'json',
    JSON.stringify(sampleEnvelope(pair, pair.events[0], pair.events[0].baseData), null, 2),
    code,
    '',
    'Quy tắc:',
    '',
    '- ' + tick + 'eventId' + tick + ' là định danh duy nhất của một event.',
    '- ' + tick + 'correlationId' + tick + ' dùng để nối nhiều event cùng một luồng nghiệp vụ.',
    '- ' + tick + 'source' + tick + ' phải là ' + pair.source + '.',
    '- ' + tick + 'eventVersion' + tick + ' hiện tại là ' + tick + '1.0' + tick + '.',
    '- Consumer phải idempotent theo ' + tick + 'eventId' + tick + '.',
    '',
    '## 4. Event trọng tâm và payload',
    '',
    eventSections,
    '',
    '## 5. Quy tắc kiểm thử',
    '',
    '- JSON Schema phải phản ánh đúng contract đã chốt.',
    '- Valid sample phải PASS.',
    '- Invalid sample phải FAIL đúng lý do.',
    '- Không tạo schema khác giữa Producer và Consumer cho cùng event.',
    '- Các thay đổi contract phải quay lại negotiation và tăng version.',
    '',
    '## 6. Bảng sự kiện',
    '',
    '| Event | Mục đích | Điểm kiểm thử |',
    '|---|---|---|',
    rows,
  ].join('\n');
      consumer: 'Notification',
      queue: 'notification.events',
      source: 'core-business',
      business: [
  return [
    '# Event Test Matrix - Pair ' + pair.number,
    '',
    '| Mã | Tình huống | Kỳ vọng Lab 03 | Bằng chứng |',
    '|---|---|---|---|',
    '| Q01 | Event hợp lệ, đủ field, đúng type | Schema PASS | samples/valid/** |',
    '| Q02 | Thiếu field bắt buộc, ví dụ eventId | Schema FAIL | samples/invalid/**/01-missing-eventId.json |',
    '| Q03 | Sai enum/type/format | Schema FAIL | samples/invalid/**/02-invalid-*.json |',
    '| Q04 | eventType hoặc source không đúng contract | Schema FAIL | samples/invalid/**/03-invalid-*.json |',
    '| Q05 | Cùng eventId xuất hiện hai lần | Consumer dùng idempotency theo eventId, không lặp business action | Expected behavior |',
    '| Q06 | Consumer xử lý lỗi | Ghi rõ owner retry, số lần thử, chiến lược backoff | Expected behavior |',
    '| Q07 | Retry hết giới hạn | Chuyển sang DLQ hoặc cơ chế cách ly message lỗi | Expected behavior |',
    '| Q08 | eventVersion không hỗ trợ | Từ chối hoặc xử lý theo quy tắc versioning đã chốt | Expected behavior |',
    '| Q09 | Event đến trễ hoặc out-of-order | Ghi rõ quy tắc xử lý theo domain | Expected behavior |',
    '',
    '## Ghi chú',
    '',
    '- Q01-Q04 phải được script tự động kiểm tra trong Lab 03.',
    '- Q05-Q09 là semantic test và expected behavior cho giai đoạn tích hợp tiếp theo.',
    '- Retry/DLQ qua broker thật chưa bắt buộc ở Lab 03.',
  ].join('\n');
          boundaryData: {
            alertId: 'ALT-002',
            severity: 'CRITICAL',
            target: 'Duty Officer',
    .flatMap((event) => ['samples/valid/' + event.eventType + '/01-valid.json', 'samples/valid/' + event.eventType + '/02-boundary.json'])
    .map((item) => '- ' + tick + item + tick)
    .join('\n');

  return [
    '# Producer-Consumer Handshake - Pair ' + pair.number,
    '',
    '## Thông tin chung',
    '',
    '- Pair: ' + pair.number,
    '- Producer: ' + pair.producer,
    '- Consumer: ' + pair.consumer,
    '- Event type đã kiểm tra: ' + pair.events.map((event) => tick + event.eventType + tick).join(', '),
    '- EventVersion hiện tại: ' + tick + '1.0' + tick,
    '',
    '## Contract canonical',
    '',
    '- Canonical schema nằm trong thư mục ' + tick + 'schema/' + tick + '.',
    '- Consumer không tự sửa schema riêng.',
    '- Mọi thay đổi phải quay lại negotiation và cập nhật version.',
    '',
    '## Sample đã đối chiếu',
    '',
    sampleList,
    '',
    '## Duplicate và idempotency',
    '',
    '- Consumer nhận biết duplicate theo ' + tick + 'eventId' + tick + '.',
    '- Nếu cùng ' + tick + 'eventId' + tick + ' đến lại, Consumer không lặp business action.',
    '- ' + tick + 'correlationId' + tick + ' chỉ phục vụ trace giữa các event trong cùng luồng.',
    '',
    '## Retry và DLQ assumption',
    '',
    '- Retry owner: Consumer.',
    '- Số lần retry dự kiến: 3 lần.',
    '- Sau khi retry hết giới hạn, message chuyển DLQ hoặc cơ chế cách ly tương đương.',
    '- Chưa kiểm tra broker-level trong Lab 03.',
    '',
    '## Kết luận',
    '',
    '- READY',
    '',
    '## Xác nhận',
    '',
    '- Producer representative:',
    '- Consumer representative:',
  ].join('\n');
            reason: 'Repeated failure',
            escalatedAt: '2026-08-11T03:12:30Z',
          },
          dataSchema: {
  const rows = pairs.map((pair) => '| ' + pair.number + ' | ' + pair.producer + ' | ' + pair.consumer + ' | ' + pair.events.map((event) => event.eventType).join('<br>') + ' |').join('\n');

  return [
    '# Queue Contract Tests',
    '',
    'Bộ artefact Lab 03 cho nhánh Queue Async. Repository này bao phủ toàn bộ Pair 04-09 theo file Lab03_Kiểm thử Queue-Async và event-contract-template.',
    '',
    '## Cấu trúc',
    '',
    '```text',
    'queue-contract-tests/',
    '├── README.md',
    '└── pair-XX-.../',
    '    ├── event-contract.md',
    '    ├── event-test-matrix.md',
    '    ├── producer-consumer-handshake.md',
    '    ├── schema/',
    '    ├── samples/',
    '    ├── scripts/',
    '    └── reports/',
    '```',
    '',
    '## Pair đã triển khai',
    '',
    '| Pair | Producer | Consumer | Event trọng tâm |',
    '|---|---|---|---|',
    rows,
    '',
    '## Cách chạy',
    '',
    '```powershell',
    'node .\\scripts\\generate-queue-contracts.js',
    'node .\\queue-contract-tests\\pair-07-camera-stream-analytics\\scripts\\test-event-contract.js',
    '```',
    '',
    'Mỗi pair đều có script `scripts/test-event-contract.js` riêng và thư mục `reports/` để lưu bằng chứng.',
  ].join('\n');
          boundaryData: {
            alertId: 'ALT-002',
            resolutionStatus: 'CLOSED',
            resolvedBy: 'automation',
            target: 'Incident Manager',
            channel: 'PUSH',
            resolvedAt: '2026-08-11T03:20:30Z',
          },
          dataSchema: {
            alertId: { type: 'string', minLength: 1 },
            resolutionStatus: { enum: ['RESOLVED', 'ACKNOWLEDGED', 'CLOSED'] },
            resolvedBy: { type: 'string', minLength: 1 },
            target: { type: 'string', minLength: 1 },
            channel: { enum: ['EMAIL', 'SMS', 'PUSH'] },
            resolvedAt: { type: 'string', format: 'date-time' },
          },
          constraints: [
            'alertId bắt buộc.',
            'resolutionStatus phải là giá trị đã thống nhất.',
            'resolvedAt là ISO 8601 UTC.',
            'Consumer phải cập nhật trạng thái theo eventId duy nhất.',
          ],
          invalids: [
            { file: '01-missing-alertId.json', mutate(sample) { delete sample.data.alertId; } },
            { file: '02-invalid-resolutionStatus.json', mutate(sample) { sample.data.resolutionStatus = 'DONE'; } },
            { file: '03-invalid-source.json', mutate(sample) { sample.source = 'notification-service'; } },
          ],
        },
      ],
    },
    {
      number: '05',
      slug: 'pair-05-iot-core-business',
      title: 'IoT Ingestion -> Core Business',
      producer: 'IoT Ingestion',
      consumer: 'Core Business',
      queue: 'iot.events',
      source: 'iot-ingestion',
      business: [
        'IoT Ingestion phát hành reading và threshold event để Core Business đánh giá ngưỡng nghiệp vụ.',
        'Consumer cần kiểm tra deviceId, sensorType, value, unit, timestamp, idempotency và retry/DLQ.',
      ],
      events: [
        {
          key: 'sensor-reading-created',
          eventType: 'sensor.reading.created',
          source: 'iot-ingestion',
          occurredAt: '2026-08-11T09:14:58Z',
          description: 'Một bản ghi cảm biến mới được tạo ra từ thiết bị IoT.',
          notes: 'deviceId, sensorType, value, unit, timestamp/location, event đến trễ',
          baseData: {
            readingId: 'READ-001',
            deviceId: 'SENSOR-001',
            zoneId: 'ZONE-A',
            sensorType: 'temperature',
            value: 38.5,
            unit: 'celsius',
            recordedAt: '2026-08-11T09:14:58Z',
          },
          boundaryData: {
            readingId: 'READ-002',
            deviceId: 'SENSOR-001',
            zoneId: 'ZONE-A',
            sensorType: 'humidity',
            value: 0,
            unit: 'percent',
            recordedAt: '2026-08-11T09:14:59Z',
          },
          dataSchema: {
            readingId: { type: 'string', minLength: 1 },
            deviceId: { type: 'string', minLength: 1 },
            zoneId: { type: 'string', minLength: 1 },
            sensorType: { enum: ['temperature', 'humidity', 'motion', 'light'] },
            value: { type: 'number' },
            unit: { type: 'string', minLength: 1 },
            recordedAt: { type: 'string', format: 'date-time' },
          },
          constraints: [
            'readingId, deviceId và zoneId bắt buộc.',
            'sensorType phải nằm trong enum đã chốt.',
            'value là số thực hoặc số nguyên hợp lệ.',
            'recordedAt là ISO 8601 UTC.',
          ],
          invalids: [
            { file: '01-missing-deviceId.json', mutate(sample) { delete sample.data.deviceId; } },
            { file: '02-invalid-value.json', mutate(sample) { sample.data.value = 'hot'; } },
            { file: '03-invalid-source.json', mutate(sample) { sample.source = 'analytics-service'; } },
          ],
        },
        {
          key: 'sensor-threshold-exceeded',
          eventType: 'sensor.threshold.exceeded',
          source: 'iot-ingestion',
          occurredAt: '2026-08-11T09:15:10Z',
          description: 'Giá trị cảm biến vượt ngưỡng cấu hình.',
          notes: 'thresholdValue, comparison, deviceId, event đến trễ',
          baseData: {
            readingId: 'READ-003',
            deviceId: 'SENSOR-001',
            zoneId: 'ZONE-A',
            sensorType: 'temperature',
            value: 42.1,
            thresholdValue: 40,
            comparison: 'GT',
            unit: 'celsius',
            triggeredAt: '2026-08-11T09:15:10Z',
          },
          boundaryData: {
            readingId: 'READ-004',
            deviceId: 'SENSOR-001',
            zoneId: 'ZONE-A',
            sensorType: 'temperature',
            value: 40,
            thresholdValue: 40,
            comparison: 'GTE',
            unit: 'celsius',
            triggeredAt: '2026-08-11T09:15:11Z',
          },
          dataSchema: {
            readingId: { type: 'string', minLength: 1 },
            deviceId: { type: 'string', minLength: 1 },
            zoneId: { type: 'string', minLength: 1 },
            sensorType: { enum: ['temperature', 'humidity', 'motion', 'light'] },
            value: { type: 'number' },
            thresholdValue: { type: 'number' },
            comparison: { enum: ['GT', 'GTE', 'LT', 'LTE'] },
            unit: { type: 'string', minLength: 1 },
            triggeredAt: { type: 'string', format: 'date-time' },
          },
          constraints: [
            'readingId, deviceId và thresholdValue bắt buộc.',
            'comparison phải mô tả logic vượt ngưỡng rõ ràng.',
            'triggeredAt là ISO 8601 UTC.',
            'Consumer dùng eventId để idempotency.',
          ],
          invalids: [
            { file: '01-missing-thresholdValue.json', mutate(sample) { delete sample.data.thresholdValue; } },
            { file: '02-invalid-comparison.json', mutate(sample) { sample.data.comparison = 'ABOVE'; } },
            { file: '03-invalid-eventType.json', mutate(sample) { sample.eventType = 'sensor.threshold.breached'; } },
          ],
        },
      ],
    },
    {
      number: '06',
      slug: 'pair-06-iot-analytics',
      title: 'IoT Ingestion -> Analytics',
      producer: 'IoT Ingestion',
      consumer: 'Analytics Service',
      queue: 'iot.telemetry',
      source: 'iot-ingestion',
      business: [
        'IoT Ingestion phát hành telemetry và device status event để Analytics aggregate và theo dõi trạng thái thiết bị.',
        'Consumer cần kiểm tra deviceId, zoneId, value/unit, timestamp, idempotency và retry/DLQ.',
      ],
      events: [
        {
          key: 'telemetry-ingested',
          eventType: 'telemetry.ingested',
          source: 'iot-ingestion',
          occurredAt: '2026-08-11T09:15:00Z',
          description: 'Telemetry mới được ingest từ thiết bị.',
          notes: 'deviceId, zoneId, metric, value, unit, timestamp/location, event đến trễ',
          baseData: {
            deviceId: 'SENSOR-001',
            zoneId: 'ZONE-A',
            metric: 'temperature',
            value: 38.5,
            unit: 'celsius',
            sampledAt: '2026-08-11T09:14:58Z',
          },
          boundaryData: {
            deviceId: 'SENSOR-001',
            zoneId: 'ZONE-A',
            metric: 'temperature',
            value: 0,
            unit: 'celsius',
            sampledAt: '2026-08-11T09:14:59Z',
          },
          dataSchema: {
            deviceId: { type: 'string', minLength: 1 },
            zoneId: { type: 'string', minLength: 1 },
            metric: { enum: ['temperature', 'humidity', 'motion', 'light'] },
            value: { type: 'number' },
            unit: { type: 'string', minLength: 1 },
            sampledAt: { type: 'string', format: 'date-time' },
          },
          constraints: [
            'deviceId và zoneId bắt buộc.',
            'metric phải nằm trong enum đã thống nhất.',
            'value là số và không được null.',
            'sampledAt là ISO 8601 UTC.',
          ],
          invalids: [
            { file: '01-missing-deviceId.json', mutate(sample) { delete sample.data.deviceId; } },
            { file: '02-invalid-value.json', mutate(sample) { sample.data.value = 'high'; } },
            { file: '03-invalid-source.json', mutate(sample) { sample.source = 'analytics-service'; } },
          ],
        },
        {
          key: 'device-status-changed',
          eventType: 'device.status.changed',
          source: 'iot-ingestion',
          occurredAt: '2026-08-11T09:20:00Z',
          description: 'Trạng thái của thiết bị IoT thay đổi.',
          notes: 'previousStatus/currentStatus, event đến trễ, idempotency',
          baseData: {
            deviceId: 'SENSOR-001',
            zoneId: 'ZONE-A',
            previousStatus: 'ONLINE',
            currentStatus: 'OFFLINE',
            changedAt: '2026-08-11T09:20:00Z',
          },
          boundaryData: {
            deviceId: 'SENSOR-002',
            zoneId: 'ZONE-B',
            previousStatus: 'OFFLINE',
            currentStatus: 'ONLINE',
            changedAt: '2026-08-11T09:20:30Z',
          },
          dataSchema: {
            deviceId: { type: 'string', minLength: 1 },
            zoneId: { type: 'string', minLength: 1 },
            previousStatus: { enum: ['ONLINE', 'OFFLINE', 'MAINTENANCE'] },
            currentStatus: { enum: ['ONLINE', 'OFFLINE', 'MAINTENANCE'] },
            changedAt: { type: 'string', format: 'date-time' },
          },
          constraints: [
            'deviceId và zoneId bắt buộc.',
            'previousStatus/currentStatus phải nằm trong enum.',
            'changedAt là ISO 8601 UTC.',
            'Consumer phát hiện duplicate theo eventId.',
          ],
          invalids: [
            { file: '01-missing-currentStatus.json', mutate(sample) { delete sample.data.currentStatus; } },
            { file: '02-invalid-previousStatus.json', mutate(sample) { sample.data.previousStatus = 'RUNNING'; } },
            { file: '03-invalid-eventType.json', mutate(sample) { sample.eventType = 'device.status.updated'; } },
          ],
        },
      ],
    },
    {
      number: '07',
      slug: 'pair-07-camera-stream-analytics',
      title: 'Camera Stream -> Analytics',
      producer: 'Camera Stream / AI Vision',
      consumer: 'Analytics Service',
      queue: 'camera.events',
      source: 'camera-stream',
      business: [
        'Camera Stream và AI Vision phát hành motion, frame analyzed và status event để Analytics aggregate và theo dõi camera.',
        'Consumer cần kiểm tra imageRef, confidence, detectionId, trạng thái camera, idempotency và retry/DLQ.',
      ],
      events: [
        {
          key: 'camera-motion-detected',
          eventType: 'camera.motion.detected',
          source: 'camera-stream',
          occurredAt: '2026-08-11T03:20:10Z',
          description: 'Camera phát hiện chuyển động trong khu vực giám sát.',
          notes: 'confidence, detectionId, timestamp/location, imageRef thay vì ảnh lớn',
          baseData: {
            cameraId: 'CAM-A101-01',
            locationId: 'A101',
            detectionId: 'DET-001',
            confidence: 0.95,
            detectedAt: '2026-08-11T03:20:10Z',
          },
          boundaryData: {
            cameraId: 'CAM-A101-01',
            locationId: 'A101',
            detectionId: 'DET-002',
            confidence: 1,
            detectedAt: '2026-08-11T03:20:11Z',
          },
          dataSchema: {
            cameraId: { type: 'string', minLength: 1 },
            locationId: { type: 'string', minLength: 1 },
            detectionId: { type: 'string', minLength: 1 },
            confidence: { type: 'number', minimum: 0, maximum: 1 },
            detectedAt: { type: 'string', format: 'date-time' },
          },
          constraints: [
            'cameraId, locationId và detectionId bắt buộc.',
            'confidence phải nằm trong khoảng 0..1.',
            'detectedAt là ISO 8601 UTC.',
            'Consumer nhận biết duplicate theo eventId.',
          ],
          invalids: [
            { file: '01-missing-eventId.json', mutate(sample) { delete sample.eventId; } },
            { file: '02-invalid-confidence.json', mutate(sample) { sample.data.confidence = 1.2; } },
            { file: '03-invalid-timestamp.json', mutate(sample) { sample.occurredAt = '2026/08/11 03:20:10'; } },
          ],
        },
        {
          key: 'camera-frame-analyzed',
          eventType: 'camera.frame.analyzed',
          source: 'camera-stream',
          occurredAt: '2026-08-11T03:20:12Z',
          description: 'AI Vision phân tích xong frame của camera.',
          notes: 'imageRef, confidence, detectionId, frameId, analysisResult',
          baseData: {
            cameraId: 'CAM-A101-01',
            locationId: 'A101',
            frameId: 'FRAME-001',
            detectionId: 'DET-001',
            imageRef: 'camera/A101/FRAME-001',
            analysisResult: 'NORMAL',
            confidence: 0.92,
            analyzedAt: '2026-08-11T03:20:12Z',
          },
          boundaryData: {
            cameraId: 'CAM-A101-01',
            locationId: 'A101',
            frameId: 'FRAME-002',
            detectionId: 'DET-002',
            imageRef: 'camera/A101/FRAME-002',
            analysisResult: 'UNKNOWN',
            confidence: 0,
            analyzedAt: '2026-08-11T03:20:13Z',
          },
          dataSchema: {
            cameraId: { type: 'string', minLength: 1 },
            locationId: { type: 'string', minLength: 1 },
            frameId: { type: 'string', minLength: 1 },
            detectionId: { type: 'string', minLength: 1 },
            imageRef: { type: 'string', minLength: 1 },
            analysisResult: { enum: ['NORMAL', 'SUSPICIOUS', 'UNKNOWN'] },
            confidence: { type: 'number', minimum: 0, maximum: 1 },
            analyzedAt: { type: 'string', format: 'date-time' },
          },
          constraints: [
            'frameId và imageRef bắt buộc.',
            'analysisResult phải nằm trong enum đã chốt.',
            'confidence phải nằm trong khoảng 0..1.',
            'imageRef dùng để tham chiếu ảnh, không nhét ảnh lớn vào event.',
          ],
          invalids: [
            { file: '01-missing-imageRef.json', mutate(sample) { delete sample.data.imageRef; } },
            { file: '02-invalid-analysisResult.json', mutate(sample) { sample.data.analysisResult = 'ALARMED'; } },
            { file: '03-invalid-source.json', mutate(sample) { sample.source = 'ai-vision'; } },
          ],
        },
        {
          key: 'camera-status-changed',
          eventType: 'camera.status.changed',
          source: 'camera-stream',
          occurredAt: '2026-08-11T03:25:00Z',
          description: 'Trạng thái camera thay đổi.',
          notes: 'previousStatus/currentStatus, timestamp, idempotency',
          baseData: {
            cameraId: 'CAM-A101-01',
            locationId: 'A101',
            previousStatus: 'ONLINE',
            currentStatus: 'OFFLINE',
            changedAt: '2026-08-11T03:25:00Z',
          },
          boundaryData: {
            cameraId: 'CAM-A101-02',
            locationId: 'A102',
            previousStatus: 'MAINTENANCE',
            currentStatus: 'ONLINE',
            changedAt: '2026-08-11T03:25:01Z',
          },
          dataSchema: {
            cameraId: { type: 'string', minLength: 1 },
            locationId: { type: 'string', minLength: 1 },
            previousStatus: { enum: ['ONLINE', 'OFFLINE', 'MAINTENANCE'] },
            currentStatus: { enum: ['ONLINE', 'OFFLINE', 'MAINTENANCE'] },
            changedAt: { type: 'string', format: 'date-time' },
          },
          constraints: [
            'cameraId và locationId bắt buộc.',
            'previousStatus/currentStatus phải nằm trong enum.',
            'changedAt là ISO 8601 UTC.',
            'Consumer phải xử lý duplicate theo eventId.',
          ],
          invalids: [
            { file: '01-missing-locationId.json', mutate(sample) { delete sample.data.locationId; } },
            { file: '02-invalid-currentStatus.json', mutate(sample) { sample.data.currentStatus = 'DEGRADED'; } },
            { file: '03-invalid-eventVersion.json', mutate(sample) { sample.eventVersion = 'v1'; } },
          ],
        },
      ],
    },
    {
      number: '08',
      slug: 'pair-08-core-business-analytics',
      title: 'Core Business -> Analytics',
      producer: 'Core Business',
      consumer: 'Analytics Service',
      queue: 'business.events',
      source: 'core-business',
      business: [
        'Core Business phát hành alert và policy decision event để Analytics theo dõi vòng đời nghiệp vụ.',
        'Consumer cần kiểm tra alert_id, decision_id, severity, result, reason, duration và idempotency.',
      ],
      events: [
        {
          key: 'business-alert-created',
          eventType: 'business.alert.created',
          source: 'core-business',
          occurredAt: '2026-08-11T03:22:00Z',
          description: 'Core Business tạo cảnh báo mới.',
          notes: 'alert_id, alert_type, severity, created_at, xử lý duplicate theo eventId',
          baseData: {
            alert_id: 'ALT-001',
            alert_type: 'CAPACITY_LIMIT',
            location: 'BUILDING-A',
            severity: 'MEDIUM',
            created_at: '2026-08-11T03:22:00Z',
          },
          boundaryData: {
            alert_id: 'ALT-002',
            alert_type: 'SECURITY_ALERT',
            location: 'BUILDING-B',
            severity: 'CRITICAL',
            created_at: '2026-08-11T03:22:30Z',
          },
          dataSchema: {
            alert_id: { type: 'string', minLength: 1 },
            alert_type: { enum: ['CAPACITY_LIMIT', 'TEMP_THRESHOLD', 'SECURITY_ALERT'] },
            location: { type: 'string', minLength: 1 },
            severity: { enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'] },
            created_at: { type: 'string', format: 'date-time' },
          },
          constraints: [
            'alert_id bắt buộc.',
            'alert_type phải nằm trong enum đã thống nhất.',
            'severity phải nằm trong enum.',
            'created_at là ISO 8601 UTC.',
          ],
          invalids: [
            { file: '01-missing-alert_id.json', mutate(sample) { delete sample.data.alert_id; } },
            { file: '02-invalid-severity.json', mutate(sample) { sample.data.severity = 'URGENT'; } },
            { file: '03-invalid-source.json', mutate(sample) { sample.source = 'notification'; } },
          ],
        },
        {
          key: 'business-policy-decision-created',
          eventType: 'business.policy.decision.created',
          source: 'core-business',
          occurredAt: '2026-08-11T03:23:10Z',
          description: 'Core Business tạo quyết định policy.',
          notes: 'decision_id, policy_id, result, reason, duration_ms, xử lý idempotency',
          baseData: {
            decision_id: 'DEC-001',
            policy_id: 'POL-001',
            policy_type: 'ACCESS_POLICY',
            result: 'ALLOW',
            reason: 'All conditions satisfied',
            duration_ms: 12,
            location: 'GATE-01',
            subject_type: 'student',
            decided_at: '2026-08-11T03:23:10Z',
          },
          boundaryData: {
            decision_id: 'DEC-002',
            policy_id: 'POL-001',
            policy_type: 'ACCESS_POLICY',
            result: 'DENY',
            reason: 'Invalid permission',
            duration_ms: 0,
            location: 'GATE-02',
            subject_type: 'staff',
            decided_at: '2026-08-11T03:23:11Z',
          },
          dataSchema: {
            decision_id: { type: 'string', minLength: 1 },
            policy_id: { type: 'string', minLength: 1 },
            policy_type: { enum: ['ACCESS_POLICY', 'ALERT_POLICY', 'SENSOR_POLICY'] },
            result: { enum: ['ALLOW', 'DENY'] },
            reason: { type: 'string', minLength: 1 },
            duration_ms: { type: 'integer', minimum: 0 },
            location: { type: 'string', minLength: 1 },
            subject_type: { enum: ['student', 'staff', 'guest', 'device'] },
            decided_at: { type: 'string', format: 'date-time' },
          },
          constraints: [
            'decision_id và policy_id bắt buộc.',
            'result phải là ALLOW hoặc DENY.',
            'duration_ms không được âm.',
            'decided_at là ISO 8601 UTC.',
          ],
          invalids: [
            { file: '01-missing-result.json', mutate(sample) { delete sample.data.result; } },
            { file: '02-invalid-duration_ms.json', mutate(sample) { sample.data.duration_ms = -1; } },
            { file: '03-invalid-eventType.json', mutate(sample) { sample.eventType = 'business.policy.decision.updated'; } },
          ],
        },
        {
          key: 'business-alert-resolved',
          eventType: 'business.alert.resolved',
          source: 'core-business',
          occurredAt: '2026-08-11T03:30:00Z',
          description: 'Core Business đóng vòng đời alert.',
          notes: 'alert_id, resolution_status, duration, thời gian xử lý cảnh báo',
          baseData: {
            alert_id: 'ALT-001',
            resolution_status: 'RESOLVED',
            resolved_by: 'operator',
            resolved_at: '2026-08-11T03:30:00Z',
            duration_ms: 480000,
          },
          boundaryData: {
            alert_id: 'ALT-002',
            resolution_status: 'CLOSED',
            resolved_by: 'automation',
            resolved_at: '2026-08-11T03:30:30Z',
            duration_ms: 0,
          },
          dataSchema: {
            alert_id: { type: 'string', minLength: 1 },
            resolution_status: { enum: ['RESOLVED', 'ACKNOWLEDGED', 'CLOSED'] },
            resolved_by: { type: 'string', minLength: 1 },
            resolved_at: { type: 'string', format: 'date-time' },
            duration_ms: { type: 'integer', minimum: 0 },
          },
          constraints: [
            'alert_id bắt buộc.',
            'resolution_status phải nằm trong enum.',
            'duration_ms không được âm.',
            'resolved_at là ISO 8601 UTC.',
          ],
          invalids: [
            { file: '01-missing-alert_id.json', mutate(sample) { delete sample.data.alert_id; } },
            { file: '02-invalid-resolution_status.json', mutate(sample) { sample.data.resolution_status = 'DONE'; } },
            { file: '03-invalid-source.json', mutate(sample) { sample.source = 'core'; } },
          ],
        },
      ],
    },
    {
      number: '09',
      slug: 'pair-09-access-gate-analytics',
      title: 'Access Gate -> Analytics',
      producer: 'Access Gate',
      consumer: 'Analytics Service',
      queue: 'access.events',
      source: 'access-gate',
      business: [
        'Access Gate phát hành log truy cập và deny event để Analytics thống kê lưu lượng và tỷ lệ từ chối.',
        'Consumer cần kiểm tra direction, card_id_hash, deny_reason, timestamp, idempotency và retry/DLQ.',
      ],
      events: [
        {
          key: 'access-log-created',
          eventType: 'access.log.created',
          source: 'access-gate',
          occurredAt: '2026-08-11T03:25:30Z',
          description: 'Một lượt truy cập hợp lệ được ghi nhận.',
          notes: 'direction enum, card_id_hash, user_type, recorded_at, idempotency',
          baseData: {
            gate_id: 'GATE-01',
            direction: 'IN',
            card_id_hash: 'sha256:abc123',
            user_type: 'student',
            recorded_at: '2026-08-11T03:25:30Z',
          },
          boundaryData: {
            gate_id: 'GATE-02',
            direction: 'OUT',
            card_id_hash: 'sha256:def456',
            user_type: 'staff',
            recorded_at: '2026-08-11T03:25:31Z',
          },
          dataSchema: {
            gate_id: { type: 'string', minLength: 1 },
            direction: { enum: ['IN', 'OUT'] },
            card_id_hash: { type: 'string', minLength: 1 },
            user_type: { enum: ['student', 'staff', 'guest'] },
            recorded_at: { type: 'string', format: 'date-time' },
          },
          constraints: [
            'gate_id bắt buộc.',
            'direction chỉ nhận IN hoặc OUT.',
            'card_id_hash dùng hash thay vì card_id gốc.',
            'recorded_at là ISO 8601 UTC.',
          ],
          invalids: [
            { file: '01-missing-gate_id.json', mutate(sample) { delete sample.data.gate_id; } },
            { file: '02-invalid-direction.json', mutate(sample) { sample.data.direction = 'ENTER'; } },
            { file: '03-invalid-source.json', mutate(sample) { sample.source = 'gate-service'; } },
          ],
        },
        {
          key: 'access-denied',
          eventType: 'access.denied',
          source: 'access-gate',
          occurredAt: '2026-08-11T03:27:10Z',
          description: 'Một lượt truy cập bị từ chối.',
          notes: 'deny_reason, card_id_hash, user_type, thống kê deny',
          baseData: {
            gate_id: 'GATE-01',
            card_id_hash: 'sha256:def456',
            user_type: 'student',
            deny_reason: 'INVALID_PERMISSION',
            recorded_at: '2026-08-11T03:27:10Z',
          },
          boundaryData: {
            gate_id: 'GATE-02',
            card_id_hash: 'sha256:fedcba',
            user_type: 'guest',
            deny_reason: 'EXPIRED_CARD',
            recorded_at: '2026-08-11T03:27:11Z',
          },
          dataSchema: {
            gate_id: { type: 'string', minLength: 1 },
            card_id_hash: { type: 'string', minLength: 1 },
            user_type: { enum: ['student', 'staff', 'guest'] },
            deny_reason: { enum: ['INVALID_PERMISSION', 'EXPIRED_CARD', 'UNKNOWN_CARD', 'DEVICE_ERROR'] },
            recorded_at: { type: 'string', format: 'date-time' },
          },
          constraints: [
            'gate_id bắt buộc.',
            'deny_reason phải mô tả lý do từ chối.',
            'card_id_hash là định danh đã hash.',
            'recorded_at là ISO 8601 UTC.',
          ],
          invalids: [
            { file: '01-missing-deny_reason.json', mutate(sample) { delete sample.data.deny_reason; } },
            { file: '02-invalid-user_type.json', mutate(sample) { sample.data.user_type = 'visitor'; } },
            { file: '03-invalid-eventVersion.json', mutate(sample) { sample.eventVersion = 'v1'; } },
          ],
        },
      ],
    },
  ];
}

function createPairArtifacts(pair) {
  const pairRoot = path.join(outputRoot, pair.slug);

  ensureDir(pairRoot);
  ensureDir(path.join(pairRoot, 'schema'));
  ensureDir(path.join(pairRoot, 'samples', 'valid'));
  ensureDir(path.join(pairRoot, 'samples', 'invalid'));
  ensureDir(path.join(pairRoot, 'scripts'));
  ensureDir(path.join(pairRoot, 'reports'));

  writeFile(path.join(pairRoot, 'scripts', 'test-event-contract.js'), validatorScript());
  writeFile(path.join(pairRoot, 'reports', '.gitkeep'), '');

  for (const event of pair.events) {
    writeJson(path.join(pairRoot, 'schema', `${event.eventType}.schema.json`), schemaFor(event, pair.source));

    const validDir = path.join(pairRoot, 'samples', 'valid', event.eventType);
    const invalidDir = path.join(pairRoot, 'samples', 'invalid', event.eventType);
    ensureDir(validDir);
    ensureDir(invalidDir);

    writeJson(path.join(validDir, '01-valid.json'), sampleEnvelope(pair, event, event.baseData));
    writeJson(path.join(validDir, '02-boundary.json'), sampleEnvelope(pair, event, event.boundaryData));

    event.invalids.forEach((invalid, index) => {
      const sample = clone(sampleEnvelope(pair, event, event.baseData));
      invalid.mutate(sample);
      writeJson(path.join(invalidDir, invalid.file || `${String(index + 1).padStart(2, '0')}-invalid.json`), sample);
    });
  }

  writeFile(path.join(pairRoot, 'event-contract.md'), buildEventMarkdown(pair));
  writeFile(path.join(pairRoot, 'event-test-matrix.md'), buildMatrix(pair));
  writeFile(path.join(pairRoot, 'producer-consumer-handshake.md'), buildHandshake(pair));
}

function main() {
  const pairs = buildPairs();
  ensureDir(outputRoot);
  writeFile(path.join(outputRoot, 'README.md'), buildRootReadme(pairs));

  for (const pair of pairs) {
    createPairArtifacts(pair);
  }

  console.log(`Generated queue contract tests for ${pairs.length} pairs.`);
}

main();