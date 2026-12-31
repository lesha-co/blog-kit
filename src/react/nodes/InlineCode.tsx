/** Renders `inline code` spans. */
export function InlineCode({ node }: { node: import("mdast").InlineCode }) {
  return <code>{node.value}</code>;
}
