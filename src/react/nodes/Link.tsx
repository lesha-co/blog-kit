import clsx from "clsx";
import { NodeRenderer } from "../NodeRenderer.tsx";

/**
 * Renders a hyperlink.
 *
 * node.url   — href
 * node.title — optional title attribute
 */
export function Link({ node }: { node: import("mdast").Link }) {
  const isHeading = node.url.startsWith("#");
  // const title = isHeading ? node.url.slice(1) : node.title;
  return (
    <>

    <a
      href={node.url}
      title={node.title ?? undefined}
      target={isHeading ? "_self" : "_blank"}
      rel="noreferrer"
    >
      {node.children.map((child, i) => (
        <NodeRenderer key={i} node={child} />
      ))}

      </a>
      {/*{isHeading && <span className={
        clsx("border-x-2", "border-accent")
      }>{title}</span>}*/}
    </>
  );
}
