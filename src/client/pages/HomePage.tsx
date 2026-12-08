import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { AlertCircle, ChevronDown, ChevronUp, Loader2, Navigation, X } from "lucide-react";
import { WorldMap, type MapFocus } from "@/components/map/WorldMap";
import { SearchBar } from "@/components/search/SearchBar";
import { GeoFilters } from "@/components/search/GeoFilters";
import { ChurchListItem } from "@/components/church/ChurchListItem";
import { ChurchDetail } from "@/components/church/ChurchDetail";
import { Button } from "@/components/ui/button";
import { useChurches } from "@/hooks/useChurches";
import { useChurchDetail } from "@/hooks/useChurchDetail";
import { useNearby } from "@/hooks/useNearby";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useElementHeight } from "@/hooks/useElementHeight";
import { filterChurches } from "@/lib/search";
import { useT } from "@/i18n";
import { cn } from "@/lib/utils";

const PANEL_WIDTH = 384;

function Notice({ children, action }: { children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="m-3 flex items-start gap-2.5 rounded-lg border bg-secondary/60 p-3 text-sm text-muted-foreground">
      <AlertCircle className="mt-0.5 size-4 shrink-0 text-primary" />
      <div className="flex-1">
        {children}
        {action && <div className="mt-2">{action}</div>}
      </div>
    </div>
  );
}

