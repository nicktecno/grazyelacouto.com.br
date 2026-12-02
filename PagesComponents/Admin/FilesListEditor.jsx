import React, { useState } from "react";
import { FILE_TYPE_LABELS } from "../../lib/moldeUtils";

const FILE_TYPE_OPTIONS = [
  { value: "a4", label: "Molde PDF (A4)" },
  { value: "plotter", label: "Molde Plotter (PDF)" },
  { value: "instructions", label: "Apostila / Instruções (PDF)" },
  { value: "zip", label: "Pacote Completo (ZIP)" },
  { value: "other", label: "Outro Arquivo" },
];

export default function FilesListEditor({
  files = [],
  onChange,
  onToast,
  compact = false,
}) {
  const [uploadingIdx, setUploadingIdx] = useState(null);

  const safeFiles =
    Array.isArray(files) && files.length > 0
      ? files
      : [{ id: "file-1", type: "a4", label: "Molde PDF (A4)", url: "", key: "", filename: "" }];

  const updateRow = (idx, patch) => {
    const next = safeFiles.map((row, i) =>
      i === idx ? { ...row, ...patch } : row
    );
    onChange(next);
  };

  const handleAddRow = () => {
    const usedTypes = new Set(safeFiles.map((f) => f.type));
    const nextType =
      !usedTypes.has("plotter")
        ? "plotter"
        : !usedTypes.has("instructions")
        ? "instructions"
        : !usedTypes.has("zip")
        ? "zip"
        : "other";
    onChange([
      ...safeFiles,
      {
        id: `file-${Date.now()}-${safeFiles.length + 1}`,
        type: nextType,
        label: FILE_TYPE_LABELS[nextType] || "Arquivo Digital",
        url: "",
        key: "",
        filename: "",
      },
    ]);
  };

  const handleRemoveRow = (idx) => {
    if (safeFiles.length <= 1) {
      onChange([
        { id: "file-1", type: "a4", label: "Molde PDF (A4)", url: "", key: "", filename: "" },
      ]);
      return;
    }
    onChange(safeFiles.filter((_, i) => i !== idx));
  };

  const handleUpload = async (idx, e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!file) return;

    setUploadingIdx(idx);
    try {
      const authorization = await fetch("/api/admin/digital-upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filename: file.name }),
      });
      const upload = await authorization.json();
      if (!authorization.ok) {
        throw new Error(upload.error || "Erro ao autorizar o upload.");
      }

      let saved;
      if (upload.directUpload) {
        const result = await fetch(upload.uploadUrl, {
          method: "PUT",
          headers: { "Content-Type": upload.contentType },
          body: file,
        });
        if (!result.ok) {
          throw new Error("Falha ao enviar arquivo para o R2.");
        }
        saved = { url: "", key: upload.key, storage: upload.storage };
      } else {
        const dataUrl = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = () => reject(new Error("Não foi possível ler o arquivo selecionado."));
          reader.readAsDataURL(file);
        });
        const res = await fetch("/api/admin/upload", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            data: dataUrl,
            filename: file.name,
            scope: "digital",
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.url) {
          throw new Error(data.error || "Erro ao enviar arquivo.");
        }
        saved = data;
      }

      updateRow(idx, {
        url: saved.url || "",
        key: saved.key || "",
        storage: saved.storage || "",
        filename: file.name,
      });
      onToast?.(`Arquivo "${file.name}" enviado com sucesso!`);
    } catch (err) {
      onToast?.(
        err.message === "Failed to fetch"
          ? "Falha ao enviar arquivo. Verifique a conexão e o CORS do R2."
          : err.message || "Falha ao enviar arquivo.",
        "error"
      );
    } finally {
      setUploadingIdx(null);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.55rem" }}>
      {safeFiles.map((row, idx) => {
        const isUploading = uploadingIdx === idx;
        const hasUploaded = Boolean(row.url || row.key);

        return (
          <div
            key={row.id || idx}
            style={{
              background: compact ? "#faf8f5" : "#ffffff",
              border: "1px solid #e4d9c9",
              borderRadius: "7px",
              padding: "0.65rem 0.75rem",
              display: "flex",
              flexDirection: "column",
              gap: "0.5rem",
            }}
          >
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr auto",
                gap: "0.45rem",
                alignItems: "center",
              }}
            >
              <select
                value={row.type || "a4"}
                onChange={(e) => {
                  const nextType = e.target.value;
                  updateRow(idx, {
                    type: nextType,
                    label: FILE_TYPE_LABELS[nextType] || row.label,
                  });
                }}
                style={{ padding: "0.5rem 0.65rem", fontSize: "0.82rem" }}
              >
                {FILE_TYPE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>

              <input
                type="text"
                placeholder="Rótulo do botão (ex: Molde PDF A4)"
                value={row.label || ""}
                onChange={(e) => updateRow(idx, { label: e.target.value })}
                style={{ padding: "0.5rem 0.65rem", fontSize: "0.82rem" }}
              />

              <button
                type="button"
                onClick={() => handleRemoveRow(idx)}
                title="Remover arquivo"
                style={{
                  background: "transparent",
                  border: "1px solid #e7d4cf",
                  color: "#9e3d36",
                  borderRadius: "5px",
                  width: "30px",
                  height: "30px",
                  cursor: "pointer",
                  fontWeight: 700,
                }}
              >
                ✕
              </button>
            </div>

            <div style={{ display: "flex", gap: "0.45rem", alignItems: "center" }}>
              <input
                type="text"
                placeholder="Suba um PDF ou ZIP ao lado (ou cole a URL)..."
                value={row.url || ""}
                onChange={(e) => updateRow(idx, { url: e.target.value, key: "", storage: "", filename: "" })}
                style={{
                  padding: "0.55rem 0.7rem",
                  fontSize: "0.82rem",
                  flex: 1,
                  minWidth: 0,
                }}
              />
              <label
                style={{
                  padding: "0.55rem 0.85rem",
                  background: hasUploaded ? "#f0fdf4" : "#ffffff",
                  border: hasUploaded
                    ? "1px solid #86efac"
                    : "1px solid #c4a46a",
                  color: hasUploaded ? "#166534" : "#7a5d2e",
                  borderRadius: "6px",
                  fontWeight: 700,
                  fontSize: "0.8rem",
                  cursor: isUploading ? "not-allowed" : "pointer",
                  whiteSpace: "nowrap",
                  flexShrink: 0,
                  margin: 0,
                }}
              >
                {isUploading
                  ? "Enviando..."
                  : hasUploaded
                  ? "✅ Trocar PDF/ZIP"
                  : "📁 Subir PDF/ZIP"}
                <input
                  type="file"
                  accept=".pdf,.zip,application/pdf,application/zip,application/x-zip-compressed"
                  disabled={isUploading}
                  style={{ display: "none" }}
                  onChange={(e) => handleUpload(idx, e)}
                />
              </label>
            </div>

            {hasUploaded && (
              <div style={{ fontSize: "0.75rem", color: "#166534" }}>
                ✓ Arquivo salvo{row.filename ? `: ${row.filename}` : ""}{" "}
                {(row.key || row.url) && (
                  <a
                    href={
                      row.key
                        ? `/api/admin/digital-upload?key=${encodeURIComponent(row.key)}&storage=${encodeURIComponent(row.storage || "")}`
                        : row.url
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      color: "#8f1a20",
                      fontWeight: 600,
                      textDecoration: "underline",
                      marginLeft: "0.35rem",
                    }}
                  >
                    Abrir
                  </a>
                )}
              </div>
            )}
          </div>
        );
      })}

      <button
        type="button"
        onClick={handleAddRow}
        style={{
          alignSelf: "flex-start",
          background: "transparent",
          border: "none",
          color: "#7a5d2e",
          fontSize: "0.8rem",
          fontWeight: 700,
          cursor: "pointer",
          padding: "0.2rem 0",
        }}
      >
        + Adicionar outro arquivo (Plotter, Apostila ou ZIP)
      </button>
    </div>
  );
}
