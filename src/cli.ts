#!/usr/bin/env node
import { resolveConfig } from "./config.ts";
import { loadConfig } from "./sync/loadConfig.ts";
import { syncApp } from "./sync/syncApp.ts";
import { init } from "./sync/init.ts";
import { generateAssets } from "./assets/generate.ts";

const USAGE = `Usage: blog-kit <command>

Commands:
  sync     Scaffold a new blog (next.config, .npmrc, .gitignore, sample article)
           if needed, and (re)generate blog-kit's route files in app/.
  assets   Generate OG images and favicons into public/.

Both also run automatically on every \`next dev\` / \`next build\` via withBlogKit().`;

async function main() {
  const [command] = process.argv.slice(2);
  switch (command) {
    case "sync": {
      init();
      syncApp(await loadConfig());
      break;
    }
    case "assets": {
      await generateAssets(resolveConfig(await loadConfig()));
      break;
    }
    default:
      console.log(USAGE);
      process.exit(command && command !== "help" && command !== "--help" ? 1 : 0);
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
