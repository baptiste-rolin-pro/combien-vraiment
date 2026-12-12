import Link from "next/link";
import { Container } from "@/components/page-intro";
import { SimulatorCard } from "@/components/simulator-card";
import { featuredSimulators } from "@/data/simulators";

export default function NotFound() {
  return (
    <Container className="py-16 sm:py-24">
      <div className="max-w-xl">
        <p className="amount text-6xl text-primary-text">404</p>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-foreground">Cette page n&apos;existe pas</h1>
        <p className="mt-3 text-lg leading-relaxed text-muted-foreground">
          Le lien est peut-être erroné, ou la page a été déplacée. Les simulateurs, eux, sont toujours là.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/simulateurs" className="inline-flex h-10 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary-hover">
            Voir tous les simulateurs
          </Link>
          <Link href="/" className="inline-flex h-10 items-center rounded-md border border-border bg-card px-4 text-sm font-medium text-foreground hover:bg-muted">
            Retour à l&apos;accueil
          </Link>
        </div>
      </div>
      <ul className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {featuredSimulators.slice(0, 3).map((s) => (
          <li key={s.slug}>
            <SimulatorCard simulator={s} headingLevel="h2" />
          </li>
        ))}
      </ul>
    </Container>
  );
}
