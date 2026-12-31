function linearToSrgb(c: number): number {
  return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055;
}

function oklchToHex(l: number, c: number, h: number): string {
  // oklch → oklab
  const hRad = (h * Math.PI) / 180;
  const a = c * Math.cos(hRad);
  const b = c * Math.sin(hRad);

  // oklab → linear sRGB
  const l_ = l + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = l - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = l - 0.0894841775 * a - 1.291485548 * b;

  const lc = l_ ** 3;
  const mc = m_ ** 3;
  const sc = s_ ** 3;

  const rLin = 4.076741662 * lc - 3.307711591 * mc + 0.230969929 * sc;
  const gLin = -1.268438005 * lc + 2.609757401 * mc - 0.341319396 * sc;
  const bLin = -0.004196086 * lc - 0.703418615 * mc + 1.707614701 * sc;

  const toChannel = (v: number) =>
    Math.round(Math.max(0, Math.min(1, linearToSrgb(v))) * 255);

  const r = toChannel(rLin).toString(16).padStart(2, "0");
  const g = toChannel(gLin).toString(16).padStart(2, "0");
  const bv = toChannel(bLin).toString(16).padStart(2, "0");
  return `#${r}${g}${bv}`;
}

/**
 * Convert a CSS color to a Satori-safe value.
 * Satori doesn't support oklch(); this converts it to hex.
 * All other formats are passed through unchanged.
 */
export function toSatoriColor(color: string): string {
  const m = color
    .trim()
    .match(/^oklch\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)\s*\)$/);
  if (!m) return color;
  return oklchToHex(parseFloat(m[1]), parseFloat(m[2]), parseFloat(m[3]));
}

function parseRgb(color: string): [number, number, number] | null {
  const t = color.trim();
  if (/^#[0-9a-f]{6}$/i.test(t))
    return [
      parseInt(t.slice(1, 3), 16),
      parseInt(t.slice(3, 5), 16),
      parseInt(t.slice(5, 7), 16),
    ];
  if (/^#[0-9a-f]{3}$/i.test(t))
    return [
      parseInt(t[1] + t[1], 16),
      parseInt(t[2] + t[2], 16),
      parseInt(t[3] + t[3], 16),
    ];
  const keywords: Record<string, [number, number, number]> = {
    red: [255, 0, 0],
    green: [0, 128, 0],
    blue: [0, 0, 255],
    black: [0, 0, 0],
    white: [255, 255, 255],
  };
  return keywords[t.toLowerCase()] ?? null;
}

/**
 * Mix a Satori-safe color with an arbitrary RGB color.
 * t=0 → pure mixColor, t=1 → pure color.
 */
export function tintWithColor(
  color: string,
  mixColor: string,
  t: number,
): string {
  const rgb = parseRgb(color);
  const mixRgb = parseRgb(mixColor);
  if (!rgb || !mixRgb) return color;
  const mix = (c: number, m: number) =>
    Math.round(c * t + m * (1 - t))
      .toString(16)
      .padStart(2, "0");
  return `#${mix(rgb[0], mixRgb[0])}${mix(rgb[1], mixRgb[1])}${mix(rgb[2], mixRgb[2])}`;
}
