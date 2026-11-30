import {
  verifyPassword,
  getExpectedToken,
  isAdminAuthenticated,
} from "../../../lib/adminAuth";

export default function handler(req, res) {
  if (req.method === "GET") {
    const authenticated = isAdminAuthenticated(req);
    return res.status(200).json({ authenticated });
  }

  if (req.method === "POST") {
    const { password, action } = req.body || {};

    if (action === "logout") {
      res.setHeader(
        "Set-Cookie",
        "admin_token=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax"
      );
      return res.status(200).json({ success: true, message: "Desconectado com sucesso" });
    }

    if (!verifyPassword(password)) {
      return res.status(401).json({ error: "Senha incorreta" });
    }

    const token = getExpectedToken();
    const isProduction = process.env.NODE_ENV === "production";
    const cookie = `admin_token=${token}; Path=/; Max-Age=2592000; SameSite=Lax${
      isProduction ? "; Secure" : ""
    }`;

    res.setHeader("Set-Cookie", cookie);
    return res.status(200).json({ success: true, token });
  }

  if (req.method === "DELETE") {
    res.setHeader(
      "Set-Cookie",
      "admin_token=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax"
    );
    return res.status(200).json({ success: true, message: "Desconectado com sucesso" });
  }

  res.setHeader("Allow", ["GET", "POST", "DELETE"]);
  return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
}
