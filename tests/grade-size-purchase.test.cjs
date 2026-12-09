const test = require("node:test");
const assert = require("node:assert");
const {
  resolveGradeAndSizePurchase,
  isGradeCompleteVariation,
} = require("../lib/moldeUtils.js");

test("detecta grade completa + tamanhos avulsos", () => {
  const molde = {
    hasVariations: true,
    sizes: "38 ao 54",
    variations: [
      { id: "g1", name: "Grade Completa", sizes: "38 ao 54" },
      { id: "s38", name: "Tamanho 38", sizes: "38" },
      { id: "s40", name: "Tamanho 40", sizes: "40" },
    ],
  };
  const catalog = resolveGradeAndSizePurchase(molde);
  assert.ok(catalog);
  assert.equal(catalog.gradeVariation.id, "g1");
  assert.equal(catalog.sizeVariations.length, 2);
  assert.equal(catalog.sizeVariations[0].id, "s38");
});

test("isGradeCompleteVariation", () => {
  assert.ok(isGradeCompleteVariation({ name: "Grade Completa (PP ao GG)" }));
  assert.ok(!isGradeCompleteVariation({ name: "Tamanho 42" }));
});