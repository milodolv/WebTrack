import { UAParser } from "ua-parser-js";

export interface ParsedUA {
  device: string;
  browser: string;
  os: string;
}

export function parseUserAgent(ua: string): ParsedUA {
  const parser = new UAParser(ua);
  const result = parser.getResult();

  const deviceType = result.device.type;
  let device = "Desktop";
  if (deviceType === "mobile") device = "Mobile";
  else if (deviceType === "tablet") device = "Tablet";

  return {
    device,
    browser: result.browser.name || "Unknown",
    os: result.os.name || "Unknown",
  };
}
