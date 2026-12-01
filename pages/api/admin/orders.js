import { isAdminAuthenticated } from "../../../lib/adminAuth";
import {
  grantManualOrder,
  isDatabaseConfigured,
  listAllOrdersForAdmin,
} from "../../../lib/db";
import { getMoldes } from "../../../lib/moldesStorage";
import {
  getEffectiveFiles,
  getVariationDisplayLabel,
  parsePriceToCents,
} from "../../../lib/moldeUtils";
import { sendOrderConfirmationEmail } from "../../../lib/email";
import { getSiteOrigin } from "../../../lib/siteUrl";

export default async function handler(req, res) {
  if (!isAdminAuthenticated(req)) {
    return res.status(401).json({ error: "Acesso não autorizado" });
  }

  if (req.method === "GET") {
    try {
      const data = await listAllOrdersForAdmin(120);
      return res.status(200).json(data);
    } catch (err) {
      console.error("Erro ao listar pedidos no admin:", err);
      return res
        .status(500)
        .json({ error: "Erro ao listar pedidos", details: err.message });
    }
  }

  if (req.method === "POST") {
    if (!isDatabaseConfigured()) {
      return res.status(503).json({
        error: "Conecte o banco Neon (DATABASE_URL) para liberar acessos.",
      });
    }

    try {
      const { email, name, moldeId, variationId, sendEmail = true } =
        req.body || {};

      if (!email || !moldeId) {
        return res
          .status(400)
          .json({ error: "E-mail da aluna e molde são obrigatórios." });
      }

      const moldes = await getMoldes();
      const molde = moldes.find((m) => m.id === moldeId);
      if (!molde) {
        return res.status(404).json({ error: "Molde não encontrado." });
      }

      const variation =
        variationId && Array.isArray(molde.variations)
          ? molde.variations.find((v) => v.id === variationId)
          : null;

      const files = getEffectiveFiles(molde, variation);
      const item = {
        moldeId: molde.id,
        moldeTitle: molde.title,
        moldeImage: molde.image || "",
        variationId: variation?.id || "",
        variationLabel: getVariationDisplayLabel(variation),
        selectedOptions: variation?.selectedOptions || {},
        unitAmount: parsePriceToCents(variation?.price || molde.price, 0),
        files,
      };

      const { orderId, customer } = await grantManualOrder({
        email,
        name: name || "",
        items: [item],
      });

      if (sendEmail) {
        const origin = getSiteOrigin();
        sendOrderConfirmationEmail({
          to: customer.email,
          customerName: customer.name || "Costureira",
          orderId,
          items: [item],
          portalUrl: `${origin}/minha-conta`,
        }).catch((err) =>
          console.error("Erro ao enviar e-mail de acesso liberado:", err)
        );
      }

      return res.status(200).json({
        success: true,
        orderId,
        customerEmail: customer.email,
      });
    } catch (err) {
      console.error("Erro ao liberar acesso manual:", err);
      return res
        .status(500)
        .json({ error: err.message || "Erro ao liberar acesso" });
    }
  }

  res.setHeader("Allow", ["GET", "POST"]);
  return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
}
