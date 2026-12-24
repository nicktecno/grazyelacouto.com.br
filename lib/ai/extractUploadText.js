export async function extractTextFromUpload(filename, buffer) {
  const name = String(filename || "arquivo").trim();
  const lower = name.toLowerCase();

  if (lower.endsWith(".txt") || lower.endsWith(".md")) {
    return buffer.toString("utf8").slice(0, 120_000);
  }

  if (lower.endsWith(".pdf")) {
    const pdfParse = (await import("pdf-parse")).default;
    const parsed = await pdfParse(buffer);
    const text = (parsed?.text || "").trim();
    return text.slice(0, 120_000) || "[PDF sem texto extraível — descreva o conteúdo no chat.]";
  }

  if (/\.(png|jpe?g|webp|gif|avif|svg)$/.test(lower)) {
    return `[Imagem anexada: ${name}. Descreva o que aparece na foto ou confirme se é capa, desenho técnico ou foto do produto acabado.]`;
  }

  if (lower.endsWith(".zip")) {
    return `[Arquivo ZIP: ${name}. Liste no chat o que contém (PDFs, tamanhos, etc.) se não houver texto extraído.]`;
  }

  return `[Arquivo: ${name} — tipo não suportado para leitura automática. Cole trechos relevantes no chat.]`;
}

export async function extractManyUploads(files) {
  const parts = [];
  const names = [];
  for (const f of files || []) {
    if (!f?.buffer || !f?.filename) continue;
    const text = await extractTextFromUpload(f.filename, f.buffer);
    names.push(f.filename);
    parts.push(`--- ${f.filename} ---\n${text}`);
  }
  return {
    fileNames: names,
    combinedText: parts.join("\n\n").slice(0, 200_000),
  };
}