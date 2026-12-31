import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import remarkFrontmatter from "remark-frontmatter";
import { parse as parseYaml } from "yaml";
import { transformWikiLinks } from "./wikiLinks.ts";

export type AST = import("mdast").Root;
/**
 * Parse a Markdown string into an MDAST (Markdown Abstract Syntax Tree).
 *
 * Spec: https://github.com/syntax-tree/mdast
 *
 * Enabled extensions:
 *   - remark-gfm:          tables, strikethrough, task lists, auto-links
 *   - remark-frontmatter:  YAML `---` front-matter block → `{ type: 'yaml', value }` node
 *
 * Post-processing:
 *   - wiki-style links to headings, `[[Heading]]` / `[[Heading|label]]`, are
 *     rewritten into normal `link` nodes pointing at `#heading-id`
 *     (see wikiLinks.ts).
 *
 * @param {string} markdown  Raw markdown text
 * @param {string} linkPrefix  URL prefix for cross-document wiki links ("" or "/<basePath>")
 * @returns {import('mdast').Root}  MDAST root node
 */
export function parseMarkdown(markdown: string, linkPrefix = ""): AST {
  const tree = unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkFrontmatter)
    .parse(markdown);

  const yaml = tree.children.find((node) => node.type === "yaml");
  if (yaml) yaml.data = { parsedValue: parseYaml(yaml.value) };

  transformWikiLinks(tree, linkPrefix);

  return tree;
}
