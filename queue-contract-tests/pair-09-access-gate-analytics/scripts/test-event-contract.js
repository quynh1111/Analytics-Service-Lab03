const fs = require('fs');
const path = require('path');
const Ajv2020 = require('ajv/dist/2020');
const addFormats = require('ajv-formats');

const root = path.resolve(__dirname, '..');
const schemaDir = path.join(root, 'schema');
const validDir = path.join(root, 'samples', 'valid');
const invalidDir = path.join(root, 'samples', 'invalid');

const ajv = new Ajv2020({ allErrors: true, strict: false });
addFormats(ajv);
const cache = new Map();

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function listJsonFiles(dirPath) {
  const files = [];
  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      files.push(...listJsonFiles(fullPath));
    } else if (entry.isFile() && entry.name.endsWith('.json')) {
      files.push(fullPath);
    }
  }
  return files;
}

function schemaPathFor(sampleFile) {
  const relative = path.relative(root, sampleFile);
  const parts = relative.split(path.sep);
  const eventFolder = parts[2];
  return path.join(schemaDir, eventFolder + '.schema.json');
}

function validate(sampleFile) {
  const schemaPath = schemaPathFor(sampleFile);
  if (!cache.has(schemaPath)) {
    const schema = JSON.parse(fs.readFileSync(schemaPath, 'utf8'));
    cache.set(schemaPath, ajv.compile(schema));
  }
  return cache.get(schemaPath)(readJson(sampleFile));
}

let failed = 0;

for (const file of listJsonFiles(validDir)) {
  const ok = validate(file);
  const rel = path.relative(root, file).replace(/\\/g, '/');
  console.log(ok ? '[PASS] ' + rel : '[FAIL] ' + rel);
  if (!ok) failed++;
}

for (const file of listJsonFiles(invalidDir)) {
  const ok = validate(file);
  const rel = path.relative(root, file).replace(/\\/g, '/');
  console.log(!ok ? '[PASS expected-invalid] ' + rel : '[FAIL unexpected-valid] ' + rel);
  if (ok) failed++;
}

process.exitCode = failed === 0 ? 0 : 1;
