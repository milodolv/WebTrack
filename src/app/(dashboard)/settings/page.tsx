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

  const copySnippet = (trackingId: string) => {
    const snippet = `<script src="${baseUrl}/track.js?site=${trackingId}" defer></script>`;
    navigator.clipboard.writeText(snippet);
    setCopied(trackingId);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <h1 className="text-xl font-semibold">Settings</h1>

      <div className="card p-5">
        <h2 className="mb-4 text-sm font-medium">Ajouter un site</h2>
        <form onSubmit={handleCreate} className="space-y-3">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nom du site (ex: RedPulse)"
            required
            className="w-full rounded-lg border border-trace-border bg-trace-bg px-3 py-2 text-sm outline-none focus:border-trace-blue"
          />
          <input
            value={domain}
            onChange={(e) => setDomain(e.target.value)}
            placeholder="Domaine (ex: redpulse.io)"
            required
            className="w-full rounded-lg border border-trace-border bg-trace-bg px-3 py-2 text-sm outline-none focus:border-trace-blue"
          />
          <button
            type="submit"
            disabled={creating}
            className="rounded-lg bg-trace-blue px-4 py-2 text-sm font-medium text-white hover:bg-blue-600 disabled:opacity-50"
          >
            {creating ? "Création..." : "Ajouter le site"}
          </button>
        </form>
      </div>

      <div className="space-y-4">
        <h2 className="text-sm font-medium text-trace-muted">Sites connectés</h2>
        {sites.map((site) => (
          <div key={site.id} className="card p-5">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-medium">{site.name}</h3>
                <p className="text-sm text-trace-muted">{site.domain}</p>
                <p className="mt-1 font-mono text-xs text-trace-muted">ID: {site.trackingId}</p>
              </div>
              <button
                onClick={() => copySnippet(site.trackingId)}
                className="rounded-lg border border-trace-border px-3 py-1.5 text-xs hover:border-trace-blue"
              >
                {copied === site.trackingId ? "Copié !" : "Copier snippet"}
              </button>
            </div>
            <pre className="mt-3 overflow-x-auto rounded-lg bg-trace-bg p-3 text-xs text-trace-muted">
{`<script src="${baseUrl}/track.js?site=${site.trackingId}" defer></script>`}
            </pre>
          </div>
        ))}
        {sites.length === 0 && (
          <p className="text-sm text-trace-muted">Aucun site configuré.</p>
        )}
      </div>
    </div>
  );
}
