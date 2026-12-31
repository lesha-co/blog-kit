import type { Heading, Link, Nodes, Parents, Text } from "mdast";
import type { AST } from "./parser.ts";
import { buildId } from "./slug.ts";

/**
 * Obsidian-style wiki link to a heading, same-document or cross-document.
 * Obsidian uses a leading `#` to mean "a heading in the current note", and
 * `page#heading` to mean "a heading in another note":
 *
 *   [[#Heading text]]                        → <a href="#Heading-text">Heading text</a>
 *   [[#Heading text|Custom label]]           → <a href="#Heading-text">Custom label</a>
 *   [[other-page#Heading text]]              → <a href="/other-page#Heading-text">Heading text</a>
 *   [[other-page#Heading text|Custom label]] → <a href="/other-page#Heading-text">Custom label</a>
 *
 * remark-parse has no notion of `[[...]]` — it's left as plain text inside
 * a `text` node — so this walks the tree after parsing and splits any
 * matching `text` node into a run of `text` + `link` nodes. The generated
 * `link` node is a completely normal MDAST link, so it's rendered by the
 * existing Link component with no changes needed there (it already treats
 * `#`-prefixed urls as same-page anchors).
 *
 * Note: only same-document targets are validated against the real headings
 * of the current file (`headingIds`). Cross-document targets can't be
 * checked here since this function only ever sees one document's AST, so
 * `page` and the heading id are trusted as typed.
 */
const WIKI_LINK_RE = /\[\[([^\]|#]*)#([^\]|]+)(?:\|([^\]]+))?\]\]/g;

export function transformWikiLinks(ast: AST, linkPrefix = ""): void {
  const headingIds = new Set(collectHeadingIds(ast));
  visit(ast, headingIds, linkPrefix);
}

function collectHeadingIds(ast: AST): string[] {
  return ast.children
    .filter((node): node is Heading => node.type === "heading")
    .map((node) => {
      const first = node.children[0];
      return first?.type === "text" ? buildId(first.value) : undefined;
    })
    .filter((id): id is string => Boolean(id));
}

function visit(node: Nodes, headingIds: Set<string>, linkPrefix: string): void {
  if (!("children" in node)) return;
  const parent = node as Parents;
  const children: (Text | Link)[] = [];

  for (const child of parent.children) {
    if (child.type === "text") {
      children.push(...splitWikiLinks(child, headingIds, linkPrefix));
    } else {
      visit(child, headingIds, linkPrefix);
      children.push(child as never);
    }
  }

  parent.children = children as Parents["children"];
}

function splitWikiLinks(
  node: Text,
  headingIds: Set<string>,
  linkPrefix: string,
): (Text | Link)[] {
  const { value } = node;
  if (!value.includes("[[")) return [node];

  const result: (Text | Link)[] = [];
  let lastIndex = 0;

  for (const match of value.matchAll(WIKI_LINK_RE)) {
    const [full, rawPage, rawHeading, rawAlias] = match;
    const index = match.index ?? 0;

    if (index > lastIndex) {
      result.push({ type: "text", value: value.slice(lastIndex, index) });
    }

    const page = rawPage.trim();
    const heading = rawHeading.trim();
    const label = (rawAlias ?? heading).trim();
    const id = buildId(heading);
    const isCrossDocument = page.length > 0;
    const url = isCrossDocument ? `${linkPrefix}/${page}#${id}` : `#${id}`;

    if (!isCrossDocument && !headingIds.has(id)) {
      console.warn(
        `[wikiLinks] "[[#${heading}]]" doesn't match any heading in this document (looked for id "#${id}").`,
      );
    }

    result.push({
      type: "link",
      url,
      children: [{ type: "text", value: label }],
    });

    lastIndex = index + full.length;
  }

  if (result.length === 0) return [node];

  if (lastIndex < value.length) {
    result.push({ type: "text", value: value.slice(lastIndex) });
  }

  return result;
}
