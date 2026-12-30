const test = require("node:test");
const assert = require("node:assert");
const {
  resolveGradeAndSizePurchase,
  isGradeCompleteVariation,
  getVariationPillLabel,
  getVariationStorefrontLabel,
  formatMoldeSizeRangeLabel,
  normalizeSizeRangeCopy,
  getGradeStorefrontLabel,
  buildGradeSizeCatalog,
  moldeUsesRangeBandVariations,
  getVariationRangeBandLabel,
  getMoldeCardSizesCaption,
  resolveMoldePromoPricing,
  resolveMoldeCheckoutType,
  isStripeCheckoutMolde,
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
  assert.match(catalog.gradeSubtitle, /38/);
  assert.match(catalog.gradeSubtitle, /54|40/);
});

test("normalizeSizeRangeCopy formata como no painel", () => {
  assert.equal(normalizeSizeRangeCopy("38 a 54"), "Tamanhos 38 ao 54");
  assert.equal(
    normalizeSizeRangeCopy("Tamanhos 38 a 54"),
    "Tamanhos 38 ao 54"
  );
  assert.equal(
    getGradeStorefrontLabel({
      sizes: "Tamanhos 38 ao 54",
      variations: [
        { name: "Grade Completa", sizes: "Tamanhos 38 ao 54" },
        { name: "38", sizes: "38" },
      ],
      hasVariations: true,
    }),
    "Tamanhos 38 ao 54"
  );
});

test("grade manual (Grade Completa + tamanhos 38 ao 54) ativa layout de escala", () => {
  const molde = {
    hasVariations: true,
    variationUi: "default",
    sizes: "Tamanhos 38 ao 54",
    variations: [
      {
        id: "g1",
        name: "Grade Completa",
        sizes: "Tamanhos 38 ao 54",
        price: "110.00",
      },
      { id: "s38", name: "38", sizes: "38" },
      { id: "s40", name: "40", sizes: "40" },
    ],
  };
  const catalog = resolveGradeAndSizePurchase(molde);
  assert.ok(catalog);
  assert.equal(catalog.gradeVariation.name, "Grade Completa");
  assert.match(catalog.gradeSubtitle, /38/);
  assert.match(catalog.gradeSubtitle, /ao/i);
});

test("formatMoldeSizeRangeLabel calcula faixa a partir do preset numérico", () => {
  const molde = {
    sizes: "38",
    hasVariations: true,
    variations: [
      { id: "g1", name: "Grade Completa", sizes: "38" },
      { id: "s36", name: "36", sizes: "36" },
      { id: "s54", name: "54", sizes: "54" },
    ],
  };
  const catalog = resolveGradeAndSizePurchase(molde);
  const label = formatMoldeSizeRangeLabel(molde, catalog);
  assert.match(label, /36/);
  assert.match(label, /54/);
  assert.match(label, /ao/i);
});

test("isGradeCompleteVariation", () => {
  assert.ok(isGradeCompleteVariation({ name: "Grade Completa (PP ao GG)" }));
  assert.ok(!isGradeCompleteVariation({ name: "Tamanho 42" }));
});

test("grade completa + faixas misturadas ativa seletor em duas etapas", () => {
  const molde = {
    hasVariations: true,
    sizes: "PP ao GG",
    variations: [
      {
        id: "g1",
        name: "Grade Completa",
        sizes: "Tamanhos 38 ao 54",
        price: "159.90",
      },
      {
        id: "v1",
        name: "Tamanho pp a p",
        sizes: "Tamanho 38-40",
        price: "24.90",
      },
      {
        id: "v2",
        name: "Tamanho M",
        sizes: "M",
        price: "24.90",
      },
    ],
  };
  assert.ok(!moldeUsesRangeBandVariations(molde));
  const catalog = resolveGradeAndSizePurchase(molde);
  assert.ok(catalog);
  assert.equal(catalog.gradeVariation.id, "g1");
  assert.equal(catalog.sizeVariations.length, 2);
  assert.equal(
    getVariationStorefrontLabel(molde.variations[0], molde),
    "Grade Completa"
  );
});

