import { useFootnotes } from "../contexts/FootnoteContext.tsx";
import { NodeRenderer } from "../NodeRenderer.tsx";

export function FootnoteReference({
  node,
}: {
  node: import("mdast").FootnoteReference;
}) {
  const footnote = useFootnotes()[node.identifier];

  // A footnoteDefinition's children are paragraph nodes. Rendering them via
  // NodeRenderer would produce <p> tags, which are invalid inside the <p> that
  // contains this inline component. Instead, flatten one level: collect the
  // inline children of every paragraph and render them directly.
  const paragraphs = footnote?.children ?? [];
  const inlineParagraphs = paragraphs.map((para) =>
    para.type === "paragraph" ? para.children : [para],
  );

  return (
    <span className="FootnoteReference">
      <span className="FootnoteReference-content">
        {inlineParagraphs.map((children, pi) => (
          <span key={pi} className="FootnoteReference-paragraph">
            {pi > 0 && <br />}
            {children.map((child, ci) => (
              <NodeRenderer key={ci} node={child} />
            ))}
          </span>
        ))}
      </span>
    </span>
  );
}
