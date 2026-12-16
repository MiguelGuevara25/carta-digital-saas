import { Suspense } from "react";
import { getActiveSlugs } from "@/lib/data/menu";
import { DEFAULT_LOCALE, MESSAGES } from "@/lib/i18n";
import { MenuView } from "@/components/menu/MenuView";

// Cartas que se pre-generan al hacer build
export async function generateStaticParams() {
  const slugs = await getActiveSlugs();
  return slugs.map((slug) => ({ slug }));
}

// Carta en el idioma principal (español). Es la URL del QR: /demo
// La página NO es async: solo arma la estructura y delega la carga.
export default function MenuPage(props: PageProps<"/[slug]">) {
  return (
    <Suspense fallback={<p className="p-6">{MESSAGES[DEFAULT_LOCALE].loading}</p>}>
      <MenuContent params={props.params} />
    </Suspense>
  );
}

async function MenuContent({ params }: Pick<PageProps<"/[slug]">, "params">) {
  const { slug } = await params;
  return <MenuView slug={slug} locale={DEFAULT_LOCALE} />;
}
