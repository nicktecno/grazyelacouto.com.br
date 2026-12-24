import React, { useCallback, useEffect, useRef, useState } from "react";
import * as S from "./style";

const WELCOME =
  "Olá! Envie os arquivos do molde (PDF, fichas, imagens) usando o botão abaixo. Vou ler o material, fazer perguntas sobre o produto e, no final, mostrar um resumo para você aprovar ou ajustar antes de preencher o formulário.";

function readFileAsDataUri(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

export default function MoldeAssistantPanel({ onApplyDraft, onPage = false }) {
  const [messages, setMessages] = useState([
    { role: "assistant", content: WELCOME },
  ]);
  const [fileContext, setFileContext] = useState("");
  const [uploadedNames, setUploadedNames] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [pendingDraft, setPendingDraft] = useState(null);
  const chatEndRef = useRef(null);
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, pendingDraft]);

  const sendToAssistant = useCallback(
    async (nextMessages, context) => {
      setLoading(true);
      setError("");
      try {
        const res = await fetch("/api/admin/molde-assistant", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: nextMessages.filter((m) => m.role !== "system"),
            fileContext: context ?? fileContext,
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data.error || "Erro no assistente");
        }
        const suffix =
          data.fallbackUsed && data.providerUsed === "gemini-flash-lite"
            ? "\n\n_(Resposta via Gemini — fallback; Flow indisponível.)_"
            : "";
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: (data.reply || "") + suffix },
        ]);
        if (data.draft) setPendingDraft(data.draft);
      } catch (e) {
        setError(e.message || "Falha ao falar com o assistente.");
      } finally {
        setLoading(false);
      }
    },
    [fileContext]
  );

  const handleUpload = async (e) => {
    const list = Array.from(e.target.files || []);
    e.target.value = "";
    if (!list.length) return;

    setUploading(true);
    setError("");
    try {
      const payloadFiles = [];
      for (const file of list.slice(0, 8)) {
        const data = await readFileAsDataUri(file);
        payloadFiles.push({ filename: file.name, data });
      }

      const res = await fetch("/api/admin/molde-assistant-extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ files: payloadFiles }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Erro ao ler arquivos");
      }

      const mergedContext = [fileContext, data.extractedText]
        .filter(Boolean)
        .join("\n\n");
      setFileContext(mergedContext);
      setUploadedNames((prev) => [
        ...prev,
        ...(data.fileNames || []).filter((n) => !prev.includes(n)),
      ]);

      const userMsg = `Enviei os arquivos: ${(data.fileNames || []).join(", ")}. Leia o material e me diga o que já entendeu sobre o molde; depois faça suas perguntas.`;
      const nextMessages = [
        ...messages,
        { role: "user", content: userMsg },
      ];
      setMessages(nextMessages);
      await sendToAssistant(nextMessages, mergedContext);
    } catch (err) {
      setError(err.message || "Falha no upload.");
    } finally {
      setUploading(false);
    }
  };

  const handleSend = async () => {
    const text = input.trim();
    if (!text || loading) return;
    setInput("");
    setPendingDraft(null);
    const nextMessages = [...messages, { role: "user", content: text }];
    setMessages(nextMessages);
    await sendToAssistant(nextMessages);
  };

  const handleApprove = () => {
    if (!pendingDraft) return;
    onApplyDraft(pendingDraft);
    setPendingDraft(null);
    if (!onPage) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "Rascunho aplicado ao formulário abaixo. Revise os campos, anexe URLs de imagem/PDF se faltarem, e clique em Salvar Molde quando estiver pronto.",
        },
      ]);
    } else {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "Rascunho aplicado — o formulário de novo molde foi aberto para revisão e salvamento.",
        },
      ]);
    }
  };

  const handleRequestAdjust = () => {
    setInput("Quero ajustar o resumo: ");
    setPendingDraft(null);
  };

  const draftPreview = pendingDraft
    ? [
        pendingDraft.title && `Título: ${pendingDraft.title}`,
        pendingDraft.category && `Categoria: ${pendingDraft.category}`,
        pendingDraft.sizes && `Grade: ${pendingDraft.sizes}`,
        pendingDraft.price && `Preço: R$ ${pendingDraft.price}`,
        pendingDraft.difficulty && `Dificuldade: ${pendingDraft.difficulty}`,
      ]
        .filter(Boolean)
        .join("\n")
    : "";

  return (
    <S.MoldeAssistantBox $onPage={onPage}>
      <div className="assistantHead">
        <h3>Assistente IA (Flow Haiku)</h3>
        <span className="hint">Resumo → aprovar → formulário</span>
      </div>
      <div className="assistantBody">
        <div className="uploadRow">
          <input
            type="file"
            multiple
            accept=".pdf,.txt,.md,.png,.jpg,.jpeg,.webp,.zip"
            onChange={handleUpload}
            disabled={uploading || loading}
          />
          {uploadedNames.length > 0 && (
            <div className="fileTags">
              {uploadedNames.map((n) => (
                <span key={n}>{n}</span>
              ))}
            </div>
          )}
          {(uploading || loading) && (
            <span className="hint">
              {uploading ? "Lendo arquivos…" : "Pensando…"}
            </span>
          )}
        </div>

        <div className="chatScroll">
          {messages.map((m, i) => (
            <div key={i} className={`bubble ${m.role}`}>
              {m.content}
            </div>
          ))}
          <div ref={chatEndRef} />
        </div>

        {pendingDraft && (
          <div className="draftCard">
            <h4>Resumo para aprovação</h4>
            <pre style={{ margin: 0, whiteSpace: "pre-wrap" }}>
              {draftPreview || JSON.stringify(pendingDraft, null, 2)}
            </pre>
            <div className="draftActions">
              <button
                type="button"
                className="btnGhostSm primary"
                onClick={handleApprove}
              >
                Aprovar e preencher formulário
              </button>
              <button
                type="button"
                className="btnGhostSm"
                onClick={handleRequestAdjust}
              >
                Pedir ajustes no chat
              </button>
            </div>
          </div>
        )}

        {error && <div className="assistantError">{error}</div>}

        <div className="chatInputRow">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Responda às perguntas ou peça alterações no resumo…"
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            disabled={loading}
          />
          <button
            type="button"
            className="send"
            onClick={handleSend}
            disabled={loading || !input.trim()}
          >
            Enviar
          </button>
        </div>
      </div>
    </S.MoldeAssistantBox>
  );
}