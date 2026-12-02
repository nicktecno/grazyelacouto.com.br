const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const path = require("node:path");
const { test } = require("node:test");
const vm = require("node:vm");
const swc = require("next/dist/build/swc");

test("presigns PUT with the intended content type and no empty-body checksum", async () => {
  const filename = path.join(__dirname, "../lib/r2.js");
  const { code } = await swc.transform(readFileSync(filename, "utf8"), {
    filename,
    jsc: { parser: { syntax: "ecmascript" } },
    module: { type: "commonjs" },
  });
  const module = { exports: {} };
  vm.runInNewContext(code, {
    module,
    exports: module.exports,
    require,
    process: { env: {
      R2_ACCOUNT_ID: "example",
      R2_ACCESS_KEY_ID: "example",
      R2_SECRET_ACCESS_KEY: "example",
      R2_BUCKET_NAME: "example",
      R2_DIGITAL_BUCKET_NAME: "private-example",
    } },
    Set,
  });

  const signedUrl = await module.exports.getSignedR2UploadUrl({
    key: "moldes-arquivos/example.pdf",
    contentType: "application/pdf",
  });
  const params = new URL(signedUrl).searchParams;
  assert.ok(new URL(signedUrl).hostname.startsWith("private-example."));
  assert.equal(params.get("X-Amz-SignedHeaders"), "content-type;host");
  assert.equal(params.has("x-amz-checksum-crc32"), false);
  assert.equal(params.get("X-Amz-Expires"), "300");

  const downloadUrl = await module.exports.getSignedR2DownloadUrl({
    key: "moldes-arquivos/example.pdf",
    storage: "r2-digital",
  });
  assert.ok(new URL(downloadUrl).hostname.startsWith("private-example."));

  const legacyUrl = await module.exports.getSignedR2DownloadUrl({
    key: "moldes-arquivos/legacy.pdf",
  });
  assert.ok(new URL(legacyUrl).hostname.startsWith("example.example."));
});
