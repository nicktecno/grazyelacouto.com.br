import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { formatBRLFromCents } from "../../lib/moldeUtils";
import * as S from "./style";

function formatDateBR(iso) {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  } catch {
    return "";
  }
}

export default function MinhaConta() {
  const [checking, setChecking] = useState(true);
  const [dbConfigured, setDbConfigured] = useState(true);
  const [customer, setCustomer] = useState(null);

  // Login states
  const [authTab, setAuthTab] = useState("code"); // 'code' | 'password'
  const [email, setEmail] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState("");
  const [authSuccess, setAuthSuccess] = useState("");

  // Portal states
  const [activeTab, setActiveTab] = useState("library"); // 'library' | 'orders' | 'settings'
  const [libraryItems, setLibraryItems] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loadingLibrary, setLoadingLibrary] = useState(false);

  // Profile / password settings
  const [profileName, setProfileName] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState(null);

  const loadLibrary = useCallback(async () => {
    setLoadingLibrary(true);
    try {
      const res = await fetch("/api/customer/library");
      if (res.ok) {
        const data = await res.json();
        setLibraryItems(data.items || []);
        setOrders(data.orders || []);
        if (data.customer) {
          setCustomer(data.customer);
          setProfileName(data.customer.name || "");
        }
      }
    } catch {
      // ignora silenciosamente
    } finally {
      setLoadingLibrary(false);
    }
  }, []);

  const resumePendingDownload = () => {
    const params = new URLSearchParams(window.location.search);
    const itemId = params.get("downloadItemId");
    if (!itemId) return;

    const fileIndex = params.get("downloadFileIndex") || "0";
    window.location.assign(
      `/api/customer/download?itemId=${encodeURIComponent(
        itemId
      )}&fileIndex=${encodeURIComponent(fileIndex)}`
    );
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.has("downloadItemId")) {
      setAuthSuccess("Entre na sua conta para continuar o download.");
    }

    fetch("/api/customer/auth")
      .then((res) => res.json())
      .then((data) => {
        setDbConfigured(data.dbConfigured !== false);
        if (data.authenticated && data.customer) {
          setCustomer(data.customer);
          setProfileName(data.customer.name || "");
          loadLibrary();
        }
      })
      .catch(() => {})
      .finally(() => setChecking(false));
  }, [loadLibrary]);

  const handleRequestCode = async (e) => {
    e.preventDefault();
    setAuthError("");
    setAuthSuccess("");
    setAuthLoading(true);
    try {
      const res = await fetch("/api/customer/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "request-code", email }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setCodeSent(true);
        setAuthSuccess(
          data.message || "Código enviado! Confira sua caixa de entrada e spam."
        );
      } else {
        setAuthError(data.error || "Não foi possível enviar o código.");
      }
    } catch {
      setAuthError("Falha de conexão. Tente novamente.");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleVerifyCode = async (e) => {
    e.preventDefault();
    setAuthError("");
    setAuthLoading(true);
    try {
      const res = await fetch("/api/customer/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "verify-code", email, code }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setCustomer(data.customer);
        setProfileName(data.customer?.name || "");
        loadLibrary();
        resumePendingDownload();
      } else {
        setAuthError(data.error || "Código inválido.");
      }
    } catch {
      setAuthError("Falha de conexão. Tente novamente.");
    } finally {
      setAuthLoading(false);
    }
  };

  const handlePasswordLogin = async (e) => {
    e.preventDefault();
    setAuthError("");
    setAuthLoading(true);
    try {
      const res = await fetch("/api/customer/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "login-password", email, password }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setCustomer(data.customer);
        setProfileName(data.customer?.name || "");
        loadLibrary();
        resumePendingDownload();
      } else {
        setAuthError(data.error || "E-mail ou senha inválidos.");
      }
    } catch {
      setAuthError("Falha de conexão. Tente novamente.");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/customer/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "logout" }),
    });
    setCustomer(null);
    setLibraryItems([]);
    setOrders([]);
    setCodeSent(false);
    setCode("");
    setPassword("");
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileMsg(null);
    if (newPassword && newPassword !== confirmPassword) {
      setProfileMsg({
        type: "error",
        text: "A confirmação da senha não confere.",
      });
      return;
    }
    if (newPassword && newPassword.length < 6) {
      setProfileMsg({
        type: "error",
        text: "A senha deve ter no mínimo 6 caracteres.",
      });
      return;
    }

    setSavingProfile(true);
    try {
      const res = await fetch("/api/customer/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update-profile",
          name: profileName,
          password: newPassword || undefined,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setCustomer(data.customer);
        setNewPassword("");
        setConfirmPassword("");
        setProfileMsg({
          type: "success",
          text: data.message || "Alterações salvas com sucesso!",
        });
      } else {
        setProfileMsg({
          type: "error",
          text: data.error || "Não foi possível salvar.",
        });
      }
    } catch {
      setProfileMsg({ type: "error", text: "Falha de conexão." });
    } finally {
      setSavingProfile(false);
    }
  };

  if (checking) {
    return (
      <S.Page>
        <S.Container style={{ textAlign: "center", paddingTop: "4rem" }}>
          <p style={{ color: "#7a7065" }}>Carregando sua Área da Aluna...</p>
        </S.Container>
      </S.Page>
    );
  }

  if (!customer) {
    return (
      <S.Page>
        <S.Container>
          <S.AuthCard>
            <div className="header">
              <span className="eyebrow">Área da Aluna</span>
              <h1>Minha Biblioteca de Moldes</h1>
              <p>
                Acesse e baixe todos os moldes digitais adquiridos sempre que
                precisar.
              </p>
            </div>

            {!dbConfigured && (
              <S.AlertBox className="info">
                <strong>Configuração pendente:</strong> o banco de dados de
                compradoras (<code>DATABASE_URL</code> do Neon Postgres) ainda
                não foi conectado neste ambiente.
              </S.AlertBox>
            )}

            <S.AlertBox className="info">
              Comprou um molde? Sua conta já foi criada automaticamente com o{" "}
              <strong>e-mail usado no pagamento</strong>. Basta entrar abaixo!
            </S.AlertBox>

            <S.TabsRow>
              <button
                type="button"
                className={authTab === "code" ? "active" : ""}
                onClick={() => {
                  setAuthTab("code");
                  setAuthError("");
                }}
              >
                📧 Código no E-mail
              </button>
              <button
                type="button"
                className={authTab === "password" ? "active" : ""}
                onClick={() => {
                  setAuthTab("password");
                  setAuthError("");
                }}
              >
                🔑 Entrar com Senha
              </button>
            </S.TabsRow>

            {authError && (
              <S.AlertBox className="error">{authError}</S.AlertBox>
            )}
            {authSuccess && (
              <S.AlertBox className="success">{authSuccess}</S.AlertBox>
            )}

            {authTab === "code" ? (
              !codeSent ? (
                <S.Form onSubmit={handleRequestCode}>
                  <div className="field">
                    <label htmlFor="customer-email">Seu e-mail de compra</label>
                    <input
                      id="customer-email"
                      type="email"
                      placeholder="seunome@email.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                  <button
                    type="submit"
                    className="submitBtn"
                    disabled={authLoading || !dbConfigured}
                  >
                    {authLoading
                      ? "Enviando código..."
                      : "Enviar Código de Acesso →"}
                  </button>
                </S.Form>
              ) : (
                <S.Form onSubmit={handleVerifyCode}>
                  <div className="field">
                    <label htmlFor="customer-code">
                      Digite o código de 6 dígitos enviado para {email}
                    </label>
                    <input
                      id="customer-code"
                      className="codeInput"
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      placeholder="000000"
                      value={code}
                      onChange={(e) =>
                        setCode(e.target.value.replace(/\D/g, "").slice(0, 6))
                      }
                      required
                      autoFocus
                    />
                  </div>
                  <button
                    type="submit"
                    className="submitBtn"
                    disabled={authLoading || code.length !== 6}
                  >
                    {authLoading ? "Verificando..." : "Entrar na Minha Conta →"}
                  </button>
                  <button
                    type="button"
                    className="secondaryBtn"
                    onClick={() => {
                      setCodeSent(false);
                      setCode("");
                      setAuthSuccess("");
                    }}
                  >
                    Usar outro e-mail ou reenviar código
                  </button>
                </S.Form>
              )
            ) : (
              <S.Form onSubmit={handlePasswordLogin}>
                <div className="field">
                  <label htmlFor="pwd-email">E-mail</label>
                  <input
                    id="pwd-email"
                    type="email"
                    placeholder="seunome@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="field">
                  <label htmlFor="pwd-input">Senha</label>
                  <input
                    id="pwd-input"
                    type="password"
                    placeholder="Digite sua senha"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
                <button
                  type="submit"
                  className="submitBtn"
                  disabled={authLoading || !dbConfigured}
                >
                  {authLoading ? "Entrando..." : "Entrar →"}
                </button>
                <p
                  style={{
                    margin: "0.25rem 0 0",
                    fontSize: "0.8rem",
                    color: "#7a7065",
                    textAlign: "center",
                  }}
                >
                  Esqueceu ou ainda não definiu uma senha? Use a aba{" "}
                  <strong>Código no E-mail</strong> acima para entrar na hora.
                </p>
              </S.Form>
            )}
          </S.AuthCard>
        </S.Container>
      </S.Page>
    );
  }

  return (
    <S.Page>
      <S.Container>
        <S.PortalHeader>
          <div className="welcome">
            <span className="eyebrow">Área da Aluna · Ateliê Grazyela Couto</span>
            <h1>Olá, {customer.name || customer.email.split("@")[0]}!</h1>
            <p>
              {customer.email} · <strong>{libraryItems.length}</strong>{" "}
              {libraryItems.length === 1
                ? "molde disponível"
                : "moldes disponíveis"}
            </p>
          </div>
          <div className="actions">
            <Link href="/moldes" prefetch={false} className="shopBtn">
              + Ver Loja de Moldes
            </Link>
            <button type="button" className="logoutBtn" onClick={handleLogout}>
              Sair
            </button>
          </div>
        </S.PortalHeader>

        <S.PortalTabs>
          <button
            type="button"
            className={activeTab === "library" ? "active" : ""}
            onClick={() => setActiveTab("library")}
          >
            📐 Meus Moldes ({libraryItems.length})
          </button>
          <button
            type="button"
            className={activeTab === "orders" ? "active" : ""}
            onClick={() => setActiveTab("orders")}
          >
            🧾 Meus Pedidos ({orders.length})
          </button>
          <button
            type="button"
            className={activeTab === "settings" ? "active" : ""}
            onClick={() => setActiveTab("settings")}
          >
            🔒 Senha & Dados
          </button>
        </S.PortalTabs>

        {activeTab === "library" && (
          <>
            {loadingLibrary ? (
              <p style={{ color: "#7a7065" }}>Carregando seus moldes...</p>
            ) : libraryItems.length === 0 ? (
              <S.EmptyBox>
                <h3>Sua biblioteca ainda está vazia</h3>
                <p>
                  Assim que você adquirir um molde digital com o e-mail{" "}
                  <strong>{customer.email}</strong>, ele aparecerá aqui
                  automaticamente para baixar quando quiser.
                </p>
                <Link href="/moldes" prefetch={false}>Explorar Loja de Moldes →</Link>
              </S.EmptyBox>
            ) : (
              <S.LibraryGrid>
                {libraryItems.map((item) => (
                  <S.LibraryCard key={item.id}>
                    <div className="topRow">
                      <div className="thumb">
                        <img src={item.moldeImage} alt={item.moldeTitle} />
                      </div>
                      <div className="meta">
                        <h3>{item.moldeTitle}</h3>
                        {item.variationLabel && (
                          <span className="varBadge">{item.variationLabel}</span>
                        )}
                        <div className="dateInfo">
                          Adquirido em {formatDateBR(item.purchasedAt)}
                          {item.downloadCount > 0
                            ? ` · ${item.downloadCount} ${
                                item.downloadCount === 1
                                  ? "download"
                                  : "downloads"
                              }`
                            : ""}
                        </div>
                      </div>
                    </div>

                    <div className="filesBox">
                      <span className="filesHeading">
                        Arquivos Protegidos para Download
                      </span>
                      {item.files && item.files.length > 0 ? (
                        item.files.map((file, fIdx) => (
                          <a
                            key={fIdx}
                            href={file.downloadUrl}
                            className={`downloadBtn ${
                              fIdx > 0 ? "secondary" : ""
                            }`}
                          >
                            <span>📥 {file.label}</span>
                            <span>Baixar →</span>
                          </a>
                        ))
                      ) : (
                        <p style={{ margin: 0, fontSize: "0.84rem", color: "#7a7065" }}>
                          Arquivo em preparação. Entre no grupo de suporte no Telegram (link no e-mail da compra) se precisar de ajuda.
                        </p>
                      )}
                    </div>
                  </S.LibraryCard>
                ))}
              </S.LibraryGrid>
            )}
          </>
        )}

        {activeTab === "orders" && (
          <>
            {orders.length === 0 ? (
              <S.EmptyBox>
                <h3>Nenhum pedido encontrado</h3>
                <p>Seus pedidos concluídos aparecerão aqui.</p>
                <Link href="/moldes" prefetch={false}>Ir para a Loja de Moldes →</Link>
              </S.EmptyBox>
            ) : (
              <S.OrdersList>
                {orders.map((ord) => (
                  <S.OrderCard key={ord.id}>
                    <div className="orderTop">
                      <div>
                        <div className="orderId">Pedido #{ord.id}</div>
                        <div className="orderDate">
                          {formatDateBR(ord.paidAt)} ·{" "}
                          {ord.amountTotal > 0
                            ? formatBRLFromCents(ord.amountTotal)
                            : "Acesso Liberado"}
                        </div>
                      </div>
                      <span className="orderStatus">
                        {ord.status === "granted"
                          ? "✓ Acesso Liberado"
                          : "✓ Pagamento Confirmado"}
                      </span>
                    </div>
                    <div className="orderItems">
                      {(ord.items || []).map((it) => (
                        <div key={it.id}>
                          • <strong>{it.moldeTitle}</strong>
                          {it.variationLabel ? ` — ${it.variationLabel}` : ""}
                        </div>
                      ))}
                    </div>
                  </S.OrderCard>
                ))}
              </S.OrdersList>
            )}
          </>
        )}

        {activeTab === "settings" && (
          <S.SettingsCard>
            <h2>Dados da Conta & Senha</h2>
            <p className="desc">
              Você sempre pode entrar usando o código por e-mail. Se preferir,
              defina uma senha própria abaixo para acessar ainda mais rápido.
            </p>

            {profileMsg && (
              <S.AlertBox className={profileMsg.type}>
                {profileMsg.text}
              </S.AlertBox>
            )}

            <S.Form onSubmit={handleSaveProfile}>
              <div className="field">
                <label>E-mail cadastrado</label>
                <input type="email" value={customer.email} disabled />
              </div>
              <div className="field">
                <label htmlFor="profile-name">Seu nome</label>
                <input
                  id="profile-name"
                  type="text"
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  placeholder="Como prefere ser chamada"
                />
              </div>
              <div className="field">
                <label htmlFor="profile-pwd">
                  {customer.hasPassword
                    ? "Nova senha (deixe em branco para manter a atual)"
                    : "Criar uma senha própria (opcional, mínimo 6 caracteres)"}
                </label>
                <input
                  id="profile-pwd"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Mínimo 6 caracteres"
                />
              </div>
              {newPassword && (
                <div className="field">
                  <label htmlFor="profile-pwd-confirm">
                    Confirmar nova senha
                  </label>
                  <input
                    id="profile-pwd-confirm"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repita a senha"
                  />
                </div>
              )}
              <button
                type="submit"
                className="submitBtn"
                disabled={savingProfile}
              >
                {savingProfile ? "Salvando..." : "Salvar Alterações"}
              </button>
            </S.Form>
          </S.SettingsCard>
        )}
      </S.Container>
    </S.Page>
  );
}
