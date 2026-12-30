export const FILE_TYPE_LABELS = {
  a4: "Molde PDF (A4)",
  plotter: "Molde Plotter",
  instructions: "Apostila / Instruções",
  zip: "Pacote Completo (ZIP)",
  other: "Arquivo Digital",
};

export function normalizeFilesArray(source) {
  if (!source) return [];

  if (Array.isArray(source.files) && source.files.length > 0) {
    return source.files
      .filter((f) => f && (f.url || f.key))
      .map((f, idx) => ({
        id: f.id || `file-${idx + 1}`,
        label:
          String(f.label || "").trim() ||
          FILE_TYPE_LABELS[f.type] ||
          `Arquivo #${idx + 1}`,
        type: f.type || "a4",
        url: String(f.url || "").trim(),
        key: String(f.key || "").trim(),
        storage: String(f.storage || "").trim(),
        filename: String(f.filename || "").trim(),
      }));
  }

  const legacyPdf = String(source.pdfFile || "").trim();
  if (legacyPdf) {
    return [
      {
        id: "file-1",
        label: "Molde PDF (A4)",
        type: "a4",
        url: legacyPdf,
        key: "",
        storage: "",
        filename: "",
      },
    ];
  }

  return [];
}

export function getEffectiveFiles(molde, variation = null) {
  if (variation) {
    const varFiles = normalizeFilesArray(variation);
    if (varFiles.length > 0) return varFiles;
  }
  return normalizeFilesArray(molde);
}

export function parsePriceToCents(rawPrice, fallbackCents = 3700) {
  if (rawPrice == null || rawPrice === "") return fallbackCents;
  if (typeof rawPrice === "number" && !Number.isNaN(rawPrice) && rawPrice > 0) {
    return Math.round(rawPrice * 100);
  }
  const str = String(rawPrice)
    .replace(/R\$/gi, "")
    .replace(/\s+/g, "")
    .trim();
  const match = str.match(/(\d+(?:[.,]\d{1,2})?)/);
  if (!match) return fallbackCents;
  const num = parseFloat(match[1].replace(",", "."));
  if (Number.isNaN(num) || num <= 0) return fallbackCents;
  return Math.round(num * 100);
}

