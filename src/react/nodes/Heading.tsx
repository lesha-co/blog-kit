import { NodeRenderer } from "../NodeRenderer.tsx";
import { buildId } from "../TOC.tsx";

/**
 * Renders ATX headings (# … ######).
 *
 * node.depth — 1–6, maps directly to h1–h6.
 *
 * Customize: change the tag, add ids, anchor links, styles, etc.
 */
export function Heading({ node }: { node: import("mdast").Heading }) {
  const Tag = `h${node.depth + 1}` as "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
  const _id = (node.children[0] as import("mdast").Text).value;
  const id = buildId(_id);
  return (
    <Tag id={id}>
      {node.children.map((child, i) => (
        <NodeRenderer key={i} node={child} />
      ))}
    </Tag>
  );
}
