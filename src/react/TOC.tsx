import { useState, useEffect } from "react";
import { Arrow } from "./icons/Arrow.tsx";
import { Dot } from "./icons/Dot.tsx";
import type { AST } from "../core/parser.ts";
import { buildId } from "../core/slug.ts";
import clsx from "clsx";

export { buildId };

type TOCItem = {
  depth: number;
  value: string;
  children: TOCItem[];
};

function getStack(acc: TOCItem[]): TOCItem[] {
  const last = acc.at(-1);
  if (last == undefined) return [];

  return [last, ...getStack(last.children)];
}

export function getHeadings(ast: AST, maxLevel = 6) {
  return ast.children
    .filter((x) => x.type == "heading")
    .filter((x) => x.depth <= maxLevel)
    .map((x) => ({
      depth: x.depth,
      value: (x.children[0] as import("mdast").Text).value,
    }));
}

function buildTOC(ast: AST): TOCItem[] {
  return getHeadings(ast).reduce<TOCItem[]>((acc, heading) => {
    if (acc.length === 0) {
      return [{ ...heading, children: [] as TOCItem[] }];
    }
    let inserted = false;
    const stack = getStack(acc).reverse();

    for (const item of stack) {
      if (item.depth < heading.depth) {
        item.children.push({ ...heading, children: [] as TOCItem[] });
        inserted = true;
        break;
      }
    }
    if (!inserted) {
      acc.push({ ...heading, children: [] as TOCItem[] });
    }
    return acc;
  }, []);
}

function containsAnyId(item: TOCItem, ids: Set<string>): boolean {
  if (ids.has(buildId(item.value))) return true;
  return item.children.some((child) => containsAnyId(child, ids));
}

function TOCItemRow({
  text,
  link,
  hasChildren,
  isCurrent,
}: {
  text: string;
  link: string;
  isCurrent: boolean;
  hasChildren?: boolean;
}) {
  return (
    <div
      data-current={isCurrent ? "true" : undefined}
      className={clsx(
        "flex flex-row items-start pe-2 ",
        "transition-[background-color] ease-in-out duration-100",
        "rounded-sm items-center",
        {
          "bg-(--accent-to-text-30)": isCurrent,
          "text-(--accent-to-text-50)": isCurrent,
        },
      )}
    >
      {hasChildren === true ? (
        <Arrow className="toc-arrow " />
      ) : (
        <Dot className="toc-dot " />
      )}

      <a className={"toc-link leading-(--level-shift)"} href={`#${link}`}>
        {text}
      </a>
    </div>
  );
}

function TOCItem({
  item,
  currentIds,
  alwaysOpen = true,
}: {
  item: TOCItem;
  currentIds: Set<string>;
  alwaysOpen?: boolean;
}) {
  const hasChildren = item.children.length > 0;
  const id = buildId(item.value);

  const open = alwaysOpen || containsAnyId(item, currentIds);

  return (
    <div>
      {hasChildren ? (
        <details open={open}>
          <summary>
            <TOCItemRow
              text={item.value}
              link={id}
              hasChildren
              isCurrent={currentIds.has(id)}
            />
          </summary>
          {item.children.map((child, i) => (
            <TOCItem
              key={i}
              item={child}
              currentIds={currentIds}
              alwaysOpen={alwaysOpen}
            />
          ))}
        </details>
      ) : (
        <div className="toc-item flex items-start">
          <TOCItemRow
            text={item.value}
            link={id}
            isCurrent={currentIds.has(id)}
          />
        </div>
      )}
    </div>
  );
}

export function TOC({
  ast,
  alwaysOpen = true,
}: {
  ast: AST;
  alwaysOpen?: boolean;
}) {
  const toc = buildTOC(ast);
  const [currentIds, setCurrentIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    const getVisibleIds = (): Set<string> => {
      const headings = Array.from(
        document.querySelectorAll<HTMLHeadingElement>("h1, h2, h3, h4, h5, h6"),
      );
      const scrollTop = window.scrollY;
      const viewportBottom = scrollTop + window.innerHeight;
      const ids = new Set<string>();
      for (let i = 0; i < headings.length; i++) {
        const sectionTop = headings[i].offsetTop;
        const sectionBottom = headings[i + 1]?.offsetTop ?? Infinity;
        if (sectionTop < viewportBottom && sectionBottom > scrollTop) {
          ids.add(headings[i].id);
        }
      }
      return ids;
    };

    const handler = () => setCurrentIds(getVisibleIds());
    handler();
    window.addEventListener("scroll", handler, { passive: true });
    window.addEventListener("resize", handler, { passive: true });
    return () => {
      window.removeEventListener("scroll", handler);
      window.removeEventListener("resize", handler);
    };
  }, []);

  return (
    <div className="TOC">
      {toc.map((item, i) => (
        <TOCItem
          key={i}
          item={item}
          currentIds={currentIds}
          alwaysOpen={alwaysOpen}
        />
      ))}
    </div>
  );
}
