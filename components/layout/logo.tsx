import Link from "next/link";

export function LogoMark({ className = "size-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="var(--primary)" />
      <path
        d="M12.2 12.3c.3-2.3 2-3.8 4.1-3.8 2.3 0 4 1.6 4 3.7 0 1.7-.9 2.6-2.2 3.4-1 .6-1.5 1.1-1.5 2.2v.7"
        fill="none"
        stroke="#fff"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <circle cx="16.6" cy="23.2" r="1.7" fill="#fff" />
    </svg>
  );
}

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2 rounded-md" aria-label="Combien Vraiment ?, accueil">
      <LogoMark />
      <span className="text-[15px] font-semibold tracking-tight text-foreground">Combien Vraiment&nbsp;?</span>
    </Link>
  );
}
