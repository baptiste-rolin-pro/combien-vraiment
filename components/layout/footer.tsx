import Link from "next/link";
import { categories } from "@/data/categories";
import { simulators } from "@/data/simulators";
import { ConsentManageButton } from "./consent";
import { LogoMark } from "./logo";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-border bg-card">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 md:grid-cols-[1.3fr_1fr_1fr_1fr]">
          <div className="max-w-xs">
            <div className="flex items-center gap-2">
              <LogoMark className="size-6" />
              <span className="text-sm font-semibold text-foreground">Combien Vraiment&nbsp;?</span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Des simulateurs gratuits pour comprendre vos dépenses et prendre de meilleures décisions. Les calculs sont
              réalisés sur votre appareil.
            </p>
            <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
              Les résultats sont des estimations indicatives et ne constituent pas un conseil financier, fiscal ou
              juridique personnalisé.
            </p>
          </div>
          <nav aria-label="Catégories">
            <h2 className="text-sm font-semibold text-foreground">Catégories</h2>
            <ul className="mt-3 space-y-2">
              {categories.map((c) => (
                <li key={c.slug}>
                  <Link href={`/categories/${c.slug}`} className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label="Simulateurs">
            <h2 className="text-sm font-semibold text-foreground">Simulateurs</h2>
            <ul className="mt-3 space-y-2">
              {simulators.map((s) => (
                <li key={s.slug}>
                  <Link href={`/simulateurs/${s.slug}`} className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                    {s.shortTitle}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label="Informations">
            <h2 className="text-sm font-semibold text-foreground">Le site</h2>
            <ul className="mt-3 space-y-2">
              <li>
                <Link href="/a-propos" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                  À propos et méthode
                </Link>
              </li>
              <li>
                <Link href="/mentions-legales" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                  Mentions légales
                </Link>
              </li>
              <li>
                <Link href="/confidentialite" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                  Confidentialité
                </Link>
              </li>
              <li>
                <ConsentManageButton />
              </li>
            </ul>
          </nav>
        </div>
        <p className="mt-12 border-t border-border pt-6 text-xs text-muted-foreground">
          Combien Vraiment&nbsp;? est un service gratuit, sans inscription. Aucune donnée saisie dans les simulateurs
          n&apos;est envoyée à nos serveurs.
        </p>
      </div>
    </footer>
  );
}