export function HomePage() {
  const t = useT();
  const navigate = useNavigate();
  const { slug } = useParams();
  const isDesktop = useMediaQuery("(min-width: 768px)");

  const { status, churches, retry } = useChurches();
  const detail = useChurchDetail(slug);
  const nearby = useNearby();

  const [query, setQuery] = useState("");
  const [country, setCountry] = useState("");
  const [city, setCity] = useState("");
  const [expanded, setExpanded] = useState(true);
  const [focus, setFocus] = useState<MapFocus | null>(null);

  const panelRef = useRef<HTMLElement>(null);
  const panelHeight = useElementHeight(panelRef);

  const filtered = useMemo(() => filterChurches(churches, { query, country, city }), [churches, query, country, city]);

  const select = useCallback((s: string) => navigate(`/assemblees/${s}`), [navigate]);
  const back = useCallback(() => navigate("/"), [navigate]);

  // Cadrage initial : toutes les assemblées.
  useEffect(() => {
    if (status === "ready" && churches.length && !slug) {
      setFocus({ kind: "bounds", points: churches.map((c) => [c.latitude, c.longitude]), key: "initial" });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  // Cadrage sur l'assemblée ouverte.
  useEffect(() => {
    if (detail.status === "ready") {
      const c = detail.church;
      setFocus({ kind: "point", lat: c.latitude, lng: c.longitude, zoom: 15, key: `church:${c.slug}` });
      setExpanded(true);
    }
  }, [detail]);

  // Cadrage sur les filtres géographiques.
  const applyGeoFilter = (nextCountry: string, nextCity: string) => {
    setCountry(nextCountry);
    setCity(nextCity);
    nearby.reset();
    if (slug) back();
    const subset = filterChurches(churches, { query: "", country: nextCountry, city: nextCity });
    if (subset.length)
      setFocus({
        kind: "bounds",
        points: subset.map((c) => [c.latitude, c.longitude]),
        key: `filter:${nextCountry}|${nextCity}|${Date.now()}`,
      });
  };

  // Cadrage « Autour de moi » : la position et les 3 assemblées les plus proches.
  useEffect(() => {
    if (nearby.status === "ready") {
      const pts: [number, number][] = [
        [nearby.position.lat, nearby.position.lng],
        ...nearby.results.slice(0, 3).map((c): [number, number] => [c.latitude, c.longitude]),
      ];
      setFocus({ kind: "bounds", points: pts, key: `nearby:${nearby.position.lat},${nearby.position.lng}` });
      setExpanded(true);
    }
  }, [nearby.status, nearby.position, nearby.results]);

  const aroundMe = () => {
    if (slug) back();
    nearby.locate();
  };

  const insets = isDesktop ? { left: PANEL_WIDTH + 16, bottom: 0 } : { left: 0, bottom: panelHeight };
  const showNearby = nearby.status === "ready" && !slug;

  let body: React.ReactNode;
  if (slug) {
    if (detail.status === "ready") body = <ChurchDetail church={detail.church} onBack={back} />;
    else if (detail.status === "notFound" || detail.status === "error")
      body = (
        <Notice action={<Button size="sm" variant="outline" onClick={back}>{t.church.back}</Button>}>
          {t.church.notFound}
        </Notice>
      );
    else
      body = (
        <div className="grid place-items-center p-10 text-muted-foreground">
          <Loader2 className="size-5 animate-spin" />
        </div>
      );
  } else if (showNearby) {
    body = (
      <div className="p-2">
        <div className="flex items-center justify-between px-2 py-1.5">
          <h2 className="flex items-center gap-2 text-sm font-semibold">
            <Navigation className="size-4 text-primary" />
            {t.home.nearestTitle}
          </h2>
          <button
            type="button"
            onClick={nearby.reset}
            aria-label={t.home.closeNearby}
            className="grid size-7 place-items-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        </div>
        <ul>
          {nearby.results.map((c) => (
            <ChurchListItem key={c.slug} church={c} distanceKm={c.distanceKm} onSelect={select} />
          ))}
        </ul>
      </div>
    );
  } else if (status === "loading" && !churches.length) {
    body = (
      <div className="flex items-center justify-center gap-2 p-8 text-sm text-muted-foreground">
        <Loader2 className="size-4 animate-spin" />
        {t.home.loading}
      </div>
    );
  } else if (status === "error" && !churches.length) {
    body = (
      <Notice action={<Button size="sm" variant="outline" onClick={retry}>{t.home.retry}</Button>}>
        {t.home.loadError}
      </Notice>
    );
  } else {
    body = (
      <div className="p-2">
        <p className="px-2 py-1.5 text-xs font-medium text-muted-foreground">{t.home.results(filtered.length)}</p>
        {filtered.length ? (
          <ul>
            {filtered.map((c) => (
              <ChurchListItem key={c.slug} church={c} onSelect={select} />
            ))}
          </ul>
        ) : (
          <p className="px-2 py-6 text-center text-sm text-muted-foreground">{t.home.noResults}</p>
        )}
      </div>
    );
  }

  const geoMessage =
    nearby.status === "denied"
      ? t.home.geoDenied
      : nearby.status === "unavailable"
        ? t.home.geoUnavailable
        : nearby.status === "unsupported"
          ? t.home.geoUnsupported
          : null;

  return (
    <div className="relative h-full overflow-hidden">
      <WorldMap
        churches={filtered}
        selectedSlug={slug}
        onSelect={select}
        userPosition={nearby.status === "ready" ? nearby.position : null}
        focus={focus}
        insets={insets}
      />

      <aside
        ref={panelRef}
        aria-label={t.home.searchLabel}
        className={cn(
          "absolute z-10 flex flex-col overflow-hidden border bg-background shadow-xl",
          isDesktop
            ? "top-3 bottom-3 left-3 rounded-xl"
            : "inset-x-0 bottom-0 rounded-t-2xl",
          !isDesktop && (expanded ? "max-h-[62%]" : "max-h-none"),
        )}
        style={isDesktop ? { width: PANEL_WIDTH } : undefined}
      >
        {!isDesktop && (
          <button
            type="button"
            onClick={() => setExpanded((e) => !e)}
            aria-expanded={expanded}
            aria-label={expanded ? t.home.hideList : t.home.showList}
            className="flex w-full items-center justify-center gap-1 pt-2 pb-1 text-muted-foreground"
          >
            <span className="h-1 w-10 rounded-full bg-border" />
            {expanded ? <ChevronDown className="size-4" /> : <ChevronUp className="size-4" />}
          </button>
        )}

        <div className="space-y-2 border-b p-3">
          <SearchBar
            value={query}
            onChange={(v) => {
              setQuery(v);
              if (v) nearby.reset();
              if (slug && v) back();
              setExpanded(true);
            }}
            onFocus={() => setExpanded(true)}
            onAroundMe={aroundMe}
            locating={nearby.status === "locating"}
          />
          {(isDesktop || expanded) && (
            <GeoFilters
              churches={churches}
              country={country}
              city={city}
              onCountry={(v) => applyGeoFilter(v, "")}
              onCity={(v) => applyGeoFilter(country, v)}
            />
          )}
        </div>

        {geoMessage && <Notice>{geoMessage}</Notice>}

        {(isDesktop || expanded) && <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">{body}</div>}
      </aside>
    </div>
  );
}
