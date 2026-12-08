import { Link } from "react-router";
import { useT } from "@/i18n";
import { buttonVariants } from "@/components/ui/button";

export function NotFoundPage() {
  const t = useT();
  return (
    <div className="grid h-full place-items-center p-6 text-center">
      <div>
        <p className="text-5xl font-semibold text-primary">404</p>
        <h1 className="mt-2 text-lg font-medium">{t.notFound.title}</h1>
        <Link to="/" className={buttonVariants({ className: "mt-6" })}>
          {t.notFound.back}
        </Link>
      </div>
    </div>
  );
}
