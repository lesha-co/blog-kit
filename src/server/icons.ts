import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { ResolvedConfig } from "../config.ts";
import { contentRoot } from "./content.ts";

type IconConfig = Pick<ResolvedConfig, "contentDir" | "logo" | "basePath">;

/** The logo SVG source, or null when the blog has no `logo` configured. */
export function readLogoSvg(config: IconConfig): string | null {
  if (!config.logo) return null;
  return readFileSync(join(contentRoot(config), config.logo), "utf8");
}

/**
 * Cache-busting hash for the generated favicon / apple-touch-icon.
 *
 * Derived from the logo's content rather than a build timestamp: Next.js
 * evaluates config and pages in several worker processes, and they all must
 * agree on the filename without sharing state.
 */
export function getIconHash(config: IconConfig): string | null {
  const svg = readLogoSvg(config);
  if (svg === null) return null;
  return createHash("sha256").update(svg).digest("hex").slice(0, 12);
}

// Favicons belong to the host site when the blog is mounted under a basePath.
export function getAppleTouchIconPath(config: IconConfig): string | null {
  if (config.basePath) return null;
  const hash = getIconHash(config);
  return hash && `/apple-touch-icon.png?v=${hash}`;
}

export function getFaviconPath(config: IconConfig): string | null {
  if (config.basePath) return null;
  const hash = getIconHash(config);
  return hash && `/favicon/${hash}.png`;
}
