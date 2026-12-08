import { Lock } from "lucide-react";
import { useT } from "@/i18n";

// Emplacement réservé : aucune donnée ni action d'administration avant la phase 7.
export function AdminPage() {
  const t = useT();
  return (
    <div className="grid h-full place-items-center bg-secondary p-6">
      <div className="max-w-md rounded-xl border bg-card p-8 text-center shadow-sm">
        <span className="mx-auto grid size-12 place-items-center rounded-full bg-accent text-primary">
          <Lock className="size-5" />
        </span>
        <h1 className="mt-4 text-lg font-semibold">{t.admin.title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{t.admin.protectedNotice}</p>
      </div>
    </div>
  );
}
