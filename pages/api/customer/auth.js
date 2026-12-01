import {
  clearCustomerSessionCookie,
  consumeEmailLoginCode,
  createEmailLoginCode,
  getAuthenticatedCustomer,
  hashPassword,
  setCustomerSessionCookie,
  verifyPasswordHash,
} from "../../../lib/customerAuth";
import {
  findCustomerByEmail,
  findOrCreateCustomer,
  isDatabaseConfigured,
  updateCustomerProfile,
} from "../../../lib/db";
import { sendLoginCodeEmail } from "../../../lib/email";

function formatPublicCustomer(c) {
  if (!c) return null;
  return {
    id: c.id,
    email: c.email,
    name: c.name || "",
    hasPassword: Boolean(c.password_hash || c.has_password),
    createdAt: c.created_at || null,
  };
}

export default async function handler(req, res) {
  const dbConfigured = isDatabaseConfigured();

  // GET: Verifica sessão atual da compradora
  if (req.method === "GET") {
    if (!dbConfigured) {
      return res.status(200).json({
        authenticated: false,
        dbConfigured: false,
        customer: null,
      });
    }

    try {
      const customer = await getAuthenticatedCustomer(req);
      return res.status(200).json({
        authenticated: Boolean(customer),
        dbConfigured: true,
        customer: formatPublicCustomer(customer),
      });
    } catch (err) {
      console.error("Erro ao verificar sessão da compradora:", err);
      return res.status(200).json({
        authenticated: false,
        dbConfigured: true,
        customer: null,
      });
    }
  }

  if (req.method !== "POST") {
    res.setHeader("Allow", ["GET", "POST"]);
    return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
  }

  const { action, email, code, password, name } = req.body || {};

  if (action === "logout") {
    clearCustomerSessionCookie(res);
    return res.status(200).json({ success: true });
  }

  if (!dbConfigured) {
    return res.status(503).json({
      error:
        "O banco de dados de compradoras (Neon Postgres) ainda não foi conectado. Adicione a variável DATABASE_URL.",
    });
  }

  try {
    // 1. Solicitar código de 6 dígitos por e-mail
    if (action === "request-code") {
      const normalizedEmail = String(email || "").trim().toLowerCase();
      if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
        return res.status(400).json({ error: "Informe um e-mail válido." });
      }

      const generatedCode = await createEmailLoginCode(normalizedEmail);
      const sendRes = await sendLoginCodeEmail({
        to: normalizedEmail,
        code: generatedCode,
      });

      if (!sendRes.success) {
        return res.status(500).json({
          error:
            "Não foi possível enviar o código por e-mail no momento. Tente novamente em instantes.",
        });
      }

      return res.status(200).json({
        success: true,
        message: `Enviamos um código de 6 dígitos para ${normalizedEmail}.`,
      });
    }

    // 2. Validar código de 6 dígitos e autenticar
    if (action === "verify-code") {
      const normalizedEmail = String(email || "").trim().toLowerCase();
      const valid = await consumeEmailLoginCode(normalizedEmail, code);
      if (!valid) {
        return res.status(401).json({
          error: "Código inválido ou expirado. Solicite um novo código.",
        });
      }

      const customer = await findOrCreateCustomer({
        email: normalizedEmail,
        name: name || "",
      });

      setCustomerSessionCookie(res, customer);
      return res.status(200).json({
        success: true,
        customer: formatPublicCustomer(customer),
      });
    }

    // 3. Login com e-mail e senha
    if (action === "login-password") {
      const normalizedEmail = String(email || "").trim().toLowerCase();
      if (!normalizedEmail || !password) {
        return res
          .status(400)
          .json({ error: "Informe seu e-mail e sua senha." });
      }

      const customer = await findCustomerByEmail(normalizedEmail);
      if (!customer) {
        return res.status(401).json({
          error:
            "Conta não encontrada. Se você já comprou um molde, entre usando o Código por E-mail.",
        });
      }

      if (!customer.password_hash) {
        return res.status(400).json({
          error:
            "Sua conta ainda não tem uma senha definida. Entre primeiro usando o Código por E-mail e depois defina sua senha no painel.",
        });
      }

      const ok = verifyPasswordHash(password, customer.password_hash);
      if (!ok) {
        return res.status(401).json({ error: "E-mail ou senha incorretos." });
      }

      setCustomerSessionCookie(res, customer);
      return res.status(200).json({
        success: true,
        customer: formatPublicCustomer(customer),
      });
    }

    // 4. Atualizar perfil / definir ou alterar senha (requer estar logada)
    if (action === "update-profile") {
      const current = await getAuthenticatedCustomer(req);
      if (!current) {
        return res.status(401).json({ error: "Sessão expirada. Faça login novamente." });
      }

      let passwordHash = null;
      if (password && String(password).trim()) {
        if (String(password).length < 6) {
          return res
            .status(400)
            .json({ error: "A senha deve ter no mínimo 6 caracteres." });
        }
        passwordHash = hashPassword(String(password));
      }

      const updated = await updateCustomerProfile({
        customerId: current.id,
        name: name !== undefined ? name : current.name,
        passwordHash,
      });

      return res.status(200).json({
        success: true,
        customer: formatPublicCustomer(updated || current),
        message: passwordHash
          ? "Dados e senha salvos com sucesso!"
          : "Dados atualizados com sucesso!",
      });
    }

    return res.status(400).json({ error: "Ação de autenticação inválida." });
  } catch (err) {
    console.error("Erro na autenticação da compradora:", err);
    return res
      .status(500)
      .json({ error: err.message || "Erro interno na autenticação." });
  }
}
