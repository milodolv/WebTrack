"use client";

import { useState } from "react";
import { useSites } from "@/components/SitesProvider";

export default function SettingsPage() {
  const { sites, refresh } = useSites();
  const [name, setName] = useState("");
  const [domain, setDomain] = useState("");
  const [creating, setCreating] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);

  const baseUrl = typeof window !== "undefined" ? window.location.origin : "https://webtrack.yourdomain.com";

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      await fetch("/api/sites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, domain }),
      });
      setName("");
      setDomain("");
      await refresh();
    } finally {
      setCreating(false);
    }
  };

  const copy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <h1 className="text-xl font-semibold">Settings</h1>

      <div className="card p-6">
        <h2 className="mb-4 text-sm font-medium">Ajouter un site</h2>
        <form onSubmit={handleCreate} className="space-y-3">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nom (ex: RedPulse)"
            required
            className="w-full rounded-xl border border-trace-border bg-trace-bg px-3 py-2 text-sm outline-none focus:border-trace-accent"
          />
          <input
            value={domain}
            onChange={(e) => setDomain(e.target.value)}
            placeholder="Domaine (ex: redpulse.io)"
            required
            className="w-full rounded-xl border border-trace-border bg-trace-bg px-3 py-2 text-sm outline-none focus:border-trace-accent"
          />
          <button
            type="submit"
            disabled={creating}
            className="rounded-xl bg-trace-accent px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-50"
          >
            {creating ? "Création..." : "Ajouter le site"}
          </button>
        </form>
      </div>

      <div className="space-y-4">
        <h2 className="text-sm font-medium text-trace-muted">Sites connectés</h2>
        {sites.map((site) => {
          const trackSnippet = `<script defer data-site="${site.trackingKey}" src="${baseUrl}/track.js"></script>`;
          const revenueExample = `curl -X POST ${baseUrl}/api/revenue \\
  -H "Authorization: Bearer ${site.apiKey}" \\
  -H "Content-Type: application/json" \\
  -d '{"visitorId":"VISITOR_ID","type":"purchase","name":"Purchase","amountCents":4999,"currency":"EUR"}'`;

          return (
            <div key={site.id} className="card space-y-4 p-6">
              <div>
                <h3 className="font-medium">{site.name}</h3>
                <p className="text-sm text-trace-muted">{site.domain}</p>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <p className="text-xs font-medium text-trace-muted">Snippet track.js</p>
                  <button
                    onClick={() => copy(trackSnippet, `track-${site.id}`)}
                    className="text-xs text-trace-accent hover:underline"
                  >
                    {copied === `track-${site.id}` ? "Copié !" : "Copier"}
                  </button>
                </div>
                <pre className="overflow-x-auto rounded-xl bg-trace-bg p-3 text-xs text-trace-muted">
                  {trackSnippet}
                </pre>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <p className="text-xs font-medium text-trace-muted">Clé API revenue</p>
                  <button
                    onClick={() => copy(site.apiKey, `api-${site.id}`)}
                    className="text-xs text-trace-accent hover:underline"
                  >
                    {copied === `api-${site.id}` ? "Copié !" : "Copier"}
                  </button>
                </div>
                <code className="block rounded-xl bg-trace-bg p-3 font-mono text-xs">{site.apiKey}</code>
              </div>

              <div>
                <p className="mb-2 text-xs font-medium text-trace-muted">
                  Récupérer le visitorId côté client
                </p>
                <pre className="overflow-x-auto rounded-xl bg-trace-bg p-3 text-xs text-trace-muted">
                  {`const visitorId = window.webtrack.getVisitorId();\n// Transmettre au backend checkout, puis appeler /api/revenue`}
                </pre>
              </div>

              <details className="text-xs text-trace-muted">
                <summary className="cursor-pointer text-trace-accent">Exemple /api/revenue</summary>
                <pre className="mt-2 overflow-x-auto rounded-xl bg-trace-bg p-3">{revenueExample}</pre>
              </details>
            </div>
          );
        })}
        {sites.length === 0 && (
          <p className="text-sm text-trace-muted">Aucun site configuré.</p>
        )}
      </div>
    </div>
  );
}
