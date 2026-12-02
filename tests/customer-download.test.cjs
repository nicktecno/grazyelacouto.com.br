const assert = require("node:assert/strict");
const { test } = require("node:test");
const { readFileSync } = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const swc = require("next/dist/build/swc");

async function loadHandler({ item, customer = { id: "customer", email: "test@example.com" } }) {
  const file = path.join(__dirname, "../pages/api/customer/download.js");
  const { code } = await swc.transform(readFileSync(file, "utf8"), {
    filename: file,
    jsc: { parser: { syntax: "ecmascript" } },
    module: { type: "commonjs" },
  });
  const dependencies = {
    "../../../lib/customerAuth": { getAuthenticatedCustomer: async () => customer },
    "../../../lib/db": {
      getOrderItemForCustomer: async () => item,
      isDatabaseConfigured: () => true,
      logCustomerDownload: async () => {},
    },
    "../../../lib/moldesStorage": { getMoldes: async () => [] },
    "../../../lib/moldeUtils": { getEffectiveFiles: () => [] },
    "../../../lib/r2": {
      extractR2KeyFromUrl: () => null,
      getSignedR2DownloadUrl: async () => "https://storage.example/signed",
    },
  };
  const module = { exports: {} };
  vm.runInNewContext(code, {
    module,
    exports: module.exports,
    require: (name) => {
      if (!dependencies[name]) throw new Error(`Unexpected dependency: ${name}`);
      return dependencies[name];
    },
    Buffer,
    URLSearchParams,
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
    send(body) { this.body = body; return this; },
    redirect(status, location) {
      this.statusCode = status;
      this.location = location;
      return this;
    },
  };
}

function request() {
  return { method: "GET", query: { itemId: "item", fileIndex: "0" }, headers: {} };
}

test("downloads an embedded PDF as an attachment, not a data URL redirect", async () => {
  const pdf = Buffer.from("%PDF-example");
  const handler = await loadHandler({
    item: {
      id: "item",
      files: [{ url: `data:application/pdf;base64,${pdf.toString("base64")}`, filename: "molde verão.pdf" }],
    },
  });
  const res = response();
  await handler(request(), res);
  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body, pdf);
  assert.equal(res.headers["Content-Type"], "application/pdf");
  assert.equal(res.headers["Content-Disposition"], 'attachment; filename="molde-verao.pdf"');
  assert.equal(res.headers["Content-Length"], pdf.length);
  assert.equal(res.location, undefined);
});

test("rejects malformed embedded data instead of redirecting", async () => {
  const handler = await loadHandler({
    item: { id: "item", files: [{ url: "data:application/pdf;base64,broken!" }] },
  });
  const res = response();
  await handler(request(), res);
  assert.equal(res.statusCode, 500);
  assert.equal(res.body.error, "Arquivo digital inválido.");
  assert.equal(res.location, undefined);
});

test("downloads embedded ZIP files with a safe attachment name", async () => {
  const zip = Buffer.from("PK-example");
  const handler = await loadHandler({
    item: {
      id: "item",
      molde_title: "Molde Verão",
      files: [{ url: `data:application/zip;base64,${zip.toString("base64")}` }],
    },
  });
  const res = response();
  await handler(request(), res);
  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body, zip);
  assert.equal(res.headers["Content-Type"], "application/octet-stream");
  assert.equal(res.headers["Content-Disposition"], 'attachment; filename="Molde-Verao.zip"');
});

test("preserves redirects for ordinary URLs and signed R2 files", async () => {
  for (const [file, expected] of [
    [{ url: "/downloads/exemplo.pdf" }, "/downloads/exemplo.pdf"],
    [{ key: "moldes/exemplo.pdf" }, "https://storage.example/signed"],
  ]) {
    const handler = await loadHandler({ item: { id: "item", files: [file] } });
    const res = response();
    await handler(request(), res);
    assert.equal(res.statusCode, 302);
    assert.equal(res.location, expected);
  }
});

test("requires authentication before serving an embedded file", async () => {
  const handler = await loadHandler({
    customer: null,
    item: { id: "item", files: [{ url: "data:application/pdf;base64,JVBERg==" }] },
  });
  const res = response();
  await handler(request(), res);
  assert.equal(res.statusCode, 302);
  assert.equal(res.location, "/minha-conta?downloadItemId=item&downloadFileIndex=0");
});

test("does not serve a file when the customer cannot access the order", async () => {
  const handler = await loadHandler({ item: null });
  const res = response();
  await handler(request(), res);
  assert.equal(res.statusCode, 403);
  assert.equal(res.location, undefined);
});
