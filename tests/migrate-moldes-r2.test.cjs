const assert = require("node:assert/strict");
const { test } = require("node:test");
const {
  migrateCatalog,
  migrateDatabase,
  migrateFiles,
  parseEmbeddedFile,
} = require("../scripts/migrate-moldes-r2.cjs");

const pdf = `data:application/pdf;base64,${Buffer.from("%PDF-example").toString("base64")}`;

test("migrates embedded order snapshots while preserving other files and metadata", async () => {
  const saved = [];
  const original = [
    { id: "a", url: pdf, key: "", filename: "molde.pdf", label: "A4" },
    { id: "b", url: "https://example.com/file.pdf", key: "" },
  ];
  const result = await migrateFiles(original, async (file) => saved.push(file));
  assert.equal(result.changed, true);
  assert.equal(saved.length, 1);
  assert.deepEqual(result.files[0], {
    ...original[0],
    url: "",
    key: saved[0].key,
    storage: "r2-digital",
  });
  assert.deepEqual(result.files[1], original[1]);
  assert.equal(original[0].url, pdf);
});

test("migrates legacy catalog PDFs and variation files without dropping metadata", async () => {
  const catalog = {
    id: "molde",
    title: "Molde",
    pdfFile: pdf,
    variations: [{ id: "var", files: [{ url: pdf, filename: "molde.pdf" }], pdfFile: pdf }],
  };
  const result = await migrateCatalog(catalog, async () => {});
  assert.equal(result.changed, true);
  assert.equal(result.data.pdfFile, "");
  assert.ok(result.data.files[0].key.startsWith("moldes-arquivos/migrado-"));
  assert.equal(result.data.variations[0].pdfFile, "");
  assert.equal(result.data.variations[0].files[0].url, "");
  assert.equal(result.data.variations[0].id, "var");
});

test("rejects malformed or ambiguous files without overwriting their references", async () => {
  assert.throws(() => parseEmbeddedFile("data:application/pdf;base64,bad!"), /inválido/);
  await assert.rejects(
    migrateFiles([{ url: pdf, key: "existing-key" }], async () => {}),
    /revise-o manualmente/
  );
  await assert.rejects(
    migrateFiles([{ url: pdf }], async () => { throw new Error("falha R2"); }),
    /falha R2/
  );
});

test("migrates catalog before order snapshots and rejects concurrent changes", async () => {
  const updates = [];
  const sql = async (parts, ...values) => {
    const query = parts.join("?");
    if (query.includes("SELECT id, data")) {
      return values[0] === "" ? [{ id: "c1", data: { pdfFile: pdf } }] : [];
    }
    if (query.includes("SELECT id, files")) {
      return values[0] === "" ? [{ id: "o1", files: [{ url: pdf }] }] : [];
    }
    if (query.includes("UPDATE moldes_catalog")) {
      updates.push("catalog");
      assert.equal(JSON.parse(values[0]).pdfFile, "");
      assert.equal(JSON.parse(values[2]).pdfFile, pdf);
      return [{ id: values[1] }];
    }
    if (query.includes("UPDATE order_items")) {
      updates.push("order");
      assert.equal(JSON.parse(values[0])[0].url, "");
      assert.equal(JSON.parse(values[2])[0].url, pdf);
      return [{ id: values[1] }];
    }
    throw new Error("Unexpected query");
  };
  const summary = await migrateDatabase(sql, async () => {}, true);
  assert.deepEqual(updates, ["catalog", "order"]);
  assert.deepEqual(summary, { catalogCount: 1, orderCount: 1 });

  await assert.rejects(
    migrateDatabase(async (parts, ...values) => {
      const query = parts.join("?");
      if (query.includes("SELECT id, data")) {
        return values[0] === "" ? [{ id: "c1", data: { pdfFile: pdf } }] : [];
      }
      if (query.includes("UPDATE moldes_catalog")) return [];
      throw new Error("The scan should stop on conflict");
    }, async () => {}, true),
    /alterado durante a migração/
  );
});
