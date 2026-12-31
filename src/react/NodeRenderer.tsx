import { createContext, useContext } from "react";
import type { Nodes, Parents } from "mdast";

export type ComponentRegistry = Record<
  string,
  React.ComponentType<{ node: Nodes }>
>;

/**
 * React context that holds the active component registry.
 * Populated by <MDRenderer>; consumed by every node component.
 */
export const ComponentContext = createContext<ComponentRegistry>({});

/**
 * Returns the current component registry from context.
 * Use this inside custom node components when you need to render child nodes.
 */
export function useComponents(): ComponentRegistry {
  return useContext(ComponentContext);
}

/**
 * Recursively renders a single MDAST node using the registry from context.
 *
 * - If a component exists in the registry for `node.type`, it is rendered.
 * - Otherwise children are rendered as a plain fragment (graceful fallback).
 * - Leaf nodes with no children and no matching component render nothing.
 */
export function NodeRenderer({ node }: { node: Nodes }) {
  const components = useContext(ComponentContext);

  if (!node) return null;

  const Component = components[node.type];

  if (Component) {
    return <Component node={node} />;
  }

  // Graceful fallback: pass through children of unknown block nodes.
  if ("children" in node) {
    const { children } = node as Parents;
    if (children.length) {
      return (
        <>
          {children.map((child, i) => (
            <NodeRenderer key={i} node={child} />
          ))}
        </>
      );
    }
  }

  return null;
}
