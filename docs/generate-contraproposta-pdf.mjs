/**
 * Gera o PDF a partir do HTML (layout contínuo, sem folgas do conversor Markdown).
 * Uso: node generate-contraproposta-pdf.mjs
 */
import { execFileSync } from "child_process";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const htmlPath = path.join(__dirname, "Contraproposta_Parceria_Resultados_Thamires.print.html");
const outPath = path.join(__dirname, "Contraproposta_Parceria_Resultados_Thamires.pdf");

const chromeCandidates = [
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Chromium.app/Contents/MacOS/Chromium",
  "google-chrome",
  "chromium",
];

const chrome = chromeCandidates.find((c) => c.startsWith("/") && fs.existsSync(c)) ?? chromeCandidates[2];

if (!fs.existsSync(htmlPath)) {
  console.error("HTML não encontrado:", htmlPath);
  process.exit(1);
}

const url = `file://${htmlPath}`;

execFileSync(
  chrome,
  [
    "--headless",
    "--disable-gpu",
    "--no-pdf-header-footer",
    `--print-to-pdf=${outPath}`,
    url,
  ],
  { stdio: "inherit" },
);

console.log("PDF gerado:", outPath);