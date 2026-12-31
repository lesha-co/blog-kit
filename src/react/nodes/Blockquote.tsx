import { ReactNode, useRef } from "react";
import { NodeRenderer } from "../NodeRenderer.tsx";
import { Arrow } from "../icons/Arrow.tsx";
import type {
  Blockquote as BlockquoteNode,
  PhrasingContent,
  RootContent,
} from "mdast";

// Matches the first line of a callout: [!type], [!type]-, or [!type]+, with optional title
const CALLOUT_HEADER_RE = /^\[!(\w+)\]([+-])?(?:[ \t]+(.*))?$/;

type CalloutInfo = {
  type: string;
  title: string;
  collapsible: boolean;
  collapsed: boolean;
  contentNodes: RootContent[];
};

/**
 * Detects Obsidian callout syntax inside a blockquote node.
 *
 * Format:  > [!type][+-]? Optional title
 *          > Body content …
 *
 * Returns null for plain blockquotes.
 */
function parseCallout(node: BlockquoteNode): CalloutInfo | null {
  const firstPara = node.children[0];
  if (!firstPara || firstPara.type !== "paragraph") return null;

  const firstText = firstPara.children[0];
  if (!firstText || firstText.type !== "text") return null;

  // The callout header is always the first line of the opening text node.
  const newlineIdx = firstText.value.indexOf("\n");
  const headerLine =
    newlineIdx === -1 ? firstText.value : firstText.value.slice(0, newlineIdx);
  const afterHeader =
    newlineIdx === -1 ? null : firstText.value.slice(newlineIdx + 1);

  const match = headerLine.match(CALLOUT_HEADER_RE);
  if (!match) return null;

  const [, type, modifier, title = ""] = match;
  // '-' = collapsed by default, '+' or absent = expanded
  const collapsed = modifier === "-";
  // '-' and '+' both make it collapsible; no modifier = static (always open)
  const collapsible = modifier === "-" || modifier === "+";

  // Rebuild the first paragraph without the header line, preserving remaining
  // inline children (e.g. bold/italic nodes that follow the header text).
  const restInlines: PhrasingContent[] = [];
  if (afterHeader) restInlines.push({ ...firstText, value: afterHeader });
  restInlines.push(...firstPara.children.slice(1));

  const contentNodes: RootContent[] = [
    ...(restInlines.length > 0
      ? [{ ...firstPara, children: restInlines }]
      : []),
    ...node.children.slice(1),
  ];

  return { type, title, collapsible, collapsed, contentNodes };
}

/**
 * Shared imperative logic for a collapsible container with an animated
 * height transition. Uses direct DOM manipulation so the height can animate
 * between 0 and the element's natural scrollHeight without needing a fixed
 * max-height, and so toggling never forces a React re-render.
 *
 * Exported so other components (e.g. HoverTOC) can reuse the same
 * collapse/expand behavior without relying on <details>/<summary>, which the
 * browser auto-expands during native in-page search.
 */
export function useAnimatedCollapse(initialOpen: boolean) {
  const containerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const isOpenRef = useRef(initialOpen);

  function open() {
    const content = contentRef.current;
    if (!content || isOpenRef.current) return;
    // Opening: 0 → scrollHeight
    isOpenRef.current = true;
    containerRef.current?.classList.add("is-open");
    headerRef.current?.classList.add("is-open");
    content.style.overflow = "hidden";
    content.style.height = "0px";
    void content.offsetHeight; // force reflow so the transition fires
    content.style.height = content.scrollHeight + "px";
  }

  function close() {
    const content = contentRef.current;
    if (!content || !isOpenRef.current) return;
    // Closing: scrollHeight → 0
    isOpenRef.current = false;
    containerRef.current?.classList.remove("is-open");
    headerRef.current?.classList.remove("is-open");
    content.style.height = content.scrollHeight + "px";
    content.style.overflow = "hidden";
    void content.offsetHeight; // force reflow
    content.style.height = "0px";
  }

  function toggle() {
    if (isOpenRef.current) close();
    else open();
  }

  function onTransitionEnd() {
    const content = contentRef.current;
    if (!content) return;
    if (isOpenRef.current) {
      // After opening: release the fixed height so the content can reflow freely.
      content.style.height = "auto";
      content.style.overflow = "";
    }
  }

  return {
    containerRef,
    contentRef,
    headerRef,
    isOpenRef,
    open,
    close,
    toggle,
    onTransitionEnd,
  };
}

/**
 * Collapsible callout with an animated height transition.
 */
function AnimatedCallout({
  open: initialOpen,
  className,
  title,
  children,
}: {
  open: boolean;
  className: string;
  title: string;
  children: React.ReactNode;
}) {
  const { containerRef, contentRef, headerRef, toggle, onTransitionEnd } =
    useAnimatedCollapse(initialOpen);

  return (
    <div
      ref={containerRef}
      className={`${className}${initialOpen ? " is-open" : ""}`}
    >
      <div
        ref={headerRef}
        className={`callout-title callout-title--collapsible${
          initialOpen ? " is-open" : ""
        }`}
        onClick={toggle}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            toggle();
          }
        }}
      >
        {title}
        <Arrow className="callout-arrow" />
      </div>
      <div
        ref={contentRef}
        style={{
          transition: "height 0.25s ease",
          ...(initialOpen ? {} : { height: "0px", overflow: "hidden" }),
        }}
        onTransitionEnd={onTransitionEnd}
      >
        {children}
      </div>
    </div>
  );
}

export function BlockquoteInternal({
  collapsed,
  collapsible,
  body,
  title,
  type,
}: {
  collapsed: boolean;
  collapsible: boolean;
  body: ReactNode;
  title: string;
  type: string;
}) {
  const typeClass = `callout-${type.toLowerCase()}`;
  // Fall back to the type name when no title was provided.

  if (collapsible) {
    return (
      <AnimatedCallout
        open={!collapsed}
        className={`callout ${typeClass}`}
        title={title}
      >
        <div className="callout-content">{body}</div>
      </AnimatedCallout>
    );
  }

  return (
    <div className={`callout ${typeClass} is-open`}>
      <div className="callout-title">{title}</div>
      <div className="callout-content">{body}</div>
    </div>
  );
}

/** Renders > blockquotes, with Obsidian callout support. */
export function Blockquote({ node }: { node: BlockquoteNode }) {
  const callout = parseCallout(node);

  if (callout) {
    const { type, title, collapsible, collapsed, contentNodes } = callout;
    return (
      <BlockquoteInternal
        type={type}
        title={title}
        body={
          <>
            {contentNodes.map((child, i) => (
              <NodeRenderer key={i} node={child} />
            ))}
          </>
        }
        collapsible={collapsible}
        collapsed={collapsed}
      />
    );
  }

  return <p>Failed to render blockquote</p>;
}
