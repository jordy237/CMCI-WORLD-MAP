import { Link, NavLink, useLocation } from "react-router";
import { Globe2, ShieldCheck } from "lucide-react";
import { useT } from "@/i18n";
import { cn } from "@/lib/utils";

export function Header() {
  const t = useT();
  const { pathname } = useLocation();
  const onMap = pathname === "/" || pathname.startsWith("/assemblees/");
  const linkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      "inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
      isActive ? "bg-accent text-accent-foreground" : "text-muted-foreground hover:text-foreground",
    );

  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b bg-background/95 px-4 backdrop-blur sm:px-6">
      <Link to="/" className="flex items-center gap-2.5">
        <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground">
          <Globe2 className="size-4.5" />
        </span>
        <span className="text-sm font-semibold tracking-wide">{t.app.name}</span>
      </Link>
      <nav className="flex items-center gap-1">
        <NavLink to="/" className={() => linkClass({ isActive: onMap })}>
          {t.nav.map}
        </NavLink>
        <NavLink to="/admin" className={linkClass}>
          <ShieldCheck className="size-4" />
          <span className="hidden sm:inline">{t.nav.admin}</span>
        </NavLink>
      </nav>
    </header>
  );
}
