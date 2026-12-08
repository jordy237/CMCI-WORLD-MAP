import { LocateFixed, Loader2, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n";

type Props = {
  value: string;
  onChange: (v: string) => void;
  onFocus?: () => void;
  onAroundMe: () => void;
  locating: boolean;
};

export function SearchBar({ value, onChange, onFocus, onAroundMe, locating }: Props) {
  const t = useT();
  return (
    <div className="flex items-center gap-2">
      <label className="relative flex min-w-0 flex-1 items-center">
        <span className="sr-only">{t.home.searchLabel}</span>
        <Search className="pointer-events-none absolute left-3 size-4 text-muted-foreground" />
        <input
          type="search"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={onFocus}
          placeholder={t.home.searchPlaceholder}
          autoComplete="off"
          enterKeyHint="search"
          className="h-10 w-full rounded-lg border bg-secondary/60 pl-9 pr-9 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-ring focus:bg-background focus:ring-[3px] focus:ring-ring/15 [&::-webkit-search-cancel-button]:hidden"
        />
        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            aria-label={t.home.clearSearch}
            className="absolute right-2 grid size-6 place-items-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        )}
      </label>
      <Button onClick={onAroundMe} disabled={locating} className="h-10 shrink-0" aria-label={t.home.aroundMe}>
        {locating ? <Loader2 className="animate-spin" /> : <LocateFixed />}
        <span className="hidden sm:inline">{locating ? t.home.locating : t.home.aroundMe}</span>
      </Button>
    </div>
  );
}
