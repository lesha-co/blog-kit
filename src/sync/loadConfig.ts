import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import type { BlogConfig } from "../config.ts";

export const NEXT_CONFIG_FILENAMES = [
  "next.config.ts",
  "next.config.mts",
  "next.config.mjs",
  "next.config.js",
];

/** Property withBlogKit() attaches to the function it returns, so the CLI can read the blog config back. */
export const BLOG_CONFIG_KEY = "blogKitConfig";

export function findNextConfig(root = process.cwd()): string | null {
  for (const name of NEXT_CONFIG_FILENAMES) {
    const file = path.join(root, name);
    if (fs.existsSync(file)) return file;
  }
  return null;
}

/**
 * Loads the blog config for the CLI by importing next.config.* and reading
 * it off the `withBlogKit(...)` default export. TypeScript configs rely on
 * Node's built-in type stripping (Node >= 22.18).
 */
export async function loadConfig(root = process.cwd()): Promise<BlogConfig> {
  const file = findNextConfig(root);
  if (!file) {
    throw new Error(
      `[blog-kit] No next.config.* found in ${root}. Run \`npx blog-kit sync\` to create one.`,
    );
  }
  const mod = await import(pathToFileURL(file).href);
  const config = mod.default?.[BLOG_CONFIG_KEY] as BlogConfig | undefined;
  if (!config) {
    throw new Error(
      `[blog-kit] ${path.basename(file)} must \`export default withBlogKit({ ...blog config }, { ...next config })\`.`,
    );
  }
  return config;
}
