"use client";

interface ReferrerBrand {
  slug?: string;
  color?: string;
  label: string;
  fallback?: "direct" | "link" | "letter";
}

const BRANDS: Record<string, ReferrerBrand> = {
  direct: { label: "Direct", fallback: "direct" },
  google: { slug: "google", color: "4285F4", label: "Google" },
  tiktok: { slug: "tiktok", color: "000000", label: "TikTok" },
  instagram: { slug: "instagram", color: "E4405F", label: "Instagram" },
  facebook: { slug: "facebook", color: "1877F2", label: "Facebook" },
  twitter: { slug: "x", color: "FFFFFF", label: "X" },
  x: { slug: "x", color: "FFFFFF", label: "X" },
  linkedin: { slug: "linkedin", color: "0A66C2", label: "LinkedIn" },
  youtube: { slug: "youtube", color: "FF0000", label: "YouTube" },
  chatgpt: { slug: "openai", color: "412991", label: "ChatGPT" },
  openai: { slug: "openai", color: "412991", label: "ChatGPT" },
  bing: { slug: "bing", color: "258FFA", label: "Bing" },
  yahoo: { slug: "yahoo", color: "6001D2", label: "Yahoo" },
  reddit: { slug: "reddit", color: "FF4500", label: "Reddit" },
  pinterest: { slug: "pinterest", color: "BD081C", label: "Pinterest" },
  snapchat: { slug: "snapchat", color: "FFFC00", label: "Snapchat" },
  whatsapp: { slug: "whatsapp", color: "25D366", label: "WhatsApp" },
  telegram: { slug: "telegram", color: "26A5E4", label: "Telegram" },
  discord: { slug: "discord", color: "5865F2", label: "Discord" },
  github: { slug: "github", color: "FFFFFF", label: "GitHub" },
  medium: { slug: "medium", color: "FFFFFF", label: "Medium" },
  producthunt: { slug: "producthunt", color: "DA552F", label: "Product Hunt" },
};

function resolveBrand(name: string): ReferrerBrand {
  const key = name.toLowerCase().trim();
  if (BRANDS[key]) return BRANDS[key];

  for (const [k, brand] of Object.entries(BRANDS)) {
    if (key.includes(k) || brand.label.toLowerCase() === key) return brand;
  }

  return { label: name, fallback: "letter" };
}

function DirectIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 text-trace-muted" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5z" strokeLinejoin="round" />
    </svg>
  );
}

function LinkIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 text-trace-muted" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" strokeLinecap="round" />
      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" strokeLinecap="round" />
    </svg>
  );
}

interface ReferrerLogoProps {
  name: string;
  size?: number;
  className?: string;
}

export function ReferrerLogo({ name, size = 28, className = "" }: ReferrerLogoProps) {
  const brand = resolveBrand(name);

  if (brand.fallback === "direct") {
    return (
      <span
        className={`flex shrink-0 items-center justify-center rounded-lg bg-trace-bg ${className}`}
        style={{ width: size, height: size }}
        title={name}
      >
        <DirectIcon />
      </span>
    );
  }

  if (brand.slug) {
    return (
      <span
        className={`flex shrink-0 items-center justify-center overflow-hidden rounded-lg bg-trace-bg ${className}`}
        style={{ width: size, height: size }}
        title={name}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`https://cdn.simpleicons.org/${brand.slug}/${brand.color || "9b8ff5"}`}
          alt={brand.label}
          width={size * 0.55}
          height={size * 0.55}
          className="object-contain"
          loading="lazy"
        />
      </span>
    );
  }

  const letter = (name[0] || "?").toUpperCase();
  return (
    <span
      className={`flex shrink-0 items-center justify-center rounded-lg bg-trace-accent/15 text-xs font-bold text-trace-accent ${className}`}
      style={{ width: size, height: size }}
      title={name}
    >
      {brand.fallback === "link" ? <LinkIcon /> : letter}
    </span>
  );
}

export function ReferrerName({ name }: { name: string }) {
  return (
    <span className="flex items-center gap-3">
      <ReferrerLogo name={name} />
      <span className="font-medium">{name}</span>
    </span>
  );
}
