import { NodeRenderer } from "../NodeRenderer.tsx";

/** Renders ~~strikethrough~~ text (GFM extension). */
export function Delete({ node }: { node: import("mdast").Delete }) {
  return (
    <del>
      {node.children.map((child, i) => (
        <NodeRenderer key={i} node={child} />
      ))}
    </del>
  );
}
