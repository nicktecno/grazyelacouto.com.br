import { isAdminAuthenticated } from "../../../lib/adminAuth";
import {
  getMoldes,
  saveMoldes,
  slugify,
} from "../../../lib/moldesStorage";

export default async function handler(req, res) {
  // Verificar autenticação
  if (!isAdminAuthenticated(req)) {
    return res.status(401).json({ error: "Acesso não autorizado" });
  }

  // 1. GET: Retorna lista de moldes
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
        alt,
        description,
        features,
        buyUrl,
        checkoutType,
        price,
        pdfFile,
        hasVariations,
        variations,
      } = body;

      if (!title || !title.trim()) {
        return res.status(400).json({ error: "O título do molde é obrigatório" });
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

      const cleanCheckoutType =
        checkoutType === "stripe" ? "stripe" : "hotmart";

      const cleanPrice = price ? String(price).trim() : "";
      const cleanPdfFile = pdfFile ? String(pdfFile).trim() : "";

      const cleanVariations = Array.isArray(variations)
        ? variations
            .map((v, idx) => ({
              id: v.id || `var-${Date.now()}-${idx}`,
              name: String(v.name || "").trim(),
              sizes: String(v.sizes || v.name || "").trim(),
              buyUrl: String(v.buyUrl || buyUrl || "").trim(),
              price: v.price ? String(v.price).trim() : cleanPrice,
              badge: v.badge ? String(v.badge).trim() : "",
              pdfFile: v.pdfFile ? String(v.pdfFile).trim() : cleanPdfFile,
              checkoutType:
                v.checkoutType === "stripe"
                  ? "stripe"
                  : cleanCheckoutType,
            }))
            .filter((v) => v.name)
        : [];

      const cleanCategory = (category || "Outros").trim();
      const cleanCategoryKey = categoryKey
        ? slugify(categoryKey)
        : slugify(cleanCategory);

      const moldeData = {
        id,
        title: title.trim(),
        category: cleanCategory,
        categoryKey: cleanCategoryKey,
        sizes: (sizes || "Tamanhos 38 ao 54").trim(),
        image:
          (image && image.trim()) ||
          "/images/bio/molde_blusa_simples.webp",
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
                "Acesso imediato no e-mail logo após confirmação",
              ],
        buyUrl: (buyUrl || "").trim(),
        checkoutType: cleanCheckoutType,
        price: cleanPrice,
        pdfFile: cleanPdfFile,
        hasVariations: Boolean(hasVariations && cleanVariations.length > 0),
        variations: cleanVariations,
        updatedAt: new Date().toISOString(),
      };

      // Se já existe, atualiza na mesma posição; se não, adiciona no topo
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

      // Tentar revalidação instantânea da página /moldes (Next.js ISR)
      try {
        await res.revalidate("/moldes");
      } catch (revErr) {
        // Em dev ou se ISR não puder ser chamado diretamente, ignora silenciosamente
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
