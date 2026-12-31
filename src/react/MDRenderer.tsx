import { useContext } from "react";
import type { FootnoteDefinition } from "mdast";
import {
  ComponentContext,
  NodeRenderer,
  type ComponentRegistry,
} from "./NodeRenderer.tsx";
import { defaultComponents } from "./registry.tsx";
import { FootnoteContext } from "./contexts/FootnoteContext.tsx";

/**
 * Entry point for rendering an MDAST tree.
 *
 * Props:
 *   node        — The MDAST root (or any sub-node) to render.
 *   components  — Optional overrides merged on top of the default registry.
 *                 Only the keys you provide are replaced; the rest stay as defaults.
 *
 * Example — swap out just the Heading renderer:
 *
 *   <MDRenderer node={ast} components={{ heading: MyHeading }} />
 */
export function MDRenderer({
  node,
  components: overrides,
}: {
  node: import("mdast").Root;
  components?: Partial<ComponentRegistry>;
}) {
  const parentComponents = useContext(ComponentContext);

  // Merge: defaults < parent context < caller overrides.
  // Cast needed because each registry value is typed with a specific node subtype
  // rather than the generic Nodes union — safe because NodeRenderer dispatches on
  // node.type before calling the component.
  const components = {
    ...defaultComponents,
    ...parentComponents,
    ...(overrides ?? {}),
  } as ComponentRegistry;

  const footnotes = node.children.filter(
    (x): x is FootnoteDefinition => x.type === "footnoteDefinition",
  );
  const nodeNoFootnotes = {
    ...node,
    children: node.children.filter((x) => x.type !== "footnoteDefinition"),
  };

  return (
    <ComponentContext.Provider value={components}>
      <FootnoteContext.Provider value={footnotes}>
        <NodeRenderer node={nodeNoFootnotes} />
      </FootnoteContext.Provider>
    </ComponentContext.Provider>
  );
}
