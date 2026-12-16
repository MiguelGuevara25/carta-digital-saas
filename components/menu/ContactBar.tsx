import type { ReactNode } from "react";
import type { Menu } from "@/lib/data/menu";
import { directionsUrl, phoneUrl, whatsappUrl } from "@/lib/links";
import { MESSAGES, type Locale } from "@/lib/i18n";

type Props = { restaurant: Menu["restaurant"]; locale: Locale };
type Action = {
  label: string;
  href: string;
  icon: ReactNode;
  primary?: boolean;
};

const iconProps = {
  "aria-hidden": true,
  width: 20,
  height: 20,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

// Botones de contacto: solo aparecen los que el restaurante tiene configurados.
export function ContactBar({ restaurant, locale }: Props) {
  const t = MESSAGES[locale];
  const directions = directionsUrl(restaurant.maps_url, restaurant.address);

  const actions: Action[] = [];
  if (restaurant.whatsapp) {
    actions.push({
      label: t.whatsapp,
      href: whatsappUrl(
        restaurant.whatsapp,
        t.whatsappMessage(restaurant.name),
      ),
      primary: true,
      icon: (
        <svg {...iconProps}>
          <path d="M4 20l1.3-3.9A8 8 0 1 1 8 19.1L4 20z" />
        </svg>
      ),
    });
  }
  if (directions) {
    actions.push({
      label: t.directions,
      href: directions,
      icon: (
        <svg {...iconProps}>
          <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" />
          <circle cx="12" cy="9.5" r="2.5" />
        </svg>
      ),
    });
  }
  if (restaurant.phone) {
    actions.push({
      label: t.call,
      href: phoneUrl(restaurant.phone),
      icon: (
        <svg {...iconProps}>
          <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" />
        </svg>
      ),
    });
  }

  if (actions.length === 0) return null;

  return (
    <nav
      aria-label={t.contactLabel}
      className="grid gap-2 px-5 pb-1 pt-4"
      style={{
        gridTemplateColumns: `repeat(${actions.length}, minmax(0, 1fr))`,
      }}
    >
      {actions.map((action) => (
        <a
          key={action.label}
          href={action.href}
          target={action.href.startsWith("http") ? "_blank" : undefined}
          rel="noopener noreferrer"
          className={`flex min-h-15 flex-col items-center justify-center gap-1 rounded-xl text-sm font-medium ${
            action.primary
              ? "bg-highlight text-on-highlight"
              : "border border-ink/15 bg-card-soft text-brand"
          }`}
        >
          {action.icon}
          {action.label}
        </a>
      ))}
    </nav>
  );
}
