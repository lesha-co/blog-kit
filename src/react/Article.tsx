"use client";

import { useEffect, useContext, type ReactNode } from "react";
import { MDRenderer } from "./MDRenderer.tsx";
import { TOC, getHeadings, buildId } from "./TOC.tsx";
import { PictureSwitch } from "./nodes/PictureSwitch.tsx";
import { NSFWContext } from "./contexts/NSFWContext.tsx";
import { StringsContext } from "./contexts/StringsContext.tsx";
import type { AST } from "../core/parser.ts";
import type { Strings } from "../config.ts";
import { HoverTOC } from "./HoverTOC.tsx";
import Link from "next/link";
import { getProperty } from "../core/yaml.ts";
import clsx from "clsx";

export function Article({
  ast,
  title,
  logo,
  strings,
  homeHref = "/",
}: {
  ast: AST;
  title: string | null;
  /** Rendered inside the header's home link. */
  logo?: ReactNode;
  strings: Strings;
  /** Target of the logo link. Default: "/". */
  homeHref?: string;
}) {
  const headings = getHeadings(ast).map((item) => buildId(item.value));
  const { nsfw } = useContext(NSFWContext);
  const isArticleNSFW = !!getProperty(ast, "nsfw");

  useEffect(() => {
    const hash = window.location.hash.slice(1);
    if (hash && !headings.includes(hash)) {
      history.replaceState(
        null,
        "",
        window.location.pathname + window.location.search,
      );
    }
  }, [headings]);

  return (
    <StringsContext.Provider value={strings}>
      <HoverTOC ast={ast} />

      <div
        className={clsx(`md-content article`, {
          "nsfw-enabled": nsfw,
          "nsfw-hidden": !nsfw,
        })}
      >
        <h1 className="flex items-center">
          {logo && (
            <Link className="w-8 inline absolute ml-[-1.5em]" href={homeHref}>
              {logo}
            </Link>
          )}
          {title}
        </h1>

        <MDRenderer node={ast} />
      </div>
      <div className="TOC-sidebar">
        {isArticleNSFW && <PictureSwitch />}
        <TOC ast={ast} alwaysOpen={false} />
      </div>
    </StringsContext.Provider>
  );
}
