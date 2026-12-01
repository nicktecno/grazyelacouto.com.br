import MinhaConta from "../PagesComponents/MinhaConta/MinhaConta";

export default function MinhaContaPage() {
  return <MinhaConta />;
}

export async function getStaticProps() {
  return {
    props: {
      seo: {
        title: "Minha Conta — Biblioteca de Moldes · Grazyela Couto",
        metaDescription:
          "Acesse sua conta para baixar seus moldes digitais em PDF adquiridos no Ateliê Grazyela Couto.",
      },
    },
  };
}
