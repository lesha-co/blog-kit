import { NodeRenderer } from "../NodeRenderer.tsx";

/** Renders a paragraph block. */
export function Paragraph({ node }: { node: import("mdast").Paragraph }) {
  return (
    <p className="my-3">
      {node.children.map((child, i) => (
        <NodeRenderer key={i} node={child} />
      ))}
    </p>
  );
}
