import { NodeRenderer } from "../NodeRenderer.tsx";

/**
 * Renders ordered and unordered lists.
 *
 * node.ordered — true → <ol>, false → <ul>
 * node.start   — starting number for ordered lists
 */
export function List({ node }: { node: import("mdast").List }) {
  const Tag = node.ordered ? "ol" : "ul";
  return (
    <Tag start={node.ordered ? (node.start ?? 1) : undefined}>
      {node.children.map((child, i) => (
        <NodeRenderer key={i} node={child} />
      ))}
    </Tag>
  );
}
