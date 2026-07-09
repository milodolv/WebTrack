export const SITE_COLORS = [
  "#7C6FF0",
  "#34d399",
  "#f472b6",
  "#38bdf8",
  "#fbbf24",
  "#fb923c",
  "#a78bfa",
  "#2dd4bf",
];

export function siteColorForIndex(index: number): string {
  return SITE_COLORS[index % SITE_COLORS.length];
}

export function siteColorForId(siteId: string, siteIds: string[]): string {
  const idx = siteIds.indexOf(siteId);
  return siteColorForIndex(idx >= 0 ? idx : 0);
}
