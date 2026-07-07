"use client";

import { useEffect, useState, createContext, useContext, useCallback } from "react";

export interface Site {
  id: string;
  name: string;
  domain: string;
  trackingId: string;
  createdAt: string;
}

interface SitesContextValue {
  sites: Site[];
  selectedSiteId: string | null;
  setSelectedSiteId: (id: string) => void;
  loading: boolean;
  refresh: () => Promise<void>;
}

const SitesContext = createContext<SitesContextValue | null>(null);

export function SitesProvider({ children }: { children: React.ReactNode }) {
  const [sites, setSites] = useState<Site[]>([]);
  const [selectedSiteId, setSelectedSiteId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/sites");
      if (res.ok) {
        const data = await res.json();
        setSites(data);
        if (data.length && !selectedSiteId) {
          setSelectedSiteId(data[0].id);
        }
      }
    } finally {
      setLoading(false);
    }
  }, [selectedSiteId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return (
    <SitesContext.Provider
      value={{ sites, selectedSiteId, setSelectedSiteId, loading, refresh }}
    >
      {children}
    </SitesContext.Provider>
  );
}

export function useSites() {
  const ctx = useContext(SitesContext);
  if (!ctx) throw new Error("useSites must be used within SitesProvider");
  return ctx;
}
