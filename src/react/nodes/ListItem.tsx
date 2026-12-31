import { NodeRenderer } from "../NodeRenderer.tsx";

/**
 * Renders a list item.
 *
 * node.checked — null (regular), true (checked task), false (unchecked task)
 */
export function ListItem({ node }: { node: import("mdast").ListItem }) {
  const isTask = node.checked !== null && node.checked !== undefined;

  return (
    <li>
      {isTask && (
        <input
          type="checkbox"
          checked={node.checked ?? undefined}
          readOnly
          style={{ marginRight: 6 }}
        />
      )}
      {node.children.map((child, i) => (
        <NodeRenderer key={i} node={child} />
      ))}
    </li>
  );
}
