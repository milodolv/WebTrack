import { createHash } from "crypto";

export interface GeoResult {
  country: string | null;
  city: string | null;
  lat: number | null;
  lng: number | null;
}

export async function resolveGeo(ip: string): Promise<GeoResult> {
  const fallback: GeoResult = { country: null, city: null, lat: null, lng: null };

  if (!ip || ip === "127.0.0.1" || ip === "::1" || ip.startsWith("192.168.")) {
    return { country: "Local", city: "Dev", lat: 48.8566, lng: 2.3522 };
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 2000);
    const res = await fetch(
      `http://ip-api.com/json/${ip}?fields=status,country,city,lat,lon`,
      { signal: controller.signal }
    );
    clearTimeout(timeout);

    if (!res.ok) return fallback;
    const data = await res.json();
    if (data.status !== "success") return fallback;

    return {
      country: data.country || null,
      city: data.city || null,
      lat: data.lat ?? null,
      lng: data.lon ?? null,
    };
  } catch {
    return fallback;
  }
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  const real = request.headers.get("x-real-ip");
  if (real) return real.trim();
  return "127.0.0.1";
}

export function fingerprintFromRequest(ip: string, userAgent: string): string {
  return createHash("sha256").update(`${ip}|${userAgent}`).digest("hex").slice(0, 16);
}
