/**
 * Renders a fenced code block.
 *
 * node.lang  — language identifier (e.g. "js", "python"), may be null
 * node.meta  — any extra info string after the language
 * node.value — raw code text
 */

export function Code({ node }: { node: import("mdast").Code }) {
  return (
    <pre>
      <code className={node.lang ? `language-${node.lang}` : undefined}>
        {node.value}
      </code>
    </pre>
  );
}
