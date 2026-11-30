import fs from "fs";
import path from "path";

const REDIS_CATALOG_KEY =
  process.env.REDIS_MOLDES_KEY || "grazyela_moldes_catalog";

const DATA_FILE_PATH = path.join(process.cwd(), "data", "moldes.json");

export const DEFAULT_MOLDES = [
  {
    id: "blazer-russo",
    title: "Blazer de Alfaiataria Russo",
    category: "Blazers",
    categoryKey: "blazers",
    sizes: "Tamanhos 38 ao 54",
    image: "/images/bio/molde_blazer_russo.webp",
    alt: "Molde Digital Blazer Russo de Alfaiataria — Grazyela Couto",
    description:
      "Peça de alfaiataria que une elegância, sofisticação e acabamento profissional. Modelagem estruturada com transpasse clássico, excelente caimento e atenção minuciosa aos detalhes.",
    features: [
      "Grade completa do tamanho 38 ao 54",
      "Manga com fenda funcional, vista da fenda e transpasse",
      "Construção completa estruturada com forro",
      "Arquivo PDF pronto para imprimir em folha A4 com gabarito",
    ],
    buyUrl:
      "https://hotmart.com/pt-br/marketplace/produtos/molde-blazer-russo/K108013877Y",
    hasVariations: false,
    variations: [],
  },
  {
    id: "camisa-classica",
    title: "Camisa Clássica Feminina",
    category: "Camisas",
    categoryKey: "camisas",
    sizes: "Tamanhos 38 ao 54",
    image: "/images/bio/molde_camisa_classica.webp",
    alt: "Molde Digital Camisa Clássica Feminina — Grazyela Couto",
    description:
      "A camisa curinga do guarda-roupa sofisticado. Modelagem refinada com colarinho estruturado, vista frontal de botões, carcela de manga e pala anatômica.",
    features: [
      "Grade completa do tamanho 38 ao 54",
      "Margem de costura já inclusa no molde",
      "Arquivo PDF para imprimir em A4 ou Plotter",
      "Quadrado de teste (5x5 cm) para conferência de escala",
    ],
    buyUrl:
      "https://hotmart.com/pt-br/marketplace/produtos/molde-digital-camisa-classica-feminina/R106672757A",
    hasVariations: false,
    variations: [],
  },
  {
    id: "saia-enviesada",
    title: "Saia Enviesada (Slip Skirt)",
    category: "Saias",
    categoryKey: "saias",
    sizes: "Tamanhos 38 ao 54",
    image: "/images/bio/molde_saia_enviesada.webp",
    alt: "Molde Digital Saia Enviesada — Grazyela Couto",
    description:
      "O corte a 45° no fio enviesado cria caimento fluido e elegante que abraça as curvas com movimento. Perfeita para cetim, seda, viscose ou linho.",
    features: [
      "Grade completa do tamanho 38 ao 54",
      "Sentido do fio enviesado claramente demarcado",
      "Opções para cós limpo, revel ou elástico embutido",
      "PDF otimizado para montagem simples em casa",
    ],
    buyUrl:
      "https://hotmart.com/pt-br/marketplace/produtos/molde-digital-saia-enviesada-tamanho-38-a-54/Y107019938P",
    hasVariations: false,
    variations: [],
  },
  {
    id: "blusa-simples",
    title: "Blusa Simples (Regata Clássica)",
    category: "Blusas",
    categoryKey: "blusas",
    sizes: "Grade Multitamanhos",
    image: "/images/bio/molde_blusa_simples.webp",
    alt: "Molde Digital Blusa Simples — Grazyela Couto",
    description:
      "A base indispensável para o dia a dia! Decote redondo e pence de busto anatômica que elimina qualquer sobra nas cavas, garantindo vestibilidade perfeita.",
    features: [
      "Pence de busto projetada para caimento sem folgas",
      "Linhas nítidas com indicação de dobras e margens",
      "Ideal para iniciantes e confecções rápidas",
      "Acesso imediato no e-mail logo após a confirmação",
    ],
    buyUrl:
      "https://hotmart.com/pt-br/marketplace/produtos/blusa-simples/V108121681W",
    hasVariations: false,
    variations: [],
  },
];

