import { ChevronRight, MapPin } from "lucide-react";
import type { PublicChurch } from "@shared/types";
import { useT } from "@/i18n";

type Props = { church: PublicChurch; distanceKm?: number; onSelect: (slug: string) => void };

export function ChurchListItem({ church, distanceKm, onSelect }: Props) {
  const t = useT();
  return (
    <li>
      <button
        type="button"
        onClick={() => onSelect(church.slug)}
        className="group flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-accent focus-visible:bg-accent focus-visible:outline-none"
      >
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-accent text-primary">
          <MapPin className="size-4" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium">{church.name}</span>
          <span className="block truncate text-xs text-muted-foreground">
            {church.city}
            {church.region ? ` · ${church.region}` : ""} · {church.country.name}
            {church.locationPrecision === "approximate" && <span className="text-amber-700"> · {t.church.approximateShort}</span>}
          </span>
        </span>
        {distanceKm !== undefined && (
          <span className="shrink-0 text-xs font-medium text-primary">{t.church.away(distanceKm)}</span>
        )}
        <ChevronRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
      </button>
    </li>
  );
}
