import Link from "next/link";
import { PulseBackground } from "@/components/landing/PulseBackground";
import { LandingNav } from "@/components/landing/LandingNav";
import { LiveStatsBar } from "@/components/landing/LiveStatsBar";
import { LandingFooter } from "@/components/landing/LandingFooter";

export default function LandingPage() {
  return (
    <div className="relative min-h-screen bg-background">
      <PulseBackground />
      <LandingNav />

      <main className="relative z-10 mx-auto max-w-6xl px-6 pb-20 pt-24 text-center md:pt-32">
        {/* Eyebrow */}
        <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1">
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60 motion-reduce:animate-none" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-accent" />
          </span>
          <span className="text-xs font-medium text-muted">Analytics en temps réel</span>
        </div>

        {/* Headline */}
        <h1 className="mx-auto mt-8 max-w-3xl font-display text-4xl font-bold leading-[1.1] tracking-tight md:text-6xl">
          Comprenez chaque visiteur.
          <br />
          <span className="text-gradient-accent">Mesurez chaque euro.</span>
        </h1>

        <p className="mx-auto mt-6 max-w-lg text-base leading-relaxed text-muted md:text-lg">
          WebTrack suit le trafic, le revenue et les parcours visiteurs — en temps réel,
          sans cookie banner, avec une latence de collecte inférieure à 15&nbsp;ms.
        </p>

        {/* CTAs */}
        <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/dashboard"
            className="inline-flex h-11 items-center justify-center rounded-lg bg-accent px-6 text-sm font-medium text-white transition-colors hover:bg-accent-bright focus-visible:ring-accent"
          >
            Accéder au dashboard
          </Link>
          <Link
            href="#documentation"
            className="inline-flex h-11 items-center justify-center rounded-lg border border-border bg-card px-6 text-sm font-medium text-foreground transition-colors hover:border-accent/40"
          >
            Voir la documentation
          </Link>
        </div>

        <LiveStatsBar />
      </main>

      <LandingFooter />
    </div>
  );
}