function getRedisConfig() {
  const rawUrl =
    process.env.UPSTASH_REDIS_REST_URL ||
    process.env.KV_REST_API_URL ||
    process.env.REDIS_REST_API_URL ||
    process.env.REDIS_URL ||
    process.env.KV_URL;

  let rawToken =
    process.env.UPSTASH_REDIS_REST_TOKEN ||
    process.env.KV_REST_API_TOKEN ||
    process.env.REDIS_REST_API_TOKEN;

  if (!rawUrl) return null;

  let cleanUrl = rawUrl.trim();
  if (cleanUrl.includes("redis-cli") || cleanUrl.includes("redis://")) {
    const matchHost =
      cleanUrl.match(/@([^:\s\/]+)/) ||
      cleanUrl.match(/([a-z0-9-]+\.upstash\.io)/i);
    if (matchHost) {
      cleanUrl = "https://" + (matchHost[1] || matchHost[0]);
    }
    const matchToken = rawUrl.match(/redis:\/\/default:([^@\s]+)@/);
    if (matchToken && matchToken[1] && (!rawToken || rawToken.length < 5)) {
      rawToken = matchToken[1];
    }
  }

  cleanUrl = cleanUrl.replace(/\/+$/, "");
  if (!cleanUrl.startsWith("http://") && !cleanUrl.startsWith("https://")) {
    cleanUrl = "https://" + cleanUrl;
  }

  if (!rawToken) return null;

  return { url: cleanUrl, token: rawToken };
}

/**
 * Lê lista de moldes do Redis (se configurado) ou do arquivo local JSON
 */
export async function getMoldes() {
  const redis = getRedisConfig();

  if (redis) {
    try {
      const response = await fetch(`${redis.url}/get/${REDIS_CATALOG_KEY}`, {
        headers: {
          Authorization: `Bearer ${redis.token}`,
        },
        cache: "no-store",
      });

      if (response.ok) {
        const data = await response.json();
        if (data && data.result) {
          const parsed =
            typeof data.result === "string"
              ? JSON.parse(data.result)
              : data.result;
          if (Array.isArray(parsed) && parsed.length > 0) {
            return parsed;
          }
        }
      }
    } catch (err) {
      console.warn("Aviso ao ler moldes do Redis:", err.message);
    }
  }

  // Fallback: ler do arquivo local JSON
  try {
    if (fs.existsSync(DATA_FILE_PATH)) {
      const content = fs.readFileSync(DATA_FILE_PATH, "utf8");
      const list = JSON.parse(content);
      if (Array.isArray(list) && list.length > 0) {
        return list;
      }
    }
  } catch (err) {
    console.warn("Aviso ao ler moldes do arquivo local:", err.message);
  }

  return DEFAULT_MOLDES;
}

/**
 * Salva lista de moldes no Redis e/ou no arquivo local
 */
export async function saveMoldes(moldesList) {
  if (!Array.isArray(moldesList)) {
    throw new Error("moldesList deve ser um array");
  }

  // 1. Salvar no arquivo local se possível
  try {
    const dir = path.dirname(DATA_FILE_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(DATA_FILE_PATH, JSON.stringify(moldesList, null, 2), "utf8");
  } catch (err) {
    console.warn("Aviso ao salvar moldes no disco local:", err.message);
  }

  // 2. Salvar no Redis se configurado
  const redis = getRedisConfig();
  if (redis) {
    try {
      const payload = JSON.stringify(moldesList);
      const response = await fetch(`${redis.url}/set/${REDIS_CATALOG_KEY}`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${redis.token}`,
          "Content-Type": "text/plain",
        },
        body: payload,
      });

      if (!response.ok) {
        const text = await response.text();
        console.error("Falha ao salvar no Redis:", text);
      }
    } catch (err) {
      console.error("Erro ao salvar moldes no Redis:", err.message);
    }
  }

  return moldesList;
}

export function slugify(text) {
  return String(text || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
