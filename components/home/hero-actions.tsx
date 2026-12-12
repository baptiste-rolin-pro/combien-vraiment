"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useSearch } from "@/components/search/search-context";

export function HeroActions() {
  const { open } = useSearch();
  return (
    <div className="mt-8 flex flex-wrap gap-3">
      <Button asChild size="lg">
        <Link href="/simulateurs">Découvrir les simulateurs</Link>
      </Button>
      <Button size="lg" variant="secondary" onClick={open}>
        <Search aria-hidden="true" />
        Trouver un simulateur
      </Button>
    </div>
  );
}
