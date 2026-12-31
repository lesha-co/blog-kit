/** Renders a plain text leaf node. */
export function Text({ node }: { node: import("mdast").Text }) {
  return <>{node.value}</>;
}
