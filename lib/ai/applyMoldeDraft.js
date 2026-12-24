const PRESET_CATEGORIES = new Set([
  "Blazers",
  "Camisas",
  "Saias",
  "Blusas",
  "Vestidos",
  "Calças",
  "Macacões",
  "Casacos",
  "Outros",
]);

/**
 * Mescla rascunho do assistente no estado do formulário admin.
 * @param {object} initialForm - INITIAL_FORM atual
 * @param {object} draft - JSON do assistente
 */
export function applyMoldeDraftToForm(initialForm, draft) {
  if (!draft || typeof draft !== "object") return initialForm;

  const next = { ...initialForm };

  const str = (v) => (typeof v === "string" ? v : v == null ? "" : String(v));

  if (draft.title) next.title = str(draft.title).trim();
  if (draft.category && PRESET_CATEGORIES.has(draft.category)) {
    next.category = draft.category;
  }
  if (draft.customCategory) next.customCategory = str(draft.customCategory).trim();
  if (draft.sizes) next.sizes = str(draft.sizes).trim();
  if (draft.checkoutType === "stripe" || draft.checkoutType === "hotmart") {
    next.checkoutType = draft.checkoutType;
  }
  if (draft.price) next.price = str(draft.price).trim();
  if (draft.compareAtPrice) next.compareAtPrice = str(draft.compareAtPrice).trim();
  if (typeof draft.promoEnabled === "boolean") next.promoEnabled = draft.promoEnabled;
  if (typeof draft.badgeLancamento === "boolean") {
    next.badgeLancamento = draft.badgeLancamento;
  }
  if (typeof draft.badgePromocao === "boolean") {
    next.badgePromocao = draft.badgePromocao;
  }
  if (draft.description) next.description = str(draft.description).trim();
  if (draft.difficulty) next.difficulty = str(draft.difficulty).trim();
  if (draft.recommendedFabrics)
    next.recommendedFabrics = str(draft.recommendedFabrics).trim();
  if (draft.fabricConsumption)
    next.fabricConsumption = str(draft.fabricConsumption).trim();
  if (draft.easeNotes) next.easeNotes = str(draft.easeNotes).trim();
  if (draft.alt) next.alt = str(draft.alt).trim();

  if (Array.isArray(draft.features) && draft.features.length) {
    next.features = draft.features
      .map((f) => str(f).trim())
      .filter(Boolean);
  }

  if (typeof draft.hasVariations === "boolean") {
    next.hasVariations = draft.hasVariations;
  }
  if (Array.isArray(draft.optionGroups)) {
    next.optionGroups = draft.optionGroups;
  }
  if (Array.isArray(draft.variations)) {
    next.variations = draft.variations;
  }

  if (Array.isArray(draft.files) && draft.files.length) {
    next.files = draft.files.map((file, i) => ({
      id: file.id || `file-${i + 1}`,
      type: file.type || "a4",
      label: file.label || `Arquivo ${i + 1}`,
      url: file.url || "",
      key: file.key || "",
      filename: file.filename || "",
    }));
  }

  return next;
}