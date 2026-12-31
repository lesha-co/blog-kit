import { createHash } from "node:crypto";
import type { NextConfig } from "next";
import { resolveConfig, type BlogConfig } from "./config.ts";
import { BLOG_CONFIG_KEY } from "./sync/loadConfig.ts";
import { syncApp } from "./sync/syncApp.ts";
import { generateAssets } from "./assets/generate.ts";

type NextConfigInput =
  | NextConfig
  | ((
      phase: string,
      ctx: { defaultConfig: NextConfig },
    ) => NextConfig | Promise<NextConfig>);

// Next.js evaluates next.config in its main process and again in worker
// processes, which inherit this env var. Keying it by the config's hash
// makes the work below run once per config, and again after an edit
// (next dev restarts itself when next.config changes).
const PREPARED_ENV = "BLOG_KIT_PREPARED";
const PREPARE_PHASES = new Set([
  "phase-development-server",
  "phase-production-build",
]);

/**
 *   // next.config.ts
 *   import { withBlogKit } from "blog-kit/config";
 *   export default withBlogKit(
 *     { baseUrl: "https://example.com", siteName: "…", description: "…", locale: "en_US" },
 *     { ...optional Next.js config },
 *   );
 *
 * On `next dev` / `next build` this regenerates blog-kit's files in `app/`
 * (including `app/blog-config.js`, a copy of `blogConfig` for the routes) and
 * the OG images / favicons in `public/`, then returns the Next.js config
 * (static export, unoptimized images) merged with your overrides.
 *
 * With `basePath` set, the blog is generated into `app/<basePath>/` of an
 * existing site and the Next.js config is returned unchanged.
 */
export function withBlogKit(
  blogConfig: BlogConfig,
  nextConfig: NextConfigInput = {},
) {
  const fn = async (
    phase: string,
    ctx: { defaultConfig: NextConfig },
  ): Promise<NextConfig> => {
    const key = createHash("sha256")
      .update(JSON.stringify(blogConfig))
      .digest("hex");
    if (PREPARE_PHASES.has(phase) && process.env[PREPARED_ENV] !== key) {
      process.env[PREPARED_ENV] = key;
      syncApp(blogConfig);
      await generateAssets(resolveConfig(blogConfig));
    }

    const user =
      typeof nextConfig === "function"
        ? await nextConfig(phase, ctx)
        : nextConfig;
    // Mounted under a basePath, the blog is a guest in someone else's site:
    // static export would break the host's dynamic routes, headers, redirects.
    if (resolveConfig(blogConfig).basePath) return user;
    return {
      output: "export",
      ...user,
      images: { unoptimized: true, ...user.images },
    };
  };
  return Object.assign(fn, { [BLOG_CONFIG_KEY]: blogConfig });
}
