import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, relative, extname } from "node:path";
import { imageSize } from "image-size";
import type { ResolvedConfig } from "../config.ts";
import { contentRoot } from "./content.ts";

const IMAGE_EXTENSIONS = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".gif",
  ".avif",
  ".bmp",
  ".tiff",
  ".tif",
]);

/**
 * Scans the content (public/) directory and returns a map of
 * URL path → { width, height } for every image found.
 *
 * Called from Server Components at build time.
 */
export function getImageDimensions(
  config: Pick<ResolvedConfig, "contentDir" | "pathPrefix">,
) {
  const publicDir = contentRoot(config);
  const result: Record<string, { width: number; height: number }> = {};

  function scan(dir: string) {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const fullPath = join(dir, entry.name);
      if (entry.isDirectory()) {
        scan(fullPath);
      } else if (IMAGE_EXTENSIONS.has(extname(entry.name).toLowerCase())) {
        try {
          const buffer = readFileSync(fullPath);
          const { width, height } = imageSize(buffer);
          const urlPath =
            config.pathPrefix +
            "/" +
            relative(publicDir, fullPath).replace(/\\/g, "/");
          result[urlPath] = { width, height };
        } catch {
          // skip images whose headers can't be parsed
        }
      }
    }
  }

  if (existsSync(publicDir)) scan(publicDir);
  return result;
}
