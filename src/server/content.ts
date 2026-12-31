import { readFileSync, existsSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { parseMarkdown, type AST } from "../core/parser.ts";
import { getProperty } from "../core/yaml.ts";
import type { ResolvedConfig } from "../config.ts";

type ContentConfig = Pick<
  ResolvedConfig,
  "contentDir" | "articleFilename" | "pathPrefix"
>;

export function contentRoot(
  config: Pick<ResolvedConfig, "contentDir">,
): string {
  return resolve(process.cwd(), config.contentDir);
}

/**
 * Finds every article, returning its slug (the path of its directory,
 * relative to `contentDir`). Each article lives at
 * `<contentDir>/<slug>/<articleFilename>`.
 */
export function getMdSlugs(config: ContentConfig): string[] {
  const dir = contentRoot(config);
  if (!existsSync(dir)) return [];
  return (readdirSync(dir, { recursive: true }) as string[])
    .map((f) => f.replace(/\\/g, "/"))
    .filter((f) => f.endsWith(`/${config.articleFilename}`))
    .map((f) => f.slice(0, -(config.articleFilename.length + 1)));
}

export function getAST(config: ContentConfig, slug: string): AST | null {
  const path = join(contentRoot(config), slug, config.articleFilename);
  if (!existsSync(path)) return null;
  return parseMarkdown(readFileSync(path, "utf-8"), config.pathPrefix);
}

export type ArticleSummary = {
  slug: string;
  title: string;
  tags: string[];
  description: string;
};

export function getPublishedArticles(config: ContentConfig): ArticleSummary[] {
  return getMdSlugs(config)
    .map((slug) => {
      const ast = getAST(config, slug);
      if (!ast || getProperty(ast, "hidden")) return null;
      const title = getProperty(ast, "title") ?? slug;
      const description = getProperty(ast, "description") ?? "";
      const tags = getProperty(ast, "tags") ?? [];
      return { slug, title, tags, description };
    })
    .filter((x) => x !== null);
}