export function formatBRLFromCents(cents) {
  const val = (Number(cents) || 0) / 100;
  return val.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

export function formatPriceDisplay(rawPrice, fallback = "R$ 37,00") {
  if (rawPrice == null || String(rawPrice).trim() === "") return fallback;
  const str = String(rawPrice).trim();
  if (/^R\$/i.test(str)) return str;
  const cents = parsePriceToCents(str, 0);
  if (cents > 0) return formatBRLFromCents(cents);
  return str;
}

/**
 * Preço promocional: `price` é o valor cobrado; `compareAtPrice` o “de” cortado.
 */
export function resolveMoldePromoPricing(molde, variation = null) {
  const hasVariationCatalog =
    Boolean(molde?.hasVariations) &&
    Array.isArray(molde?.variations) &&
    molde.variations.length > 0;

  const currentRaw =
    variation?.price != null && String(variation.price).trim() !== ""
      ? variation.price
      : molde?.price;

  let promoEnabled;
  let compareRaw;

  if (hasVariationCatalog && variation) {
    promoEnabled = Boolean(variation.promoEnabled);
    compareRaw =
      variation.compareAtPrice != null &&
      String(variation.compareAtPrice).trim() !== ""
        ? variation.compareAtPrice
        : "";
  } else {
    promoEnabled = Boolean(molde?.promoEnabled);
    compareRaw = molde?.compareAtPrice;
  }

  const currentCents = parsePriceToCents(currentRaw, 0);
  const compareCents = parsePriceToCents(compareRaw, 0);

  const showPromo =
    promoEnabled &&
    compareCents > 0 &&
    currentCents > 0 &&
    compareCents > currentCents;

  return {
    currentRaw,
    compareRaw,
    promoEnabled,
    showPromo,
    badgeLancamento: Boolean(molde?.badgeLancamento),
    badgePromocao: Boolean(molde?.badgePromocao),
  };
}

export function getVariationDisplayLabel(variation) {
  if (!variation) return "";
  if (isVariationRangeBand(variation)) {
    return getVariationRangeBandLabel(variation);
  }
  if (variation.name && String(variation.name).trim()) {
    return String(variation.name).trim();
  }
  if (
    variation.selectedOptions &&
    typeof variation.selectedOptions === "object"
  ) {
    const parts = Object.entries(variation.selectedOptions)
      .filter(([, val]) => val)
      .map(([k, val]) => `${k}: ${val}`);
    if (parts.length > 0) return parts.join(" · ");
  }
  return variation.sizes || "";
}

const GRADE_COMPLETE_PATTERN =
  /grade\s*completa|completa\s*do|multitamanhos?|todos\s*os\s*tamanhos|pp\s*ao\s*gg|\d{2}\s*ao\s*\d{2}/i;

export function isGradeCompleteVariation(variation) {
  if (!variation) return false;
  const parts = [variation.name, variation.sizes]
    .filter(Boolean)
    .join(" ");
  if (GRADE_COMPLETE_PATTERN.test(parts)) return true;
  const opts = variation.selectedOptions;
  if (opts && typeof opts === "object") {
    return Object.values(opts).some((val) =>
      GRADE_COMPLETE_PATTERN.test(String(val))
    );
  }
  return false;
}

const LETTER_SIZE_TOKENS =
  /^(PP|P|M|G|GG|XG|XXG|EG|GGG|U|XGG)$/i;

function looksLikePriceLabel(value) {
  const t = String(value || "").trim();
  if (!t) return false;
  if (/^R\$\s*\d/i.test(t)) return true;
  if (/^\d{1,4}[.,]\d{2}$/.test(t)) return true;
  return false;
}

export function getSizeLabelFromVariation(variation) {
  return getVariationPillLabel(variation);
}

/** Variação vendida como faixa (ex.: “Tamanho pp a p”, “Tamanho 38-40”) — não tamanho único. */
export function isVariationRangeBand(variation) {
  if (!variation || isGradeCompleteVariation(variation)) return false;
  const name = String(variation.name || "").trim();
  const sizes = String(variation.sizes || "").trim();
  const hay = `${name} ${sizes}`;
  if (/\d{2}\s*[-–]\s*\d{2}/.test(hay)) return true;
  if (/\b(pp|p|m|g|gg|xg)\s+a\s+(pp|p|m|g|gg|xg)\b/i.test(hay)) return true;
  if (/tamanhos?\s+.+\s+(-|–|a|ao)\s+.+/i.test(hay)) return true;
  return false;
}

export function moldeUsesRangeBandVariations(molde) {
  const vars = Array.isArray(molde?.variations) ? molde.variations : [];
  if (!vars.length) return false;
  if (vars.some((v) => isGradeCompleteVariation(v))) return false;
  const selling = vars.filter((v) => !isGradeCompleteVariation(v));
  if (!selling.length) return false;
  return selling.every((v) => isVariationRangeBand(v));
}

function getGradeCompleteVariationLabel(variation) {
  const name = String(variation?.name || "").trim();
  if (name && !looksLikePriceLabel(name)) return name;
  return "Grade completa";
}

export function getVariationRangeBandLabel(variation) {
  if (!variation) return "";
  const name = String(variation.name || "").trim();
  const sizes = String(variation.sizes || "").trim();
  if (name && !looksLikePriceLabel(name)) return name;
  if (sizes && !looksLikePriceLabel(sizes)) {
    return normalizeSizeRangeCopy(sizes) || sizes;
  }
  return "";
}

function isSingleSizeVariation(variation) {
  if (!variation || isVariationRangeBand(variation)) return false;
  const pill = getVariationPillLabel(variation);
  return /^\d{2}$/.test(pill) || LETTER_SIZE_TOKENS.test(pill || "");
}

const SIZE_LETTER_SORT_ORDER = [
  "PP",
  "P",
  "M",
  "G",
  "GG",
  "XG",
  "XXG",
  "EG",
  "GGG",
  "XGG",
];

function variationSizeSortMeta(variation) {
  if (!variation) return { type: "other", rank: 0, label: "" };

  const hay = [variation.sizes, variation.name]
    .map((x) => String(x || "").trim())
    .filter(Boolean)
    .join(" ");

  const numRange = hay.match(/(\d{2})\s*(?:a|ao|[-–])\s*(\d{2})/i);
  if (numRange) {
    return {
      type: "numeric",
      rank: parseInt(numRange[1], 10),
      label: hay,
    };
  }

  const letterRange = hay.match(
    /\b(pp|p|m|g|gg|xg|xxg)\s+a\s+(pp|p|m|g|gg|xg|xxg)\b/i
  );
  if (letterRange) {
    const token = letterRange[1].toUpperCase();
    const rank = SIZE_LETTER_SORT_ORDER.indexOf(token);
    return { type: "letter", rank: rank >= 0 ? rank : 99, label: hay };
  }

  if (/^\d{2}$/.test(String(variation.sizes || "").trim())) {
    return {
      type: "numeric",
      rank: parseInt(variation.sizes, 10),
      label: hay,
    };
  }

  const letter = hay.match(/\b(PP|P|M|G|GG|XG|XXG)\b/);
  if (letter) {
    const token = letter[1].toUpperCase();
    const rank = SIZE_LETTER_SORT_ORDER.indexOf(token);
    return { type: "letter", rank: rank >= 0 ? rank : 99, label: hay };
  }

  const loneNum = hay.match(/\b(3[2-9]|4[0-9]|5[0-6])\b/);
  if (loneNum) {
    return {
      type: "numeric",
      rank: parseInt(loneNum[1], 10),
      label: hay,
    };
  }

  return { type: "other", rank: 0, label: hay };
}

/** Ordem de vitrine: 38→54 ou PP→GG, não ordem de cadastro no admin. */
export function compareVariationsBySize(a, b) {
  const ma = variationSizeSortMeta(a);
  const mb = variationSizeSortMeta(b);
  if (ma.type === "numeric" && mb.type === "numeric") return ma.rank - mb.rank;
  if (ma.type === "letter" && mb.type === "letter") return ma.rank - mb.rank;
  if (ma.type !== mb.type) {
    const typeOrder = { numeric: 0, letter: 1, other: 2 };
    return typeOrder[ma.type] - typeOrder[mb.type];
  }
  return ma.label.localeCompare(mb.label, "pt", { sensitivity: "base" });
}

export function sortVariationsBySize(variations) {
  if (!Array.isArray(variations)) return [];
  return [...variations].sort(compareVariationsBySize);
}

/** Rótulo curto para pills (38, P, GG…) — nunca preço. */
export function getVariationPillLabel(variation) {
  if (!variation) return "";

  if (isGradeCompleteVariation(variation)) {
    return getGradeCompleteVariationLabel(variation);
  }

  if (isVariationRangeBand(variation)) {
    return getVariationRangeBandLabel(variation);
  }

  const opts = variation.selectedOptions;
  if (opts && typeof opts === "object") {
    for (const key of [
      "Tamanho",
      "tamanho",
      "Medida",
      "Numeração",
      "Size",
      "size",
    ]) {
      const val = opts[key];
      if (val != null && String(val).trim() && !looksLikePriceLabel(val)) {
        return String(val).trim();
      }
    }
    for (const [k, val] of Object.entries(opts)) {
      if (/formato|tipo|modelo|op[cç][aã]o/i.test(String(k))) continue;
      const v = String(val || "").trim();
      if (v && !looksLikePriceLabel(v) && v.length <= 8) return v;
    }
  }

  const sizes = String(variation.sizes || "").trim();
  if (sizes && !looksLikePriceLabel(sizes)) {
    if (LETTER_SIZE_TOKENS.test(sizes)) return sizes.toUpperCase();
    if (/^\d{2}$/.test(sizes)) return sizes;
    const letter = sizes.match(/\b(PP|XGG|GGG|XXG|XG|GG|EG|P|M|G)\b/i);
    if (letter) return letter[1].toUpperCase();
    const num = sizes.match(/\b(3[6-9]|4[0-9]|5[0-4])\b/);
    if (num) return num[1];
  }

  const name = String(variation.name || "").trim();
  if (name && !looksLikePriceLabel(name)) {
    const fromName = name.match(/tamanho\s*[:·]\s*(\S+)/i);
    if (fromName && !looksLikePriceLabel(fromName[1])) return fromName[1];

    const letter = name.match(/\b(PP|XGG|GGG|XXG|XG|GG|EG|P|M|G)\b/i);
    if (letter) return letter[1].toUpperCase();

    const num = name.match(/\b(3[6-9]|4[0-9]|5[0-4])\b/);
    if (num) return num[1];

    const stripped = name.replace(/^tamanho\s+/i, "").trim();
    if (LETTER_SIZE_TOKENS.test(stripped)) return stripped.toUpperCase();
    if (/^\d{2}$/.test(stripped)) return stripped;
    if (stripped.length <= 8 && !looksLikePriceLabel(stripped)) return stripped;
  }

  if (sizes && !looksLikePriceLabel(sizes)) return sizes;
  return name && !looksLikePriceLabel(name) ? name : "";
}

/** Letras (P, GG…) vs numeração de manequim (38, 40…). */
export function getMoldeSizeScaleKind(molde) {
  const groups = Array.isArray(molde?.optionGroups) ? molde.optionGroups : [];
  const sizeGroup = groups.find((g) =>
    /tamanho|size|medida|numera[cç][aã]o/i.test(String(g?.name || ""))
  );
  if (sizeGroup && Array.isArray(sizeGroup.values) && sizeGroup.values.length) {
    const vals = sizeGroup.values.map((v) => String(v).trim()).filter(Boolean);
    const letters = vals.filter((v) => LETTER_SIZE_TOKENS.test(v)).length;
    if (letters >= Math.ceil(vals.length * 0.5)) return "letter";
    const nums = vals.filter((v) => /^\d{2}$/.test(v)).length;
    if (nums >= Math.ceil(vals.length * 0.5)) return "numeric";
  }

  const hay = `${molde?.sizes || ""} ${(molde?.variations || [])
    .map((v) => getVariationPillLabel(v))
    .join(" ")}`;
  if (/\b(PP|P|M|G|GG|XG|XXG)\b/i.test(hay)) {
    if (!/\b(3[6-9]|4[0-9]|5[0-4])\b/.test(hay)) return "letter";
    if (
      /\b(PP|P|M|G|GG)\b/i.test(molde?.sizes || "") &&
      !/38\s*ao\s*54|36\s*ao\s*54/i.test(molde?.sizes || "")
    ) {
      return "letter";
    }
  }
  return "numeric";
}

/** Rótulo amigável na vitrine (letras ou “Tamanho 38”, não preço nem só “38” solto no meta). */
export function getVariationStorefrontLabel(variation, molde, opts = {}) {
  if (isGradeCompleteVariation(variation)) {
    return getGradeCompleteVariationLabel(variation);
  }

  if (isVariationRangeBand(variation)) {
    return getVariationRangeBandLabel(variation);
  }

  const pill = getVariationPillLabel(variation);
  if (!pill) return "";

  if (LETTER_SIZE_TOKENS.test(pill.trim())) {
    return pill.trim().toUpperCase();
  }

  if (/^\d{2}$/.test(pill)) {
    const kind = getMoldeSizeScaleKind(molde);
    const optLetter =
      variation?.selectedOptions?.Tamanho ||
      variation?.selectedOptions?.tamanho;
    if (
      kind === "letter" &&
      optLetter &&
      LETTER_SIZE_TOKENS.test(String(optLetter).trim())
    ) {
      return String(optLetter).trim().toUpperCase();
    }
    if (opts.compact || opts.forCard || opts.forSelect) {
      return `Tamanho ${pill}`;
    }
    return pill;
  }

  return pill;
}

function isDescriptiveSizeRange(text) {
  const t = String(text || "").trim();
  if (!t || /^\d{2}$/.test(t)) return false;
  return (
    /\bao\b|\baté\b|\d{2}\s+a\s+\d{2}/i.test(t) ||
    /–|—|-|\/|grade|tamanhos|multitamanho|pp|gg/i.test(t) ||
    t.length > 6
  );
}

/** Alinha vitrine ao texto do admin (“Tamanhos 38 ao 54”). */
export function normalizeSizeRangeCopy(text) {
  const s = String(text || "").trim();
  if (!s) return "";

  if (/^tamanhos?\s/i.test(s)) {
    const titledDash = s.match(/^tamanho\s+(\d{2})\s*[-–]\s*(\d{2})$/i);
    if (titledDash) return `Tamanho ${titledDash[1]} ao ${titledDash[2]}`;
    return s.replace(/\b(\d{2})\s+a\s+(\d{2})\b/gi, "$1 ao $2");
  }

  const shortA = s.match(/^(\d{2})\s+a\s+(\d{2})$/i);
  if (shortA) return `Tamanhos ${shortA[1]} ao ${shortA[2]}`;

  const aoBare = s.match(/^(\d{2})\s+ao\s+(\d{2})$/i);
  if (aoBare) return `Tamanhos ${aoBare[1]} ao ${aoBare[2]}`;

  const dash = s.match(/^(\d{2})\s*[-–]\s*(\d{2})$/);
  if (dash) return `Tamanhos ${dash[1]} ao ${dash[2]}`;

  return s;
}

/** Texto principal da grade na loja — prioriza o campo “Tamanho correspondente” do admin. */
export function getGradeStorefrontLabel(molde, catalog = null) {
  const gradeVariation =
    catalog?.gradeVariation || inferGradeVariation(molde) || null;

  const authored = [gradeVariation?.sizes, molde?.sizes]
    .map((x) => normalizeSizeRangeCopy(x))
    .find((x) => x && isDescriptiveSizeRange(x));

  if (authored) return authored;

  return formatMoldeSizeRangeLabel(molde, catalog);
}

/**
 * Texto de escala para vitrine (ex.: “Tamanhos 36 ao 54”, “PP ao GG”).
 * Para preset numérico, calcula min–max das variações se o campo sizes for só um número.
 */
function rangeLabelFromOptionGroups(molde) {
  const groups = Array.isArray(molde?.optionGroups) ? molde.optionGroups : [];
  const sizeGroup = groups.find((g) =>
    /tamanho|size|medida|numera[cç][aã]o/i.test(String(g?.name || ""))
  );
  if (!sizeGroup || !Array.isArray(sizeGroup.values) || !sizeGroup.values.length) {
    return "";
  }
  const vals = sizeGroup.values.map((v) => String(v).trim()).filter(Boolean);
  const nums = vals
    .map((v) => parseInt(v.replace(/\D/g, ""), 10))
    .filter((n) => !Number.isNaN(n) && n >= 32 && n <= 64);
  if (nums.length >= 2) {
    return `Tamanhos ${Math.min(...nums)} ao ${Math.max(...nums)}`;
  }
  const letters = vals.filter((v) => LETTER_SIZE_TOKENS.test(v));
  if (letters.length >= 2) {
    const order = ["PP", "P", "M", "G", "GG", "XG", "XXG"];
    const sorted = [...letters].map((l) => l.toUpperCase()).sort(
      (a, b) => order.indexOf(a) - order.indexOf(b)
    );
    return `Tamanhos ${sorted[0]} ao ${sorted[sorted.length - 1]}`;
  }
  return "";
}

function inferGradeVariation(molde) {
  if (!molde || !Array.isArray(molde.variations)) return null;

  const explicit = molde.variations.find((v) => isGradeCompleteVariation(v));
  if (explicit) return explicit;

  if (moldeUsesRangeBandVariations(molde)) return null;

  const withRange = molde.variations.filter((v) =>
    isDescriptiveSizeRange(v?.sizes)
  );
  if (withRange.length === 1) {
    const candidate = withRange[0];
    if (isVariationRangeBand(candidate)) return null;
    const others = molde.variations.filter((v) => v !== candidate);
    if (others.length && others.every((v) => isSingleSizeVariation(v))) {
      return candidate;
    }
    return null;
  }
  return null;
}

export function formatMoldeSizeRangeLabel(molde, catalog = null) {
  const gradeVariation =
    catalog?.gradeVariation || inferGradeVariation(molde) || null;
  const sizeVariations =
    catalog?.sizeVariations ||
    (Array.isArray(molde?.variations)
      ? molde.variations.filter(
          (v) => v !== gradeVariation && !isGradeCompleteVariation(v)
        )
      : []);

  if (gradeVariation?.sizes) {
    const normalized = normalizeSizeRangeCopy(gradeVariation.sizes);
    if (normalized && isDescriptiveSizeRange(normalized)) return normalized;
  }

  const moldeSizesNorm = normalizeSizeRangeCopy(molde?.sizes);
  if (moldeSizesNorm && isDescriptiveSizeRange(moldeSizesNorm)) {
    return moldeSizesNorm;
  }

  const fromGroups = rangeLabelFromOptionGroups(molde);
  if (fromGroups) return fromGroups;

  const candidates = [
    molde?.sizes,
    gradeVariation?.sizes,
    catalog?.gradeSubtitle,
  ]
    .map((s) => String(s || "").trim())
    .filter(Boolean);

  for (const c of candidates) {
    if (isDescriptiveSizeRange(c)) {
      if (/^tamanhos?\s/i.test(c)) return c;
      if (/\d{2}\s*ao\s*\d{2}/i.test(c)) return `Tamanhos ${c.replace(/^tamanhos?\s*/i, "")}`;
      return c;
    }
  }

  if (sizeVariations.length >= 1) {
    const labels = sizeVariations
      .map((v) => getVariationPillLabel(v))
      .filter(Boolean);

    const nums = labels
      .map((l) => parseInt(String(l), 10))
      .filter((n) => !Number.isNaN(n) && n >= 36 && n <= 60);
    if (nums.length >= 1) {
      const min = Math.min(...nums);
      const max = Math.max(...nums);
      if (min === max) return `Tamanho ${min}`;
      return `Tamanhos ${min} ao ${max}`;
    }

    const letters = labels
      .map((l) => String(l).trim().toUpperCase())
      .filter((l) => LETTER_SIZE_TOKENS.test(l));
    if (letters.length >= 2) {
      const order = ["PP", "P", "M", "G", "GG", "XG", "XXG", "EG", "GGG", "XGG"];
      const sorted = [...letters].sort(
        (a, b) => order.indexOf(a) - order.indexOf(b)
      );
      return `Tamanhos ${sorted[0]} ao ${sorted[sorted.length - 1]}`;
    }
    if (letters.length === 1) return `Tamanho ${letters[0]}`;
  }

  const fallback = candidates.find((c) => c && !/^\d{2}$/.test(c));
  if (fallback) return fallback;

  const loneNum = candidates.find((c) => /^\d{2}$/.test(c));
  if (loneNum) return `Tamanhos ${loneNum}`;
  return "Grade disponível";
}

/** No card da loja: escala da grade OU lista de faixas cadastradas. */
export function getMoldeCardSizesCaption(molde, gradeSizeCatalog) {
  if (gradeSizeCatalog) return getGradeStorefrontLabel(molde, gradeSizeCatalog);

  if (moldeUsesRangeBandVariations(molde)) {
    const labels = molde.variations
      .map((v) => getVariationRangeBandLabel(v))
      .filter(Boolean);
    if (labels.length === 1) return labels[0];
    if (labels.length <= 4) return labels.join(" · ");
    if (molde.sizes?.trim()) return molde.sizes.trim();
    return `${labels.slice(0, 3).join(" · ")} +${labels.length - 3} faixas`;
  }

  return getGradeStorefrontLabel(molde, gradeSizeCatalog);
}

/**
 * Monta catálogo grade + tamanhos avulsos (cadastro manual, preset ou grupo + variações).
 */
export function buildGradeSizeCatalog(molde) {
  if (
    !molde ||
    !molde.hasVariations ||
    !Array.isArray(molde.variations) ||
    molde.variations.length < 2
  ) {
    return null;
  }

  const gradeVariation = inferGradeVariation(molde);
  if (!gradeVariation) return null;

  const sizeVariations = molde.variations.filter(
    (v) => v !== gradeVariation && !isGradeCompleteVariation(v)
  );
  if (sizeVariations.length === 0) return null;

  const sortedSizes = sortVariationsBySize(sizeVariations);

  const catalog = {
    gradeVariation,
    sizeVariations: sortedSizes,
    gradeTitle: "Grade completa",
    gradeSubtitle: "",
    singleTitle: "Um tamanho",
  };
  catalog.gradeSubtitle = getGradeStorefrontLabel(molde, catalog);
  return catalog;
}

/**
 * Catálogo na loja — ignora variationUi "default" se houver grade + avulsos no cadastro.
 */
export function resolveGradeAndSizePurchase(molde) {
  return buildGradeSizeCatalog(molde);
}

export function matchVariationByOptions(molde, selectedOptions = {}) {
  if (!molde || !Array.isArray(molde.variations) || molde.variations.length === 0) {
    return null;
  }

  const groups = Array.isArray(molde.optionGroups)
    ? molde.optionGroups.filter((g) => g && g.name && Array.isArray(g.values) && g.values.length > 0)
    : [];

  if (groups.length === 0) {
    return molde.variations[0] || null;
  }

  const exact = molde.variations.find((v) => {
    const opts = v.selectedOptions || {};
    return groups.every((g) => {
      const wanted = String(selectedOptions[g.name] || "").trim().toLowerCase();
      const actual = String(opts[g.name] || "").trim().toLowerCase();
      return wanted && actual && wanted === actual;
    });
  });

  if (exact) return exact;

  // Fallback: match by joined label if legacy variation didn't have selectedOptions
  const wantedParts = groups
    .map((g) => String(selectedOptions[g.name] || "").trim().toLowerCase())
    .filter(Boolean);

  if (wantedParts.length > 0) {
    const byName = molde.variations.find((v) => {
      const hay = `${v.name || ""} ${v.sizes || ""}`.toLowerCase();
      return wantedParts.every((p) => hay.includes(p));
    });
    if (byName) return byName;
  }

  return null;
}

function isHotmartBuyUrl(url = "") {
  return /hotmart\.com|pay\.hotmart/i.test(String(url || ""));
}

/**
 * Stripe só na loja própria com PDF/ZIP; link Hotmart sem arquivo aqui → checkout externo.
 */
export function resolveMoldeCheckoutType(molde, variation = null) {
  const buyUrl = String(variation?.buyUrl || molde?.buyUrl || "");
  const explicit = String(
    variation?.checkoutType || molde?.checkoutType || ""
  ).toLowerCase();

  if (explicit === "hotmart") return "hotmart";

  const files = getEffectiveFiles(molde, variation);
  const hotmartLink = isHotmartBuyUrl(buyUrl);

  if (explicit === "stripe") {
    if (hotmartLink && files.length === 0) return "hotmart";
    return "stripe";
  }

  if (hotmartLink) return "hotmart";
  return "stripe";
}

export function isStripeCheckoutMolde(molde, variation = null) {
  return resolveMoldeCheckoutType(molde, variation) === "stripe";
}

/**
 * Remove URLs/chaves privadas de arquivos digitais antes de enviar para páginas públicas
 */
export function sanitizeMoldeForPublic(molde) {
  if (!molde || typeof molde !== "object") return molde;

  const rootFiles = normalizeFilesArray(molde);
  const safeVariations = Array.isArray(molde.variations)
    ? molde.variations.map((v) => {
        const varFiles = normalizeFilesArray(v);
        const { pdfFile, files, ...restVar } = v;
        return {
          ...restVar,
          checkoutType: resolveMoldeCheckoutType(molde, v),
          hasFiles: varFiles.length > 0 || rootFiles.length > 0,
          filesSummary: (varFiles.length > 0 ? varFiles : rootFiles).map((f) => ({
            label: f.label,
            type: f.type,
          })),
        };
      })
    : [];

  const { pdfFile, files, ...restMolde } = molde;

  return {
    ...restMolde,
    checkoutType: resolveMoldeCheckoutType(molde),
    hasFiles: rootFiles.length > 0 || safeVariations.some((v) => v.hasFiles),
    filesSummary: rootFiles.map((f) => ({
      label: f.label,
      type: f.type,
    })),
    variations: safeVariations,
  };
}
