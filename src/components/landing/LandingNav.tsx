import Link from "next/link";

const NAV_LINKS = [
  { href: "#produit", label: "Produit" },
  { href: "#documentation", label: "Documentation" },
  { href: "#changelog", label: "Changelog" },
];

export function LandingNav() {
  return (
    <header className="relative z-10 mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
      <Link href="/" className="flex items-center gap-2.5 focus-visible:rounded-lg">
        <span className="flex h-7 w-7 items-center justify-center rounded-md border border-border bg-card">
          <span className="h-2 w-2 rounded-full bg-accent" />
        </span>
        <span className="font-display text-sm font-semibold tracking-tight">WebTrack</span>
      </Link>

      <nav className="hidden items-center gap-8 md:flex" aria-label="Navigation principale">
        {NAV_LINKS.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="text-sm text-muted transition-colors hover:text-foreground"
          >
            {link.label}
          </Link>
        ))}
      </nav>

      <Link
        href="/login"
        className="rounded-lg border border-border bg-card px-4 py-2 text-sm font-medium text-foreground transition-colors hover:border-accent/40 hover:text-accent-bright"
      >
        Se connecter
      </Link>
    </header>
  );
}
