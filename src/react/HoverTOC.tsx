import { Arrow } from "./icons/Arrow.tsx";
import { PictureSwitch } from "./nodes/PictureSwitch.tsx";
import { TOC } from "./TOC.tsx";
import type { AST } from "../core/parser.ts";
import { getProperty } from "../core/yaml.ts";
import clsx from "clsx";
import { useRef, useState } from "react";
import { useStrings } from "./contexts/StringsContext.tsx";

// Deliberately not <details>/<summary>: the browser auto-expands a closed
// <details> when its hidden content matches the native in-page search,
// which pops this TOC open unexpectedly. AnimatedCallout-style imperative
// height animation (shared with Blockquote.tsx) avoids that.
export const HoverTOC = ({ ast }: { ast: AST }) => {
  const isArticleNSFW = !!getProperty(ast, "nsfw");
  const strings = useStrings();

  const [open, setOpen] = useState(false);
  const bodyRef = useRef<HTMLDivElement>(null);

  // `.hover-toc__body` always has its final height (80dvh), even while
  // closed — it's `.hover-toc__body-wrapper` around it that clips via
  // height 0 -> 80dvh. This is called synchronously from the click handler
  // itself, *before* `setOpen` flips the class that starts the reveal
  // transition, so the scroll position is already correct before the
  // browser ever paints the opening panel.
  //
  // Deliberately NOT using `current.scrollIntoView()` here: it walks up
  // every scrollable ancestor, and `.hover-toc__body-wrapper` (overflow:
  // hidden, height 0 while closed) counts as one even though its visible
  // height is 0. Browsers can end up nudging *its* scrollTop too (trying
  // to "center" within a 0-height viewport), which then throws off the
  // visible slice once the wrapper's height animates open — compounding
  // with the correct scroll already set on the inner body. Computing and
  // setting scrollTop directly avoids touching any ancestor.
  const scrollToCurrent = () => {
    const body = bodyRef.current;
    if (!body) return;
    const current = body.querySelector<HTMLElement>('[data-current="true"]');
    if (!current) return;

    const bodyRect = body.getBoundingClientRect();
    const currentRect = current.getBoundingClientRect();
    const offsetWithinBody = currentRect.top - bodyRect.top + body.scrollTop;
    const target =
      offsetWithinBody - body.clientHeight / 2 + currentRect.height / 2;

    body.scrollTop = Math.max(0, target);
  };

  const toggleOpen = () => {
    if (!open) scrollToCurrent();
    setOpen(!open);
  };

  return (
    <div className={clsx("hover-toc", { "hover-toc-open": open })}>
      <div className="hover-toc__header">
        <div className="hover-toc__contents-button" onClick={toggleOpen}>
          <Arrow className="toc-arrow hover-toc-arrow text-(--accent-to-text-50) absolute right-full" />
          <span>{strings.contents}</span>
        </div>
        <div className="hover-toc__nsfw-button">
          {isArticleNSFW && <PictureSwitch />}
        </div>
      </div>
      <div className="hover-toc__body-wrapper">
        <div
          ref={bodyRef}
          onClick={(e) => {
            if ((e.target as HTMLElement).closest("a")) {
              setOpen(false);
            }
          }}
          className="hover-toc__body"
        >
          <TOC ast={ast} alwaysOpen={true} />
        </div>
      </div>
    </div>
  );
};
