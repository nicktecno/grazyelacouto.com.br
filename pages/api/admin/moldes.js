import { isAdminAuthenticated } from "../../../lib/adminAuth";
import {
  getMoldes,
  saveMoldes,
  slugify,
} from "../../../lib/moldesStorage";
import {
  buildGradeSizeCatalog,
  normalizeFilesArray,
} from "../../../lib/moldeUtils";

function cleanOptionGroups(rawGroups) {
  if (!Array.isArray(rawGroups)) return [];
  return rawGroups
    .map((g, idx) => {
      const name = String(g?.name || "").trim();
      const rawValues = Array.isArray(g?.values)
        ? g.values
        : typeof g?.valuesText === "string"
        ? g.valuesText.split(",")
        : [];
      const values = rawValues
        .map((v) => String(v || "").trim())
        .filter(Boolean);
      return {
        id: g?.id || `grp-${idx + 1}`,
        name,
        values: Array.from(new Set(values)),
      };
    })
    .filter((g) => g.name && g.values.length > 0);
}

export default async function handler(req, res) {
  // Verificar autenticação
  if (!isAdminAuthenticated(req)) {
    return res.status(401).json({ error: "Acesso não autorizado" });
  }

  // 1. GET: Retorna lista de moldes (com todos os campos privados para o admin)
  if (req.method === "GET") {
    try {
      const moldes = await getMoldes();
      return res.status(200).json({ moldes });
    } catch (err) {
      return res
        .status(500)
        .json({ error: "Erro ao carregar moldes", details: err.message });
    }
  }

  // 2. POST: Criar ou Atualizar um Molde
  if (req.method === "POST") {
    try {
      const body = req.body || {};
      const {
        id: rawId,
        title,
        category,
        categoryKey,
        sizes,
        image,
        gallery,
        technicalDrawing,
        difficulty,
        recommendedFabrics,
        fabricConsumption,
        easeNotes,
        alt,
        description,
        features,
        buyUrl,
        checkoutType,
        price,
        compareAtPrice,
        promoEnabled,
        badgeLancamento,
        badgePromocao,
        pdfFile,
        files,
        hasVariations,
        optionGroups,
        variations,
        variationUi,
      } = body;

      if (!title || !title.trim()) {
        return res
          .status(400)
          .json({ error: "O título do molde é obrigatório" });
      }

      const moldes = await getMoldes();
      const id = rawId ? slugify(rawId) : slugify(title);

      const cleanFeatures = Array.isArray(features)
        ? features.map((f) => String(f).trim()).filter(Boolean)
        : typeof features === "string"
        ? features
            .split("\n")
            .map((f) => f.trim())
            .filter(Boolean)
        : [];

      const cleanGallery = Array.isArray(gallery)
        ? gallery.map((u) => String(u || "").trim()).filter(Boolean)
        : [];

      const cleanCheckoutType =
        checkoutType === "hotmart" ? "hotmart" : "stripe";

      const cleanPrice = price ? String(price).trim() : "";
      const cleanCompareAt = compareAtPrice
        ? String(compareAtPrice).trim()
        : "";
      const cleanPromoEnabled = Boolean(promoEnabled);
      const cleanBadgeLancamento = Boolean(badgeLancamento);
      const cleanBadgePromocao = Boolean(badgePromocao);
      const cleanRootFiles = normalizeFilesArray({ files, pdfFile });
      const cleanPdfFile =
        cleanRootFiles[0]?.url || (pdfFile ? String(pdfFile).trim() : "");

      const normalizedGroups = cleanOptionGroups(optionGroups);

      const cleanVariations = Array.isArray(variations)
        ? variations
            .map((v, idx) => {
              const varFiles = normalizeFilesArray(v);
              const selectedOptions =
                v.selectedOptions && typeof v.selectedOptions === "object"
                  ? Object.fromEntries(
                      Object.entries(v.selectedOptions)
                        .map(([k, val]) => [
                          String(k).trim(),
                          String(val || "").trim(),
                        ])
                        .filter(([k, val]) => k && val)
                    )
                  : {};

              return {
                id: v.id || `var-${Date.now()}-${idx}`,
                name: String(v.name || "").trim(),
                sizes: String(v.sizes || v.name || "").trim(),
                selectedOptions,
                buyUrl: String(v.buyUrl || buyUrl || "").trim(),
                price: v.price ? String(v.price).trim() : cleanPrice,
                compareAtPrice: v.compareAtPrice
                  ? String(v.compareAtPrice).trim()
                  : "",
                promoEnabled: Boolean(v.promoEnabled),
                badge: v.badge ? String(v.badge).trim() : "",
                files: varFiles,
                pdfFile: varFiles[0]?.url || (v.pdfFile ? String(v.pdfFile).trim() : cleanPdfFile),
                checkoutType:
                  v.checkoutType === "hotmart"
                    ? "hotmart"
                    : cleanCheckoutType,
              };
            })
            .filter((v) => v.name)
        : [];

      const cleanCategory = (category || "Outros").trim();
      const cleanCategoryKey = categoryKey
        ? slugify(categoryKey)
        : slugify(cleanCategory);

      const hasVarFlag = Boolean(hasVariations && cleanVariations.length > 0);
      let resolvedVariationUi = "";
      const gradeCatalog = buildGradeSizeCatalog({
        hasVariations: hasVarFlag,
        variations: cleanVariations,
        sizes: sizes || "",
        optionGroups: hasVarFlag ? normalizedGroups : [],
      });
      if (gradeCatalog) {
        resolvedVariationUi = "grade_and_sizes";
      } else if (variationUi === "default") {
        resolvedVariationUi = "default";
      }

      const moldeData = {
        id,
        title: title.trim(),
        category: cleanCategory,
        categoryKey: cleanCategoryKey,
        sizes: (sizes || "Tamanhos 38 ao 54").trim(),
        image:
          (image && image.trim()) ||
          "/images/bio/molde_blusa_simples.webp",
        gallery: cleanGallery,
        technicalDrawing: String(technicalDrawing || "").trim(),
        difficulty: String(difficulty || "").trim(),
        recommendedFabrics: String(recommendedFabrics || "").trim(),
        fabricConsumption: String(fabricConsumption || "").trim(),
        easeNotes: String(easeNotes || "").trim(),
        alt:
          (alt && alt.trim()) ||
          `Molde Digital ${title.trim()} — Grazyela Couto`,
        description: (description || "").trim(),
        features:
          cleanFeatures.length > 0
            ? cleanFeatures
            : [
                "Grade completa pronta para imprimir",
                "Arquivo PDF com gabarito e margens inclusas",
                "Acesso imediato na Área da Aluna e no e-mail",
              ],
        buyUrl: (buyUrl || "").trim(),
        checkoutType: cleanCheckoutType,
        price: cleanPrice,
        compareAtPrice: cleanCompareAt,
        promoEnabled: cleanPromoEnabled,
        badgeLancamento: cleanBadgeLancamento,
        badgePromocao: cleanBadgePromocao,
        pdfFile: cleanPdfFile,
        files: cleanRootFiles,
        hasVariations: Boolean(hasVariations && cleanVariations.length > 0),
        optionGroups: hasVariations ? normalizedGroups : [],
        variations: cleanVariations,
        variationUi: resolvedVariationUi,
        updatedAt: new Date().toISOString(),
      };

      const existingIndex = moldes.findIndex((m) => m.id === id);
      let updatedMoldes = [];

      if (existingIndex >= 0) {
        updatedMoldes = [...moldes];
        updatedMoldes[existingIndex] = {
          ...moldes[existingIndex],
          ...moldeData,
        };
      } else {
        updatedMoldes = [moldeData, ...moldes];
      }

      await saveMoldes(updatedMoldes);

      // Revalidação instantânea da vitrine e da página individual do molde
      try {
        await res.revalidate("/moldes");
        await res.revalidate(`/moldes/${id}`);
      } catch (revErr) {
        // Ignora silenciosamente em dev
      }

      return res.status(200).json({
        success: true,
        molde: moldeData,
        total: updatedMoldes.length,
      });
    } catch (err) {
      console.error("Erro ao salvar molde:", err);
      return res
        .status(500)
        .json({ error: "Erro ao salvar molde", details: err.message });
    }
  }

  // 3. PUT: Reordenar ou salvar lista completa
  if (req.method === "PUT") {
    try {
      const { moldes } = req.body || {};
      if (!Array.isArray(moldes)) {
        return res
          .status(400)
          .json({ error: "Parâmetro moldes deve ser um array" });
      }

      await saveMoldes(moldes);

      try {
        await res.revalidate("/moldes");
      } catch (e) {}

      return res.status(200).json({ success: true, moldes });
    } catch (err) {
      return res
        .status(500)
        .json({ error: "Erro ao reordenar moldes", details: err.message });
    }
  }

  // 4. DELETE: Excluir um Molde
  if (req.method === "DELETE") {
    try {
      const { id } = req.query;
      if (!id) {
        return res.status(400).json({ error: "ID do molde é obrigatório" });
      }

      const moldes = await getMoldes();
      const updated = moldes.filter((m) => m.id !== id);

      if (updated.length === moldes.length) {
        return res.status(404).json({ error: "Molde não encontrado" });
      }

      await saveMoldes(updated);

      try {
        await res.revalidate("/moldes");
        await res.revalidate(`/moldes/${id}`);
      } catch (e) {}

      return res
        .status(200)
        .json({ success: true, message: "Molde excluído com sucesso" });
    } catch (err) {
      return res
        .status(500)
        .json({ error: "Erro ao excluir molde", details: err.message });
    }
  }

  res.setHeader("Allow", ["GET", "POST", "PUT", "DELETE"]);
  return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
}
