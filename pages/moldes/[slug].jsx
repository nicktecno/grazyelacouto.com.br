import MoldeDetalhe from "../../PagesComponents/Moldes/MoldeDetalhe";
import { getMoldes } from "../../lib/moldesStorage";
import { sanitizeMoldeForPublic } from "../../lib/moldeUtils";
import { getSiteOrigin } from "../../lib/siteUrl";

export default function MoldeSlugPage({ molde }) {
  if (!molde) return null;
  return <MoldeDetalhe molde={molde} />;
}

export async function getStaticPaths() {
  let paths = [];
  try {
    const moldes = await getMoldes();
    paths = moldes.map((m) => ({ params: { slug: m.id } }));
  } catch {
    paths = [];
  }

  return {
    paths,
    fallback: "blocking",
  };
}

export async function getStaticProps({ params }) {
  const slug = String(params?.slug || "");
  const moldes = await getMoldes();
  const found = moldes.find((m) => m.id === slug);

  if (!found) {
    return { notFound: true, revalidate: 86400 };
  }

  const safeMolde = sanitizeMoldeForPublic(found);
  const origin = getSiteOrigin();
  const title = `${safeMolde.title} — Molde Digital em PDF · Grazyela Couto`;
  const metaDescription =
    safeMolde.description ||
    `Compre o molde digital ${safeMolde.title} em PDF da Grazyela Couto com download imediato na Área da Aluna.`;

  const jsonLd = [
    {
      "@type": "Product",
      name: safeMolde.title,
      description: metaDescription,
      image: safeMolde.image?.startsWith("http")
        ? safeMolde.image
        : `${origin}${safeMolde.image}`,
      url: `${origin}/moldes/${safeMolde.id}`,
      brand: {
        "@type": "Brand",
        name: "Grazyela Couto",
      },
    },
  ];

  return {
    props: {
      molde: safeMolde,
      seo: {
        title,
        metaDescription,
        canonicalPath: `/moldes/${safeMolde.id}`,
        ogImagePath: safeMolde.image || "/images/bio/molde_camisa_classica.webp",
        jsonLd,
      },
    },
    revalidate: 86400,
  };
}
