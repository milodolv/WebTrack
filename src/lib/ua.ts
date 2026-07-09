import { UAParser } from "ua-parser-js";

export interface ParsedUA {
  deviceType: string;
  browser: string;
  os: string;
}

export function parseUserAgent(ua: string): ParsedUA {
  const parser = new UAParser(ua);
  const result = parser.getResult();

  const type = result.device.type;
  let deviceType = "desktop";
  if (type === "mobile") deviceType = "mobile";
  else if (type === "tablet") deviceType = "tablet";

  return {
    deviceType,
    browser: result.browser.name || "Unknown",
    os: result.os.name || "Unknown",
  };
}
