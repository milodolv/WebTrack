import Link from "next/link";

const FEATURES = [
  {
    title: "Parcours utilisateur",
    description:
      "Visualisez chaque session page par page : durée, device, source d'acquisition et events custom.",
    icon: "→",
  },
  {
    title: "Revenue fiable",
    description:
      "Revenus trackés server-to-server via API — pas bloqué par adblock, relié au visiteur via visitorId.",
    icon: "$",
  },
  {
    title: "Globe temps réel",
    description:
      "Visiteurs actifs sur un globe Cobe sombre, mis à jour toutes les 8 secondes.",
    icon: "◉",
  },
  {
    title: "Funnel configurable",
    description:
      "Définissez vos étapes de conversion et mesurez le drop-off entre chaque page ou event.",
    icon: "▽",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      <nav className="mx-auto flex h-16 max-w-5xl items-center justify-between px-6">
        <span className="text-xl font-bold text-gradient">WebTrack</span>
        <Link
          href="/dashboard"
          className="rounded-xl bg-trace-accent px-4 py-2 text-sm font-medium text-white hover:opacity-90"
        >
          Dashboard
        </Link>
      </nav>

      <section className="mx-auto max-w-5xl px-6 pb-28 pt-24 text-center">
        <div className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border border-trace-border bg-trace-card px-4 py-1.5 text-xs text-trace-muted">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          Analytics interne — usage équipe
        </div>
        <h1 className="text-4xl font-bold tracking-tight md:text-6xl">
          Comprenez chaque
          <br />
          <span className="text-gradient">parcours visiteur</span>
        </h1>
        <p className="mx-auto mt-6 max-w-xl text-lg text-trace-muted">
          WebTrack suit le trafic de vos sites en temps réel. Sources, géolocalisation, funnels,
          revenue S2S — tout en un dashboard.
        </p>
        <div className="mt-10 flex justify-center gap-4">
          <Link
            href="/dashboard"
            className="rounded-xl bg-trace-accent px-6 py-3 text-sm font-medium text-white shadow-glow hover:opacity-90"
          >
            Accéder au dashboard
          </Link>
        </div>
      </section>

      <section className="border-t border-trace-border bg-trace-card/30 py-24">
        <div className="mx-auto max-w-5xl px-6">
          <h2 className="mb-12 text-center text-2xl font-semibold">Tout ce qu&apos;il faut</h2>
          <div className="grid gap-6 md:grid-cols-2">
            {FEATURES.map((f) => (
              <div key={f.title} className="card glow-border p-6">
                <span className="text-2xl text-trace-accent">{f.icon}</span>
                <h3 className="mt-3 text-lg font-medium">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-trace-muted">{f.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24">
        <div className="mx-auto max-w-5xl px-6 text-center">
          <h2 className="text-2xl font-semibold">Intégration en 2 lignes</h2>
          <pre className="card glow-border mx-auto mt-8 max-w-lg overflow-x-auto p-5 text-left text-xs text-trace-muted">
{`<script defer data-site="TRACKING_KEY"
  src="https://votre-domaine.vercel.app/track.js">
</script>`}
          </pre>
        </div>
      </section>

      <footer className="border-t border-trace-border py-8 text-center text-xs text-trace-muted">
        WebTrack — Analytics interne · {new Date().getFullYear()}
      </footer>
    </div>
  );
}
