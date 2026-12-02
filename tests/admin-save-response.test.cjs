const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const path = require("node:path");
const { test } = require("node:test");
const vm = require("node:vm");
const swc = require("next/dist/build/swc");

async function loadReader() {
  const filename = path.join(__dirname, "../lib/adminSaveResponse.js");
  const { code } = await swc.transform(readFileSync(filename, "utf8"), {
    filename,
    jsc: { parser: { syntax: "ecmascript" } },
    module: { type: "commonjs" },
  });
  const module = { exports: {} };
  vm.runInNewContext(code, {
    module,
    exports: module.exports,
    console: { error() {} },
  });
  return module.exports.readAdminSaveResponse;
}

function response(status, body) {
  return {
    status,
    ok: status >= 200 && status < 300,
    text: async () => body,
  };
}

test("reports an oversized request even when the response is not JSON", async () => {
  const read = await loadReader();
  const result = await read(response(413, "Request Entity Too Large"));
  assert.equal(result.success, false);
  assert.match(result.error, /limite de envio/);
});

test("preserves server errors and successful responses", async () => {
  const read = await loadReader();
  const failed = await read(response(401, '{"error":"Acesso não autorizado"}'));
  assert.equal(failed.success, false);
  assert.equal(failed.error, "Acesso não autorizado");
  const saved = await read(response(200, '{"success":true,"total":2}'));
  assert.equal(saved.success, true);
  assert.equal(saved.total, 2);
});

test("reports unexpected server responses without calling them network failures", async () => {
  const read = await loadReader();
  const result = await read(response(502, "<html>Bad Gateway</html>"));
  assert.equal(result.success, false);
  assert.match(result.error, /HTTP 502/);
});
