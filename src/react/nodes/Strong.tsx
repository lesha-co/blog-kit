import { NodeRenderer } from "../NodeRenderer.tsx";

/** Renders **bold** text. */
export function Strong({ node }: { node: import("mdast").Strong }) {
  return (
    <strong>
      {node.children.map((child, i) => (
        <NodeRenderer key={i} node={child} />
      ))}
    </strong>
  );
}
