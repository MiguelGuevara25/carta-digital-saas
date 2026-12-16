import { Suspense } from "react";
import QRCode from "qrcode";
import { requireRestaurant } from "@/lib/data/panel";
import { parseTheme } from "@/lib/theme";
import { contrastRatio } from "@/lib/contrast";
import { menuUrl } from "@/lib/site";
import { PrintButton } from "./PrintButton";

export const metadata = { title: "Código QR | Panel" };

export default function QrPage() {
  return (
    <div className="flex flex-col gap-6">
      <div className="print:hidden">
        <h1 className="text-2xl font-semibold tracking-tight">Código QR</h1>
        <p className="text-sm text-zinc-600">
          Imprímelo y ponlo en tus mesas, en la entrada o en tus redes. Siempre
          lleva a tu carta actualizada.
        </p>
      </div>

      <Suspense fallback={<p className="text-zinc-500">Generando tu QR…</p>}>
        <QrContent />
      </Suspense>
    </div>
  );
}

async function QrContent() {
  const { supabase, restaurant } = await requireRestaurant();

  const { data } = await supabase
    .from("restaurants")
    .select("theme")
    .eq("id", restaurant.id)
    .single();
  const theme = parseTheme(data?.theme ?? null);

  // El QR lleva ?ref=qr: más adelante sirve para contar cuántas visitas llegan escaneando
  const url = `${menuUrl(restaurant.slug)}?ref=qr`;

  // Color del QR: el principal del restaurante, si es lo bastante oscuro para escanearse bien; si no, negro
  const dark =
    contrastRatio(theme.primary, "#FFFFFF") >= 7 ? theme.primary : "#000000";
  const options = {
    margin: 1,
    errorCorrectionLevel: "M" as const,
    color: { dark, light: "#FFFFFF" },
  };

  // Se genera en el SERVIDOR: el navegador recibe el QR listo, sin librerías extra
  const svg = await QRCode.toString(url, { ...options, type: "svg" });
  const png = await QRCode.toDataURL(url, { ...options, width: 1024 });
  const svgHref = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

  // Solo un dominio público con https funciona en el celular de cualquier comensal
  const isLocal = !url.startsWith("https://") || url.includes("localhost") || url.includes("192.168.");

  return (
    <div className="flex flex-col gap-6">
      {isLocal && (
        <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800 print:hidden">
          ⚠️ Este QR apunta a <strong>{url}</strong>, que solo funciona en tu
          computadora. Cuando publiques la carta, configura{" "}
          <code>NEXT_PUBLIC_SITE_URL</code> con tu dominio real antes de
          imprimirlo.
        </p>
      )}

      {/* Tarjeta para imprimir y poner en las mesas */}
      <div
        className="mx-auto flex w-full max-w-xs flex-col items-center gap-4 rounded-3xl border-2 bg-white p-8 text-center print:max-w-none print:border-4"
        style={{ borderColor: theme.primary }}
      >
        <p className="text-xl font-bold" style={{ color: theme.primary }}>
          {restaurant.name}
        </p>
        {/* El SVG lo genera la librería qrcode en el servidor, no viene de un usuario: es seguro insertarlo */}
        <div className="w-full" dangerouslySetInnerHTML={{ __html: svg }} />
        <div>
          <p className="font-semibold">Escanea para ver nuestra carta</p>
          <p className="text-sm text-zinc-500">
            Apunta la cámara de tu celular al código
          </p>
        </div>
      </div>

      <div className="flex flex-wrap justify-center gap-2 print:hidden">
        <PrintButton />
        <a
          href={png}
          download={`qr-${restaurant.slug}.png`}
          className="rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium"
        >
          Descargar PNG
        </a>
        <a
          href={svgHref}
          download={`qr-${restaurant.slug}.svg`}
          className="rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium"
        >
          Descargar SVG (para imprenta)
        </a>
      </div>

      <p className="text-center text-sm text-zinc-500 print:hidden">
        Lleva a: <span className="font-mono">{url}</span>
      </p>
    </div>
  );
}
