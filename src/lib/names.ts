const ADJECTIVES = [
  "Gorgeous", "Swift", "Silent", "Brave", "Clever", "Lucky", "Mighty",
  "Noble", "Radiant", "Cosmic", "Electric", "Golden", "Mystic", "Stellar",
];

const ANIMALS = [
  "Wolf", "Falcon", "Tiger", "Dolphin", "Eagle", "Panther", "Fox",
  "Hawk", "Bear", "Lynx", "Owl", "Raven", "Phoenix", "Dragon",
];

export function generateDisplayName(): string {
  const adj = ADJECTIVES[Math.floor(Math.random() * ADJECTIVES.length)];
  const animal = ANIMALS[Math.floor(Math.random() * ANIMALS.length)];
  return `${adj} ${animal}`;
}

export function generateTrackingId(): string {
  const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
  let id = "";
  for (let i = 0; i < 12; i++) {
    id += chars[Math.floor(Math.random() * chars.length)];
  }
  return id;
}

export function hashFingerprint(ip: string, userAgent: string): string {
  let hash = 0;
  const str = `${ip}|${userAgent}`;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0;
  }
  return Math.abs(hash).toString(36);
}

export function avatarGradient(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = seed.charCodeAt(i) + ((hash << 5) - hash);
  }
  const h1 = Math.abs(hash % 360);
  const h2 = (h1 + 40) % 360;
  return `linear-gradient(135deg, hsl(${h1}, 70%, 45%), hsl(${h2}, 80%, 35%))`;
}
