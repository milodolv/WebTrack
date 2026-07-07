import Link from "next/link";

const FEATURES = [
  {
    title: "Parcours utilisateur",
    description:
      "Visualisez chaque session page par page : durée, device, source d'acquisition et events custom (signup, purchase).",
    icon: "→",
  },
  {
    title: "Sources de trafic",
    description:
      "Identifiez d'où viennent vos visiteurs — TikTok, Instagram, Google, direct — via referrer et UTM automatiques.",
    icon: "◎",
  },
  {
    title: "World Map temps réel",
    description:
      "Carte mondiale 2D avec sessions actives des 30 dernières minutes, mise à jour toutes les 10 secondes.",
    icon: "◉",
  },
  {
    title: "Funnel configurable",
    description:
      "Définissez vos étapes de conversion et mesurez le drop-off entre chaque page, par referrer et par pays.",
    icon: "▽",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      {/* Nav */}
      <nav className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4">
        <span className="text-xl font-bold text-gradient">WebTrack</span>
        <Link
          href="/dashboard"
          className="rounded-lg bg-trace-blue px-4 py-2 text-sm font-medium text-white hover:bg-blue-600"
        >
          Dashboard
        </Link>
      </nav>

      {/* Hero */}
      <section className="mx-auto max-w-5xl px-4 pb-24 pt-20 text-center">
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
          WebTrack suit le trafic de vos sites — RedPulse, RenoveAI et plus — en temps réel.
          Sources, géolocalisation, funnels, tout en un seul dashboard.
        </p>
        <div className="mt-10 flex justify-center gap-4">
          <Link
            href="/dashboard"
            className="rounded-lg bg-trace-blue px-6 py-3 text-sm font-medium text-white shadow-glow hover:bg-blue-600"
          >
            Accéder au dashboard
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="border-t border-trace-border bg-trace-card/30 py-24">
        <div className="mx-auto max-w-5xl px-4">
          <h2 className="mb-12 text-center text-2xl font-semibold">
            Tout ce qu&apos;il faut pour analyser
          </h2>
          <div className="grid gap-6 md:grid-cols-2">
            {FEATURES.map((f) => (
              <div key={f.title} className="card glow-border p-6">
                <span className="text-2xl text-trace-blue">{f.icon}</span>
                <h3 className="mt-3 text-lg font-medium">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-trace-muted">{f.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Dashboard preview */}
      <section className="py-24">
        <div className="mx-auto max-w-5xl px-4 text-center">
          <h2 className="text-2xl font-semibold">Dashboard clair, données réelles</h2>
          <p className="mx-auto mt-3 max-w-lg text-trace-muted">
            People, revenue, bounce rate, durée moyenne — avec comparaison vs période précédente
            et graphique de trafic en temps réel.
          </p>
          <div className="card glow-border mx-auto mt-10 max-w-3xl p-6">
            <div className="grid grid-cols-3 gap-3 md:grid-cols-6">
              {["People", "Revenue", "Views", "CR", "Bounce", "Duration"].map((m) => (
                <div key={m} className="rounded-lg bg-trace-bg p-3 text-center">
                  <p className="text-[10px] uppercase text-trace-muted">{m}</p>
                  <p className="mt-1 text-lg font-bold text-trace-blue">—</p>
                </div>
              ))}
            </div>
            <div className="mt-4 h-32 rounded-lg bg-gradient-to-t from-trace-blue/10 to-transparent" />
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="border-t border-trace-border py-20 text-center">
        <h2 className="text-2xl font-semibold">Prêt à suivre vos visiteurs ?</h2>
        <Link
          href="/dashboard"
          className="mt-6 inline-block rounded-lg bg-trace-blue px-6 py-3 text-sm font-medium text-white hover:bg-blue-600"
        >
          Dashboard
        </Link>
      </section>

      <footer className="border-t border-trace-border py-8 text-center text-xs text-trace-muted">
        WebTrack — Analytics interne · {new Date().getFullYear()}
      </footer>
    </div>
  );
}
