const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const path = require("node:path");
const { test } = require("node:test");
const vm = require("node:vm");
const swc = require("next/dist/build/swc");

async function loadHandler({ authenticated = true, enabled = true, signedUrl = "https://r2.example/signed" } = {}) {
  const filename = path.join(__dirname, "../pages/api/admin/digital-upload.js");
  const { code } = await swc.transform(readFileSync(filename, "utf8"), {
    filename,
    jsc: { parser: { syntax: "ecmascript" } },
    module: { type: "commonjs" },
  });
  const dependencies = {
    crypto: { randomUUID: () => "unique" },
    "../../../lib/adminAuth": { isAdminAuthenticated: () => authenticated },
    "../../../lib/db": { isDatabaseConfigured: () => true },
    "../../../lib/moldesStorage": { slugify: (value) => value.toLowerCase().replace(/[^a-z0-9]+/g, "-") },
    "../../../lib/r2": {
      getSignedR2UploadUrl: async () => signedUrl,
      getSignedR2DownloadUrl: async () => signedUrl,
    },
  };
  const module = { exports: {} };
  vm.runInNewContext(code, {
    module,
    exports: module.exports,
    require: (name) => {
      if (!dependencies[name]) throw new Error(`Unexpected dependency: ${name}`);
      return name === "crypto" ? { __esModule: true, default: dependencies[name] } : dependencies[name];
    },
    process: { env: { R2_DIRECT_UPLOAD_ENABLED: enabled ? "true" : "" } },
    console,
  });
  return module.exports.default;
}

function response() {
  return {
    headers: {},
    setHeader(name, value) { this.headers[name] = value; },
    status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; return this; },
    redirect(status, location) { this.statusCode = status; this.location = location; return this; },
  };
}

test("requires admin authentication", async () => {
  const handler = await loadHandler({ authenticated: false });
  const res = response();
  await handler({ method: "POST", body: { filename: "molde.pdf" } }, res);
  assert.equal(res.statusCode, 401);
});

test("preserves the existing upload flow when direct uploads are disabled", async () => {
  const handler = await loadHandler({ enabled: false });
  const res = response();
  await handler({ method: "POST", body: { filename: "molde.pdf" } }, res);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.directUpload, false);
});

test("authorizes a direct PDF upload with a private unique key", async () => {
  const handler = await loadHandler();
  const res = response();
  await handler({ method: "POST", body: { filename: "molde.pdf" } }, res);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.uploadUrl, "https://r2.example/signed");
  assert.equal(res.body.key, "moldes-arquivos/molde-unique.pdf");
  assert.equal(res.body.contentType, "application/pdf");
  assert.equal(res.headers["Cache-Control"], "no-store");
});

test("rejects unsupported files and missing storage configuration", async () => {
  const handler = await loadHandler();
  const invalid = response();
  await handler({ method: "POST", body: { filename: "arquivo.exe" } }, invalid);
  assert.equal(invalid.statusCode, 400);
  const unconfigured = response();
  await (await loadHandler({ signedUrl: null }))(
    { method: "POST", body: { filename: "molde.zip" } },
    unconfigured
  );
  assert.equal(unconfigured.statusCode, 503);
});
