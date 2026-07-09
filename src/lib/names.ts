const ADJECTIVES = [
  "Gorgeous", "Swift", "Silent", "Brave", "Clever", "Lucky", "Mighty", "Noble",
  "Radiant", "Cosmic", "Electric", "Golden", "Mystic", "Stellar", "Bold", "Calm",
  "Daring", "Eager", "Fierce", "Gentle", "Happy", "Icy", "Jolly", "Keen", "Lively",
  "Merry", "Nimble", "Proud", "Quick", "Royal", "Sharp", "Tender", "Unique", "Vivid",
  "Warm", "Young", "Zesty", "Amber", "Bright", "Crimson", "Dusky", "Emerald", "Frosty",
  "Glowing", "Hazy", "Indigo", "Jade", "Kind", "Lunar",
];

const ANIMALS = [
  "Wolf", "Falcon", "Tiger", "Dolphin", "Eagle", "Panther", "Fox", "Hawk", "Bear",
  "Lynx", "Owl", "Raven", "Phoenix", "Dragon", "Leopard", "Otter", "Badger", "Crane",
  "Heron", "Moose", "Bison", "Cobra", "Gecko", "Ibis", "Jaguar", "Koala", "Llama",
  "Mantis", "Newt", "Orca", "Panda", "Quail", "Robin", "Seal", "Toucan", "Urchin",
  "Viper", "Walrus", "Yak", "Zebra", "Antelope", "Beaver", "Cheetah", "Dingo",
  "Elk", "Finch", "Gazelle", "Hare", "Impala", "Jackal",
];

export function generatePseudonym(): string {
  const adj = ADJECTIVES[Math.floor(Math.random() * ADJECTIVES.length)];
  const animal = ANIMALS[Math.floor(Math.random() * ANIMALS.length)];
  return `${adj} ${animal}`;
}

export function avatarSeedFromId(visitorId: string): string {
  let hash = 0;
  for (let i = 0; i < visitorId.length; i++) {
    hash = visitorId.charCodeAt(i) + ((hash << 5) - hash);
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

export function generateApiKey(): string {
  const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
  let id = "";
  for (let i = 0; i < 24; i++) {
    id += chars[Math.floor(Math.random() * chars.length)];
  }
  return `wt_live_${id}`;
}
