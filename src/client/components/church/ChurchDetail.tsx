import { ArrowLeft, Clock, Globe, Info, Mail, MapPin, Navigation, Phone, User } from "lucide-react";
import type { PublicChurchDetail } from "@shared/types";
import { buttonVariants } from "@/components/ui/button";
import { useT } from "@/i18n";
import { directionsLink, formatAddress, mailLink, telLink, whatsappLink } from "@/lib/links";
import { cn } from "@/lib/utils";

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.5 14.4c-.3-.1-1.8-.9-2-1-.3-.1-.5-.1-.7.1-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-.3-.1-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.4-.5c.2-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5 2.5 1 3 .8 3.6.8.6-.1 1.8-.7 2-1.4.2-.7.2-1.3.2-1.4-.1-.2-.3-.3-.6-.4zM12 21.8c-1.8 0-3.5-.5-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4A9.8 9.8 0 1 1 12 21.8zM12 0a12 12 0 0 0-10.3 18L0 24l6.2-1.6A12 12 0 1 0 12 0z" />
    </svg>
  );
}

type Props = { church: PublicChurchDetail; onBack: () => void };

export function ChurchDetail({ church, onBack }: Props) {
  const t = useT();
  const actions = [
    church.phone && { href: telLink(church.phone), label: t.church.call, icon: <Phone /> },
    church.whatsapp && {
      href: whatsappLink(church.whatsapp),
      label: t.church.whatsapp,
      icon: <WhatsAppIcon />,
      external: true,
    },
    church.email && { href: mailLink(church.email), label: t.church.email, icon: <Mail /> },
    church.website && { href: church.website, label: t.church.website, icon: <Globe />, external: true },
    {
      href: directionsLink(church.latitude, church.longitude),
      label: t.church.directions,
      icon: <Navigation />,
      external: true,
    },
  ].filter(Boolean) as { href: string; label: string; icon: React.ReactNode; external?: boolean }[];

  return (
    <article className="animate-in flex flex-col gap-5 p-4 sm:p-5" aria-labelledby="church-title">
      <button
        type="button"
        onClick={onBack}
        className="-ml-1 inline-flex w-fit items-center gap-1.5 rounded-md px-1 py-0.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        {t.church.back}
      </button>

      <header>
        <p className="text-xs font-medium uppercase tracking-wider text-primary">
          {church.city}
          {church.region ? ` · ${church.region}` : ""} · {church.country.name}
        </p>
        <h2 id="church-title" className="mt-1 text-xl font-semibold leading-tight">
          {church.name}
        </h2>
        {church.description && <p className="mt-2 text-sm text-muted-foreground">{church.description}</p>}
      </header>

      <div className={cn("grid gap-2", actions.length > 2 ? "grid-cols-2" : "grid-cols-1 sm:grid-cols-2")}>
        {actions.map((a, i) => (
          <a
            key={a.label}
            href={a.href}
            {...(a.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            className={buttonVariants({ variant: i === actions.length - 1 ? "default" : "outline", className: "w-full" })}
          >
            {a.icon}
            {a.label}
          </a>
        ))}
      </div>

      {church.locationPrecision === "approximate" && (
        <p className="flex gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
          <Info className="mt-0.5 size-4 shrink-0" />
          {t.church.approximate}
        </p>
      )}

      <section className="space-y-2">
        <h3 className="flex items-center gap-2 text-sm font-semibold">
          <MapPin className="size-4 text-primary" />
          {t.church.address}
        </h3>
        <p className="pl-6 text-sm text-muted-foreground">
          {formatAddress(church)}
          {church.region ? `, ${church.region}` : ""}
          <br />
          {church.country.name}
        </p>
      </section>

      <section className="space-y-2">
        <h3 className="flex items-center gap-2 text-sm font-semibold">
          <Clock className="size-4 text-primary" />
          {t.church.schedule}
        </h3>
        {church.serviceHours.length ? (
          <ul className="divide-y rounded-lg border">
            {church.serviceHours.map((h, i) => (
              <li key={i} className="flex items-center justify-between gap-3 px-3 py-2 text-sm">
                <span>
                  <span className="font-medium">{t.days[h.dayOfWeek]}</span>
                  <span className="text-muted-foreground"> · {h.label}</span>
                </span>
                <span className="shrink-0 tabular-nums text-muted-foreground">
                  {h.startTime.replace(":", "h")}
                  {h.endTime ? ` – ${h.endTime.replace(":", "h")}` : ""}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="pl-6 text-sm text-muted-foreground">{t.church.noSchedule}</p>
        )}
      </section>

      {(church.leaderName || church.phone || church.email || church.website) && (
        <section className="space-y-2">
          <h3 className="flex items-center gap-2 text-sm font-semibold">
            <User className="size-4 text-primary" />
            {t.church.contact}
          </h3>
          <dl className="space-y-1 pl-6 text-sm">
            {church.leaderName && (
              <div>
                <dt className="sr-only">{t.church.leader}</dt>
                <dd>
                  {t.church.leader} : {church.leaderName}
                </dd>
              </div>
            )}
            {church.phone && (
              <div>
                <dt className="sr-only">{t.church.call}</dt>
                <dd>
                  <a className="text-primary hover:underline" href={telLink(church.phone)}>
                    {church.phone}
                  </a>
                </dd>
              </div>
            )}
            {church.website && (
              <div>
                <dt className="sr-only">{t.church.website}</dt>
                <dd>
                  <a
                    className="break-all text-primary hover:underline"
                    href={church.website}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {church.website.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}
                  </a>
                </dd>
              </div>
            )}
            {church.email && (
              <div>
                <dt className="sr-only">{t.church.email}</dt>
                <dd>
                  <a className="break-all text-primary hover:underline" href={mailLink(church.email)}>
                    {church.email}
                  </a>
                </dd>
              </div>
            )}
          </dl>
        </section>
      )}
    </article>
  );
}
