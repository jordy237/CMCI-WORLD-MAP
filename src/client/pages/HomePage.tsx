import { LocateFixed, Search } from "lucide-react";
import { WorldMap } from "@/components/map/WorldMap";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n";

export function HomePage() {
  const t = useT();
  return (
    <div className="relative h-full">
      <WorldMap />

      {/* Panneau de recherche flottant (fonctionnel en phase 3) */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex justify-center p-3 sm:p-5">
        <div className="pointer-events-auto flex w-full max-w-xl items-center gap-2 rounded-xl border bg-background/95 p-2 shadow-lg backdrop-blur">
          <Search className="ml-2 size-4 shrink-0 text-muted-foreground" />
          <input
            type="search"
            disabled
            title={t.home.comingSoon}
            placeholder={t.home.searchPlaceholder}
            className="h-9 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
          <Button size="sm" disabled title={t.home.comingSoon}>
            <LocateFixed />
            <span className="hidden sm:inline">{t.home.aroundMe}</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
