import { useMemo } from "react";
import type { PublicChurch } from "@shared/types";
import { useT } from "@/i18n";

type Props = {
  churches: PublicChurch[];
  country: string;
  city: string;
  onCountry: (v: string) => void;
  onCity: (v: string) => void;
};

const selectClass =
  "h-9 w-full min-w-0 rounded-lg border bg-background px-2.5 text-sm outline-none focus:border-ring focus:ring-[3px] focus:ring-ring/15";

/** Filtres géographiques construits à partir des assemblées réellement présentes. */
export function GeoFilters({ churches, country, city, onCountry, onCity }: Props) {
  const t = useT();
  const countries = useMemo(() => {
    const m = new Map<string, { name: string; count: number }>();
    for (const ch of churches) {
      const e = m.get(ch.country.code) ?? { name: ch.country.name, count: 0 };
      e.count++;
      m.set(ch.country.code, e);
    }
    return [...m].sort((a, b) => a[1].name.localeCompare(b[1].name, "fr"));
  }, [churches]);

  const cities = useMemo(() => {
    const m = new Map<string, number>();
    for (const ch of churches) if (!country || ch.country.code === country) m.set(ch.city, (m.get(ch.city) ?? 0) + 1);
    return [...m].sort((a, b) => a[0].localeCompare(b[0], "fr"));
  }, [churches, country]);

  return (
    <div className="grid grid-cols-2 gap-2">
      <label>
        <span className="sr-only">{t.home.countryLabel}</span>
        <select className={selectClass} value={country} onChange={(e) => onCountry(e.target.value)}>
          <option value="">{t.home.allCountries}</option>
          {countries.map(([code, { name, count }]) => (
            <option key={code} value={code}>
              {name} ({count})
            </option>
          ))}
        </select>
      </label>
      <label>
        <span className="sr-only">{t.home.cityLabel}</span>
        <select className={selectClass} value={city} onChange={(e) => onCity(e.target.value)}>
          <option value="">{t.home.allCities}</option>
          {cities.map(([name, count]) => (
            <option key={name} value={name}>
              {name} ({count})
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
