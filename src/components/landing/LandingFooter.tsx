export function LandingFooter() {
  return (
    <footer className="relative z-10 mx-auto max-w-6xl px-6 py-10">
      <div className="flex flex-col items-center justify-between gap-4 border-t border-border pt-8 md:flex-row">
        <p className="text-xs text-muted">
          © {new Date().getFullYear()} WebTrack — Analytics en temps réel
        </p>
        <div className="flex gap-6 text-xs text-muted">
          <a href="#documentation" className="transition-colors hover:text-foreground">
            Documentation
          </a>
          <a href="#changelog" className="transition-colors hover:text-foreground">
            Changelog
          </a>
          <a href="#" className="transition-colors hover:text-foreground">
            Confidentialité
          </a>
        </div>
      </div>
    </footer>
  );
}
