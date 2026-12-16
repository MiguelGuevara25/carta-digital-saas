import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { DEFAULT_LOCALE, EXTRA_LOCALES, isLocale, MESSAGES, menuPath } from "@/lib/i18n";
import { MenuView } from "@/components/menu/MenuView";

// Carta en otro idioma: /demo/en
// Se pre-genera cada idioma extra por cada carta (los slugs vienen de /[slug]/page.tsx).
export async function generateStaticParams() {
  return EXTRA_LOCALES.map((lang) => ({ lang }));
}

export default function TranslatedMenuPage(props: PageProps<"/[slug]/[lang]">) {
  return (
    <Suspense fallback={<p className="p-6">{MESSAGES.en.loading}</p>}>
      <MenuContent params={props.params} />
    </Suspense>
  );
}

async function MenuContent({ params }: Pick<PageProps<"/[slug]/[lang]">, "params">) {
  const { slug, lang } = await params;

  if (!isLocale(lang)) notFound();
  // /demo/es → /demo (el español vive en la URL corta del QR)
  if (lang === DEFAULT_LOCALE) redirect(menuPath(slug, lang));

  return <MenuView slug={slug} locale={lang} />;
}
