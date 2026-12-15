import { Suspense } from "react";
import { getOwnerRestaurantDetails } from "@/lib/data/panel";
import { RestaurantInfoForm } from "./RestaurantInfoForm";
import { HoursEditor } from "./HoursEditor";
import { toEditableWeek } from "@/lib/hours";
import { ThemeEditor } from "./ThemeEditor";
import { parseTheme } from "@/lib/theme";

export const metadata = { title: "Mi restaurante | Panel" };

export default function RestaurantPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Mi restaurante</h1>
        <p className="text-sm text-zinc-600">
          Lo que tus clientes ven en la portada y en los botones de contacto de tu carta.
        </p>
      </div>

      <Suspense fallback={<p className="text-zinc-500">Cargando…</p>}>
        <RestaurantDetails />
      </Suspense>
    </div>
  );
}

async function RestaurantDetails() {
  const details = await getOwnerRestaurantDetails();

  return (
    <div className="flex flex-col gap-6">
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
    />

      <HoursEditor initialWeek={toEditableWeek(details.hours)} />

      <ThemeEditor initialTheme={parseTheme(details.theme)} restaurantName={details.name} />
    </div>
  );
}
