import type { Menu } from "@/lib/data/menu";
import { formatWeek } from "@/lib/hours";
import { socialUrl } from "@/lib/links";
import { MESSAGES, type Locale } from "@/lib/i18n";

type Props = { restaurant: Menu["restaurant"]; locale: Locale };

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

export function MenuFooter({ restaurant, locale }: Props) {
  const t = MESSAGES[locale];
  const week = formatWeek(restaurant.hours, locale);

  const socials = [
    {
      name: "Instagram",
      value: restaurant.instagram,
      network: "instagram" as const,
      icon: (
        <svg {...iconProps}>
          <rect x="4" y="4" width="16" height="16" rx="5" />
          <circle cx="12" cy="12" r="3.5" />
        </svg>
      ),
    },
    {
      name: "Facebook",
      value: restaurant.facebook,
      network: "facebook" as const,
      icon: (
        <svg {...iconProps}>
          <path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8z" />
        </svg>
      ),
    },
    {
      name: "TikTok",
      value: restaurant.tiktok,
      network: "tiktok" as const,
      icon: (
        <svg {...iconProps}>
          <path d="M14 4v10.5a3.5 3.5 0 1 1-3.5-3.5" />
          <path d="M14 4c.5 2.5 2.5 4 5 4" />
        </svg>
      ),
    },
  ].filter((s) => s.value);

  return (
    <footer className="flex flex-col gap-5 bg-brand px-6 pb-8 pt-7 text-on-brand">
      <section className="flex flex-col gap-2.5">
        <h2 className="flex items-center gap-2 font-heading text-xl font-semibold">
          <svg {...iconProps}>
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v5l3 2" />
          </svg>
          {t.hoursTitle}
        </h2>
        <dl className="grid grid-cols-[110px_1fr] gap-y-1.5 text-sm text-on-brand/85">
          {week.map((row) => (
            <div key={row.days} className="contents">
              <dt>{row.days}</dt>
              <dd>{row.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {socials.length > 0 && (
        <div className="flex gap-2.5">
          {socials.map((s) => (
            <a
              key={s.name}
              href={socialUrl(s.network, s.value!)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={s.name}
              className="flex size-11 items-center justify-center rounded-full border border-on-brand/30"
            >
              {s.icon}
            </a>
          ))}
        </div>
      )}

      <p className="text-xs text-on-brand/70">
        {t.poweredBy}{" "}
        <a
          href="https://encodev.site"
          target="_blank"
          rel="noopener noreferrer"
          className="underline"
        >
          Encodev
        </a>
      </p>
    </footer>
  );
}