test("produto por faixas (corset) não ativa grade+avulso", () => {
  const molde = {
    hasVariations: true,
    sizes: "PP ao GG",
    variations: [
      {
        id: "v1",
        name: "Tamanho pp a p",
        sizes: "Tamanho 38-40",
        price: "24.90",
      },
      {
        id: "v2",
        name: "Tamanho m a g",
        sizes: "Tamanho 42-44",
        price: "24.90",
      },
    ],
  };
  assert.ok(moldeUsesRangeBandVariations(molde));
  assert.equal(
    getVariationRangeBandLabel(molde.variations[0]),
    "Tamanho pp a p"
  );
  assert.equal(buildGradeSizeCatalog(molde), null);
  assert.equal(resolveGradeAndSizePurchase(molde), null);
  assert.match(getMoldeCardSizesCaption(molde, null), /pp a p/);
});

test("getVariationPillLabel ignora preço e prioriza letra/numeração", () => {
  assert.equal(getVariationPillLabel({ name: "37.00", sizes: "M" }), "M");
  assert.equal(
    getVariationPillLabel({
      name: "Tamanho: GG",
      selectedOptions: { Tamanho: "GG" },
    }),
    "GG"
  );
  assert.equal(getVariationPillLabel({ name: "Tamanho 42", sizes: "42" }), "42");
});

test("catálogo ordena faixas numéricas (38 antes de 50)", () => {
  const molde = {
    hasVariations: true,
    sizes: "Tamanhos 38 ao 54",
    variations: [
      {
        id: "g1",
        name: "Grade Completa",
        sizes: "Tamanhos 38 ao 54",
        price: "159.90",
      },
      { id: "v50", name: "Tamanho 50 a 54", sizes: "50-54", price: "24.90" },
      { id: "v38", name: "Tamanho 38 a 40", sizes: "38-40", price: "24.90" },
      { id: "v42", name: "Tamanho 42 a 44", sizes: "42-44", price: "24.90" },
      { id: "v46", name: "Tamanho 46 a 48", sizes: "46-48", price: "24.90" },
    ],
  };
  const catalog = resolveGradeAndSizePurchase(molde);
  assert.ok(catalog);
  assert.deepEqual(
    catalog.sizeVariations.map((v) => v.id),
    ["v38", "v42", "v46", "v50"]
  );
});

test("preço promocional é por variação (não mistura grade com avulso)", () => {
  const molde = {
    hasVariations: true,
    promoEnabled: true,
    compareAtPrice: "159.90",
    price: "24.90",
    variations: [
      {
        id: "g",
        name: "Grade Completa",
        price: "24.90",
        promoEnabled: true,
        compareAtPrice: "159.90",
      },
      {
        id: "s",
        name: "Tamanho 38 a 40",
        price: "24.90",
        promoEnabled: true,
        compareAtPrice: "49.90",
      },
    ],
  };
  const gradePromo = resolveMoldePromoPricing(molde, molde.variations[0]);
  assert.equal(gradePromo.compareRaw, "159.90");
  assert.ok(gradePromo.showPromo);

  const unitPromo = resolveMoldePromoPricing(molde, molde.variations[1]);
  assert.equal(unitPromo.compareRaw, "49.90");
  assert.ok(unitPromo.showPromo);

  const unitPlain = resolveMoldePromoPricing(molde, {
    id: "n",
    price: "24.90",
    promoEnabled: false,
  });
  assert.ok(!unitPlain.showPromo);
});

test("blusa simples hotmart sem PDF não vende na Stripe", () => {
  const molde = {
    id: "blusa-simples",
    checkoutType: "stripe",
    buyUrl:
      "https://hotmart.com/pt-br/marketplace/produtos/blusa-simples/V108121681W",
    price: "37.00",
    files: [],
  };
  assert.equal(resolveMoldeCheckoutType(molde), "hotmart");
  assert.ok(!isStripeCheckoutMolde(molde));
});

test("normalizeSizeRangeCopy com hífen no campo Tamanho", () => {
  assert.equal(
    normalizeSizeRangeCopy("Tamanho 38-40"),
    "Tamanho 38 ao 40"
  );
});