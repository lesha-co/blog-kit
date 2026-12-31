/**
 * Generates static image assets into `public/`:
 *
 *   public/og.png                    site-wide Open Graph image
 *   public/<slug>/og.png             per-article Open Graph image
 *   public/apple-touch-icon.png      180×180
 *   public/favicon/<hash>.png        256×256
 *
 * Runs on every `next dev` / `next build` (via withBlogKit) and from
 * `blog-kit assets`. Each output is keyed by a hash of everything that
 * affects it, stored in node_modules/.cache/blog-kit, so unchanged images
 * are not re-rendered.
 */

import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parse as parseYaml } from "yaml";
import type { ResolvedConfig } from "../config.ts";
import { contentRoot, getMdSlugs } from "../server/content.ts";
import { getIconHash, readLogoSvg } from "../server/icons.ts";
import { renderOgImage, type OgAssets } from "./og-image.ts";
import { renderPngIcon } from "./png-icon.ts";

const PACKAGE_ROOT = fileURLToPath(new URL("../../", import.meta.url));

function packageVersion(): string {
  const pkg = JSON.parse(
    fs.readFileSync(path.join(PACKAGE_ROOT, "package.json"), "utf8"),
  );
  return pkg.version;
}

function hashOf(...parts: (string | Buffer | null | undefined)[]): string {
  const h = createHash("sha256");
  for (const p of parts) h.update(p ?? "\0").update("\0");
  return h.digest("hex");
}

/** Write via a temp file + rename, so concurrent Next.js workers never see a half-written file. */
function writeAtomic(file: string, data: Buffer | string) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, data);
  fs.renameSync(tmp, file);
}

function readFrontmatter(file: string): Record<string, unknown> {
  const raw = fs.readFileSync(file, "utf-8");
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!match) return {};
  return parseYaml(match[1]) ?? {};
}

export async function generateAssets(
  config: ResolvedConfig,
  { log = console.log }: { log?: (msg: string) => void } = {},
): Promise<void> {
  const root = process.cwd();
  const publicDir = contentRoot(config);
  const cacheFile = path.join(root, "node_modules/.cache/blog-kit/assets.json");
  let cache: Record<string, string> = {};
  try {
    cache = JSON.parse(fs.readFileSync(cacheFile, "utf8"));
  } catch {
    // first run
  }

  const version = packageVersion();
  const logoSvg = readLogoSvg(config);
  const fontData = config.og.font
    ? fs.readFileSync(path.resolve(root, config.og.font))
    : null;
  const patternSvg = config.og.pattern
    ? fs.readFileSync(path.join(publicDir, config.og.pattern), "utf8")
    : null;
  const ogAssets: OgAssets = { fontData, logoSvg, patternSvg };
  const sharedOgHash = hashOf(version, logoSvg, fontData, patternSvg);

  let generated = 0;
  async function produce(
    outPath: string,
    key: string,
    render: () => Promise<Buffer>,
  ) {
    const rel = path.relative(root, outPath);
    if (cache[rel] === key && fs.existsSync(outPath)) return;
    writeAtomic(outPath, await render());
    cache[rel] = key;
    generated++;
    log(`[blog-kit] generated ${rel}`);
  }

  // Icons (only with a logo, and only when the blog owns the whole site)
  if (logoSvg !== null && !config.basePath) {
    const iconKey = hashOf(version, logoSvg);
    await produce(path.join(publicDir, "apple-touch-icon.png"), iconKey, () =>
      renderPngIcon({ svgContent: logoSvg, size: 180, innerScale: 0.75 }),
    );
    const faviconDir = path.join(publicDir, "favicon");
    const faviconName = `${getIconHash(config)}.png`;
    await produce(path.join(faviconDir, faviconName), iconKey, () =>
      renderPngIcon({ svgContent: logoSvg, size: 256, innerScale: 1 }),
    );
    for (const file of fs.readdirSync(faviconDir)) {
      if (file.endsWith(".png") && file !== faviconName) {
        fs.unlinkSync(path.join(faviconDir, file));
      }
    }
  }

  // OG images
  const expectedOg = new Set<string>();
  const rootOg = path.join(publicDir, "og.png");
  expectedOg.add(rootOg);
  await produce(
    rootOg,
    hashOf(sharedOgHash, config.siteName, config.description),
    () =>
      renderOgImage(
        { title: config.siteName, description: config.description },
        ogAssets,
      ),
  );

  for (const slug of getMdSlugs(config)) {
    const fm = readFrontmatter(
      path.join(publicDir, slug, config.articleFilename),
    );
    const title = (fm.title as string | undefined) || config.siteName;
    const description = (fm.description as string | undefined) ?? null;
    const rawAccent = (fm.accent as string | undefined) ?? null;
    const outPath = path.join(publicDir, slug, "og.png");
    expectedOg.add(outPath);
    await produce(
      outPath,
      hashOf(sharedOgHash, title, description, rawAccent),
      () => renderOgImage({ title, description, rawAccent }, ogAssets),
    );
  }

  removeStale(publicDir, expectedOg, root, log);

  if (generated > 0) {
    writeAtomic(cacheFile, JSON.stringify(cache, null, 2));
  }
}

/** Remove leftover og.png files of articles that were renamed or deleted. */
function removeStale(
  dir: string,
  expected: Set<string>,
  root: string,
  log: (msg: string) => void,
) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      removeStale(fullPath, expected, root, log);
    } else if (entry.name === "og.png" && !expected.has(fullPath)) {
      fs.unlinkSync(fullPath);
      log(`[blog-kit] removed stale ${path.relative(root, fullPath)}`);
    }
  }
}
