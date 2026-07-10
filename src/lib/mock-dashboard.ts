export interface DashboardMetric {
  label: string;
  value: string;
  delta: number | null;
  dotColor: string;
}

export interface ChartPoint {
  hour: string;
  traffic: number;
  revenue: number;
}

export interface RecentVisitor {
  id: string;
  pseudonym: string;
  avatarSeed: number;
  lastSeen: string;
  revenue?: number;
}

export interface TrafficSource {
  name: string;
  percentage: number;
  visitors: number;
}

export const MOCK_SITES = [
  { id: "1", name: "mon-site.com" },
  { id: "2", name: "app.webtrack.io" },
];

export const MOCK_PERIODS = [
  { id: "24h", label: "24 heures" },
  { id: "7d", label: "7 jours" },
  { id: "30d", label: "30 jours" },
];

export const MOCK_METRICS: DashboardMetric[] = [
  { label: "People", value: "2 847", delta: 12.4, dotColor: "#60A5FA" },
  { label: "Revenue", value: "€4 920", delta: 8.2, dotColor: "#22C55E" },
  { label: "Views", value: "18 432", delta: -3.1, dotColor: "#8890A3" },
  { label: "CR", value: "3.2%", delta: 0.4, dotColor: "#A78BFA" },
  { label: "Bounce", value: "41%", delta: -2.8, dotColor: "#F59E0B" },
  { label: "Durée moy.", value: "2m 14s", delta: null, dotColor: "#64748B" },
];

export const MOCK_CHART_DATA: ChartPoint[] = [
  { hour: "00h", traffic: 120, revenue: 45 },
  { hour: "02h", traffic: 85, revenue: 30 },
  { hour: "04h", traffic: 62, revenue: 18 },
  { hour: "06h", traffic: 95, revenue: 42 },
  { hour: "08h", traffic: 210, revenue: 95 },
  { hour: "10h", traffic: 340, revenue: 180 },
  { hour: "12h", traffic: 420, revenue: 240 },
  { hour: "14h", traffic: 380, revenue: 210 },
  { hour: "16h", traffic: 450, revenue: 290 },
  { hour: "18h", traffic: 520, revenue: 340 },
  { hour: "20h", traffic: 480, revenue: 310 },
  { hour: "22h", traffic: 290, revenue: 165 },
  { hour: "24h", traffic: 180, revenue: 90 },
];

export const MOCK_VISITORS: RecentVisitor[] = [
  { id: "1", pseudonym: "Swift Falcon", avatarSeed: 1, lastSeen: "now", revenue: 149 },
  { id: "2", pseudonym: "Calm Otter", avatarSeed: 2, lastSeen: "2m" },
  { id: "3", pseudonym: "Neon Pike", avatarSeed: 3, lastSeen: "5m", revenue: 49 },
  { id: "4", pseudonym: "Quiet Lynx", avatarSeed: 4, lastSeen: "12m" },
  { id: "5", pseudonym: "Bold Heron", avatarSeed: 5, lastSeen: "18m", revenue: 299 },
  { id: "6", pseudonym: "Pale Finch", avatarSeed: 6, lastSeen: "24m" },
];

export const MOCK_SOURCES: TrafficSource[] = [
  { name: "Google", percentage: 38, visitors: 1082 },
  { name: "Direct", percentage: 27, visitors: 769 },
  { name: "GitHub", percentage: 14, visitors: 399 },
  { name: "X / Twitter", percentage: 11, visitors: 313 },
  { name: "Hacker News", percentage: 10, visitors: 284 },
];

export const MOCK_LIVE_STATS = {
  activeVisitors: 64,
  eventsPerMin: 847,
  collectLatency: 12,
  connectedSites: 3,
};
