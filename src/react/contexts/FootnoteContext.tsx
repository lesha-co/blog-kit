import { createContext, useContext } from "react";
import type { FootnoteDefinition } from "mdast";

export const FootnoteContext = createContext<FootnoteDefinition[]>([]);

export function useFootnotes(): Record<string, FootnoteDefinition> {
  const context = useContext(FootnoteContext);

  const dict: Record<string, FootnoteDefinition> = {};

  for (const footnote of context) {
    dict[footnote.identifier] = footnote;
  }
  return dict;
}
