import { isAdminAuthenticated } from "../../../lib/adminAuth";
import {
  deleteCustomerForAdmin,
  isDatabaseConfigured,
  listCustomersForAdmin,
} from "../../../lib/db";

export default async function handler(req, res) {
  if (!isAdminAuthenticated(req)) {
    return res.status(401).json({ error: "Acesso não autorizado" });
  }

  if (req.method === "GET") {
    if (!isDatabaseConfigured()) {
      return res.status(200).json({ configured: false, customers: [] });
    }

    try {
      const customers = await listCustomersForAdmin();
      return res.status(200).json({ configured: true, customers });
    } catch (err) {
      console.error("Erro ao listar clientes no admin:", err);
      return res.status(500).json({ error: "Erro ao listar clientes." });
    }
  }

  if (req.method === "DELETE") {
    if (!isDatabaseConfigured()) {
      return res.status(503).json({
        error: "Banco de dados não configurado para excluir clientes.",
      });
    }

    try {
      const {
        customerId,
        deleteAccount = false,
        deleteOrders = false,
        deleteDownloadLogs = false,
      } = req.body || {};

      if (!customerId || typeof customerId !== "string") {
        return res.status(400).json({ error: "customerId é obrigatório." });
      }

      const selectedOptions = [deleteAccount, deleteOrders, deleteDownloadLogs];
      if (!selectedOptions.some((option) => option === true)) {
        return res
          .status(400)
          .json({ error: "Selecione ao menos um tipo de dado para excluir." });
      }

      const result = await deleteCustomerForAdmin({
        customerId,
        deleteAccount: deleteAccount === true,
        deleteOrders: deleteOrders === true,
        deleteDownloadLogs: deleteDownloadLogs === true,
      });

      if (!result) {
        return res.status(404).json({ error: "Cliente não encontrado." });
      }

      return res.status(200).json({ success: true, ...result });
    } catch (err) {
      console.error("Erro ao excluir cliente no admin:", err);
      return res
        .status(500)
        .json({ error: err.message || "Erro ao excluir cliente." });
    }
  }

  res.setHeader("Allow", ["GET", "DELETE"]);
  return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
}
