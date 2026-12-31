import type { Nodes, Parents, Image } from "mdast";
import type { AST } from "./parser.ts";

/**
 * Walks the MDAST and attaches resolved URL and native image dimensions
 * to every `image` node. This lets Image.tsx be a pure (hook-free)
 * component that reads everything it needs directly from `node.data`.
 *
 * @param slug - page slug, e.g. "happy-marriage"
 * @param imageDimensions - map of URL path → { width, height }
 * @param pathPrefix - URL prefix of the blog ("" or "/<basePath>")
 */
export function enrichImageNodes(
  ast: AST,
  slug: string,
  imageDimensions: Record<string, { width: number; height: number }>,
  pathPrefix = "",
) {
  visitImages(ast, (node) => {
    const { url } = node;
    const resolvedUrl =
      url.startsWith("/") || url.startsWith("http")
        ? url
        : `${pathPrefix}/${slug}/${url}`;
    const dims = imageDimensions[resolvedUrl];
    node.data ??= {};
    node.data.resolvedUrl = resolvedUrl;
    node.data.nativeWidth = dims?.width;
    node.data.nativeHeight = dims?.height;
  });
}

function visitImages(node: Nodes, fn: (node: Image) => void): void {
  if (node.type === "image") fn(node);
  const children = "children" in node ? (node as Parents).children : [];
  for (const child of children) visitImages(child, fn);
}
