"use client";

import * as Dialog from "@radix-ui/react-dialog";
import * as Popover from "@radix-ui/react-popover";
import { ChevronDown, Menu, Search, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { useSearch } from "@/components/search/search-context";
import { categories } from "@/data/categories";
import { simulators } from "@/data/simulators";
import { cn } from "@/lib/utils/cn";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme-toggle";

const subscribeNoop = () => () => {};
function useIsMac(): boolean {
  return useSyncExternalStore(
    subscribeNoop,
    () => /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent),
    () => false,
  );
}

function NavLink({ href, children, active }: { href: string; children: React.ReactNode; active: boolean }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "rounded-md px-3 py-2 text-sm transition-colors",
        active ? "font-medium text-foreground" : "text-muted-foreground hover:text-foreground",
      )}
    >
      {children}
    </Link>
  );
}

export function Header() {
  const pathname = usePathname();
  const { open } = useSearch();
  const isMac = useIsMac();
  const [menuOpen, setMenuOpen] = useState(false);
  const [catOpen, setCatOpen] = useState(false);

  // Ferme les menus à chaque navigation.
  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    setMenuOpen(false);
    setCatOpen(false);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [pathname]);

  return (
    <Popover.Root open={catOpen} onOpenChange={setCatOpen}>
      <Popover.Anchor asChild>
        <header className="sticky top-0 z-40 border-b border-border/80 bg-background/85 backdrop-blur-md supports-[backdrop-filter]:bg-background/70">
          <a
            href="#contenu"
            className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-card focus:px-3 focus:py-2 focus:text-sm focus:shadow"
          >
            Aller au contenu
          </a>
          <div className="mx-auto flex h-16 max-w-6xl items-center gap-2 px-4 sm:px-6">
            <Logo />
            <nav aria-label="Navigation principale" className="ml-6 hidden items-center gap-0.5 md:flex">
              <NavLink href="/" active={pathname === "/"}>
                Accueil
              </NavLink>
              <NavLink href="/simulateurs" active={pathname.startsWith("/simulateurs")}>
                Tous les simulateurs
              </NavLink>
              <Popover.Trigger
                className={cn(
                  "flex items-center gap-1 rounded-md px-3 py-2 text-sm transition-colors",
                  pathname.startsWith("/categories") ? "font-medium text-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                Catégories
                <ChevronDown className="size-3.5" aria-hidden="true" />
              </Popover.Trigger>
              <Popover.Portal>
                <Popover.Content
                  side="bottom"
                  align="start"
                  sideOffset={0}
                  avoidCollisions={false}
                  className="z-50 max-h-[calc(100vh-4rem)] w-[var(--radix-popper-anchor-width)] overflow-y-auto border-b border-border bg-card shadow-xl shadow-slate-900/5"
                >
                  <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6">
                    <div className="flex items-baseline justify-between px-2.5 pb-2">
                      <p className="text-xs font-medium text-muted-foreground">Simulateurs</p>
                      <Link
                        href="/simulateurs"
                        className="text-xs font-medium text-primary-text underline-offset-4 hover:underline"
                        onClick={() => setCatOpen(false)}
                      >
                        Voir tous les simulateurs
                      </Link>
                    </div>
                    <ul className="grid grid-cols-2 gap-1 lg:grid-cols-4">
                      {simulators.map((s) => (
                        <li key={s.slug}>
                          <Link
                            href={`/simulateurs/${s.slug}`}
                            className="flex h-full gap-3 rounded-lg p-2.5 transition-colors hover:bg-muted"
                            onClick={() => setCatOpen(false)}
                          >
                            <Icon name={s.icon} className="mt-0.5 size-4 shrink-0 text-primary-text" />
                            <span>
                              <span className="block text-sm font-medium text-foreground">{s.shortTitle}</span>
                              <span className="mt-0.5 block text-xs leading-snug text-muted-foreground">{s.description}</span>
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-3 flex flex-wrap items-center gap-1 border-t border-border px-2.5 pt-3">
                      <span className="mr-1 text-xs font-medium text-muted-foreground">Catégories</span>
                      {categories.map((c) => (
                        <Link
                          key={c.slug}
                          href={`/categories/${c.slug}`}
                          className="inline-flex items-center gap-1 rounded-full border border-border px-2 py-1 text-xs text-foreground transition-colors hover:bg-muted"
                          onClick={() => setCatOpen(false)}
                        >
                          <Icon name={c.icon} className="size-3.5 text-primary-text" />
                          {c.name}
                        </Link>
                      ))}
                    </div>
                  </div>
                </Popover.Content>
              </Popover.Portal>
            </nav>

            <div className="ml-auto flex items-center gap-1">
              <button
                type="button"
                onClick={open}
                className="hidden h-9 items-center gap-2 rounded-md border border-border bg-card px-3 text-sm text-muted-foreground transition-colors hover:border-border-strong hover:text-foreground sm:flex"
              >
                <Search className="size-4" aria-hidden="true" />
                <span>Rechercher</span>
                <kbd className="ml-3 rounded border border-border px-1.5 font-sans text-[11px]">{isMac ? "⌘" : "Ctrl"} K</kbd>
              </button>
              <Button variant="ghost" size="icon" className="sm:hidden" onClick={open} aria-label="Rechercher un simulateur">
                <Search aria-hidden="true" />
              </Button>
              <ThemeToggle />
              <Dialog.Root open={menuOpen} onOpenChange={setMenuOpen}>
                <Dialog.Trigger asChild>
                  <Button variant="ghost" size="icon" className="md:hidden" aria-label="Ouvrir le menu">
                    <Menu aria-hidden="true" />
                  </Button>
                </Dialog.Trigger>
                <Dialog.Portal>
                  <Dialog.Overlay className="fixed inset-0 z-50 bg-slate-950/40" />
                  <Dialog.Content
                    className="fixed inset-y-0 right-0 z-50 flex w-[min(88vw,360px)] flex-col overflow-y-auto border-l border-border bg-background p-5"
                    aria-describedby={undefined}
                  >
                    <div className="flex items-center justify-between">
                      <Dialog.Title className="text-sm font-semibold text-foreground">Menu</Dialog.Title>
                      <Dialog.Close asChild>
                        <Button variant="ghost" size="icon" aria-label="Fermer le menu">
                          <X aria-hidden="true" />
                        </Button>
                      </Dialog.Close>
                    </div>
                    <nav aria-label="Navigation mobile" className="mt-4 space-y-6">
                      <ul className="space-y-1">
                        <li>
                          <Link href="/" className="block rounded-md px-2 py-2 text-[15px] font-medium text-foreground hover:bg-muted">
                            Accueil
                          </Link>
                        </li>
                        <li>
                          <Link href="/simulateurs" className="block rounded-md px-2 py-2 text-[15px] font-medium text-foreground hover:bg-muted">
                            Tous les simulateurs
                          </Link>
                        </li>
                      </ul>
                      <div>
                        <p className="px-2 text-xs text-muted-foreground">Catégories</p>
                        <ul className="mt-2 space-y-0.5">
                          {categories.map((c) => (
                            <li key={c.slug}>
                              <Link href={`/categories/${c.slug}`} className="flex items-center gap-3 rounded-md px-2 py-2 text-sm text-foreground hover:bg-muted">
                                <Icon name={c.icon} className="size-4 text-primary-text" />
                                {c.name}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <p className="px-2 text-xs text-muted-foreground">Simulateurs</p>
                        <ul className="mt-2 space-y-0.5">
                          {simulators.map((s) => (
                            <li key={s.slug}>
                              <Link href={`/simulateurs/${s.slug}`} className="block rounded-md px-2 py-2 text-sm text-foreground hover:bg-muted">
                                {s.shortTitle}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </nav>
                  </Dialog.Content>
                </Dialog.Portal>
              </Dialog.Root>
            </div>
          </div>
        </header>
      </Popover.Anchor>
    </Popover.Root>
  );
}
