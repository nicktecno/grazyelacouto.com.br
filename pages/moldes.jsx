import MoldesPage from "../PagesComponents/Moldes/Moldes";
import { getSiteOrigin } from "../lib/siteUrl";
import { getMoldes } from "../lib/moldesStorage";
import { sanitizeMoldeForPublic } from "../lib/moldeUtils";

export default function MoldesRoute({ moldes, ...props }) {
  return <MoldesPage initialMoldes={moldes} />;
}

export async function getStaticProps() {
  const origin = getSiteOrigin();
  const title = "Loja de Moldes Digitais em PDF — Grazyela Couto";
  const baseKeywords = process.env.NEXT_PUBLIC_REACT_APP_GENERAL_KEYWORDS || "";
  const metaKeywords = [
    baseKeywords,
    "moldes digitais",
    "loja de moldes",
    "moldes de costura em PDF",
    "molde blazer russo",
    "molde camisa clássica",
    "molde saia enviesada",
    "molde blusa simples",
    "moldes para imprimir",
    "moldes femininos 38 ao 54",
    "Grazyela Couto moldes",
    "corte e costura moldes prontos",
  ]
    .filter(Boolean)
    .join(", ");

  let moldes = [];
  try {
    moldes = await getMoldes();
  } catch (err) {
    console.error("Erro ao carregar moldes no getStaticProps:", err);
  }

  const metaDescription =
    "Compre moldes digitais prontos em PDF da Grazyela Couto. Modelagens completas com margens inclusas, prontas para imprimir em folha A4 com gabarito.";

  const safeMoldes = moldes.map(sanitizeMoldeForPublic);

  const productItems = safeMoldes.map((m, index) => ({
    "@type": "Product",
    position: index + 1,
    name: m.title,
    description: m.description || m.title,
    url: `${origin}/moldes/${m.id}`,
    image: m.image?.startsWith("http") ? m.image : `${origin}${m.image}`,
  }));

  const jsonLd = [
    {
      "@type": "WebPage",
      "@id": `${origin}/moldes`,
      url: `${origin}/moldes`,
      name: title,
      description: metaDescription,
      inLanguage: "pt-BR",
      isPartOf: { "@id": `${origin}/#website` },
    },
    {
      "@type": "ItemList",
      name: "Moldes Digitais em PDF — Grazyela Couto",
      itemListElement: productItems,
    },
  ];

  return {
    props: {
      moldes: safeMoldes,
      seo: {
        title,
        metaDescription,
        metaKeywords,
        canonicalPath: "/moldes",
        ogImagePath: "/images/bio/molde_camisa_classica.webp",
        jsonLd,
      },
    },
    revalidate: 86400,
  };
}
