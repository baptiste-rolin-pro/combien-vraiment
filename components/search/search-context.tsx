"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";

const SearchDialog = dynamic(() => import("./search-dialog"), { ssr: false });

interface SearchContextValue {
  open: () => void;
}

const SearchContext = createContext<SearchContextValue>({ open: () => {} });

export function useSearch() {
  return useContext(SearchContext);
}

/** Fournit l'ouverture de la recherche et le raccourci Ctrl + K / Cmd + K. */
export function SearchProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const open = useCallback(() => {
    setLoaded(true);
    setIsOpen(true);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setLoaded(true);
        setIsOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <SearchContext.Provider value={{ open }}>
      {children}
      {loaded ? <SearchDialog open={isOpen} onOpenChange={setIsOpen} /> : null}
    </SearchContext.Provider>
  );
}

export function SearchTrigger({ className, children }: { className?: string; children: ReactNode }) {
  const { open } = useSearch();
  return (
    <button type="button" onClick={open} className={className}>
      {children}
    </button>
  );
}
