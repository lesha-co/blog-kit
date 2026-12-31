"use client";

import { createContext, useContext } from "react";
import { defaultStrings, type Strings } from "../../config.ts";

export const StringsContext = createContext<Strings>(defaultStrings("ru"));

export function useStrings(): Strings {
  return useContext(StringsContext);
}
