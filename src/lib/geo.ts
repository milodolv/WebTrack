import { existsSync } from "fs";
import path from "path";

export interface GeoResult {
  country: string | null;
  countryCode: string | null;
  city: string | null;
  latitude: number | null;
  longitude: number | null;
}

const MMDB_PATH = path.join(process.cwd(), "data", "GeoLite2-City.mmdb");

let lookupPromise: Promise<((ip: string) => GeoResult) | null> | null = null;

async function getLookup(): Promise<((ip: string) => GeoResult) | null> {
  if (!existsSync(MMDB_PATH)) return null;
  if (!lookupPromise) {
    lookupPromise = (async () => {
      try {
        const maxmind = await import("maxmind");
        const reader = await maxmind.open(MMDB_PATH);
        return (ip: string): GeoResult => {
          const result = reader.get(ip) as {
            country?: { names?: { en?: string }; iso_code?: string };
            city?: { names?: { en?: string } };
            location?: { latitude?: number; longitude?: number };
          } | null;
          if (!result) {
            return { country: null, countryCode: null, city: null, latitude: null, longitude: null };
          }
          return {
            country: result.country?.names?.en ?? null,
            countryCode: result.country?.iso_code ?? null,
            city: result.city?.names?.en ?? null,
            latitude: result.location?.latitude ?? null,
            longitude: result.location?.longitude ?? null,
          };
        };
      } catch {
        return null;
      }
    })();
  }
  return lookupPromise;
}

const LOCAL_GEO: GeoResult = {
  country: "France",
  countryCode: "FR",
  city: "Paris",
  latitude: 48.8566,
  longitude: 2.3522,
};

export async function resolveGeo(ip: string): Promise<GeoResult> {
  const fallback: GeoResult = {
    country: null,
    countryCode: null,
    city: null,
    latitude: null,
    longitude: null,
  };

  if (!ip || ip === "127.0.0.1" || ip === "::1" || ip.startsWith("192.168.")) {
    return LOCAL_GEO;
  }

  const lookup = await getLookup();
  if (lookup) {
    try {
      return lookup(ip);
    } catch {
      return fallback;
    }
  }

  return fallback;
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  const real = request.headers.get("x-real-ip");
  if (real) return real.trim();
  return "127.0.0.1";
}
