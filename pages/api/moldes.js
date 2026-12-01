import { getMoldes } from "../../lib/moldesStorage";
import { sanitizeMoldeForPublic } from "../../lib/moldeUtils";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", ["GET"]);
    return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
  }

  res.setHeader(
    "Cache-Control",
    "public, s-maxage=60, stale-while-revalidate=300"
  );

  try {
    const moldes = await getMoldes();
    return res.status(200).json({
      moldes: moldes.map(sanitizeMoldeForPublic),
    });
  } catch (error) {
    console.error("Erro na rota /api/moldes:", error);
    return res.status(500).json({ error: "Erro ao obter moldes" });
  }
}
