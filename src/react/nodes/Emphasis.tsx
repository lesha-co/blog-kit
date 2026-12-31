import { NodeRenderer } from "../NodeRenderer.tsx";

/** Renders *italic* text. */
export function Emphasis({ node }: { node: import("mdast").Emphasis }) {
  return (
    <em>
      {node.children.map((child, i) => (
        <NodeRenderer key={i} node={child} />
      ))}
    </em>
  );
}
