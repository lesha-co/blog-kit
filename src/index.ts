import "./core/mdast-augment.ts";

export { resolveConfig, defaultStrings } from "./config.ts";
export type {
  BlogConfig,
  ResolvedConfig,
  Strings,
  FontConfig,
  FooterLink,
} from "./config.ts";
export { parseMarkdown, type AST } from "./core/parser.ts";
export { getProperty } from "./core/yaml.ts";
export { buildId } from "./core/slug.ts";
