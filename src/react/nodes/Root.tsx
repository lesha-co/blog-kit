import { NodeRenderer } from "../NodeRenderer.tsx";

/** Renders the top-level document root — a plain fragment of block children. */
export function Root({ node }: { node: import("mdast").Root }) {
  return (
    <>
      {node.children.map((child, i) => (
        <NodeRenderer key={i} node={child} />
      ))}
    </>
  );
}
