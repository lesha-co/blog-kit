/**
 * Renders raw HTML nodes.
 *
 * Raw HTML is injected with dangerouslySetInnerHTML.
 * Remove or sanitize this component if you do not trust the markdown source.
 */
export function Html({ node }: { node: import("mdast").Html }) {
  return <span dangerouslySetInnerHTML={{ __html: node.value }} />;
}
