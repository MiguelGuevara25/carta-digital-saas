import { Suspense } from "react";
import {
  extraLocales,
  getOwnerRestaurantDetails,
  requireRestaurant,
} from "@/lib/data/panel";
import { RestaurantInfoForm } from "./RestaurantInfoForm";
import { ImageUploader } from "@/components/panel/ImageUploader";
import { removeBrandImage, uploadBrandImage } from "./actions";
import { HoursEditor } from "./HoursEditor";
import { toEditableWeek } from "@/lib/hours";
import { ThemeEditor } from "./ThemeEditor";
import { parseTheme } from "@/lib/theme";
import { parseTranslations } from "@/lib/i18n";
import { LanguagesForm } from "./LanguagesForm";

export const metadata = { title: "Mi restaurante | Panel" };

export default function RestaurantPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Mi restaurante</h1>
        <p className="text-sm text-zinc-600">
          Lo que tus clientes ven en la portada y en los botones de contacto de
          tu carta.
        </p>
      </div>

      <Suspense fallback={<p className="text-zinc-500">Cargando…</p>}>
        <RestaurantDetails />
      </Suspense>
    </div>
  );
}

async function RestaurantDetails() {
  const [details, { restaurant }] = await Promise.all([
    getOwnerRestaurantDetails(),
    requireRestaurant(),
  ]);
  const locales = extraLocales(details);

  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col gap-6 rounded-2xl bg-white p-6 border border-zinc-200/80 shadow-xs">
        <div>
          <h2 className="font-semibold">Logo y portada</h2>
          <p className="text-sm text-zinc-600">
            El logo aparece en un círculo; la portada, de fondo en la parte de
            arriba de tu carta.
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <p className="text-sm font-medium">Logo</p>
          <ImageUploader
            imageUrl={details.logo_url}
            alt={`Logo de ${details.name}`}
            shape="round"
            maxSize={400}
            onUpload={uploadBrandImage.bind(null, "logo")}
            onRemove={removeBrandImage.bind(null, "logo")}
          />
        </div>

        <div className="flex flex-col gap-2">
          <p className="text-sm font-medium">Portada</p>
          <ImageUploader
            imageUrl={details.cover_url}
            alt={`Portada de ${details.name}`}
            shape="wide"
            maxSize={1600}
            onUpload={uploadBrandImage.bind(null, "cover")}
            onRemove={removeBrandImage.bind(null, "cover")}
          />
        </div>
      </section>

      <RestaurantInfoForm
        defaultValues={{
          name: details.name,
          tagline: details.tagline,
          whatsapp: details.whatsapp,
          phone: details.phone,
          address: details.address,
          maps_url: details.maps_url,
          instagram: details.instagram,
          facebook: details.facebook,
          tiktok: details.tiktok,
        }}
        locales={locales}
        translations={parseTranslations(details.translations)}
      />

      <LanguagesForm enabled={locales} slug={restaurant.slug} />

      <HoursEditor initialWeek={toEditableWeek(details.hours)} />

      <ThemeEditor
        initialTheme={parseTheme(details.theme)}
        restaurantName={details.name}
      />
    </div>
  );
}
