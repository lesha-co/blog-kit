import type { AST } from "./parser.ts";
import type { Yaml } from "mdast";

type ParsedValue = Required<
  NonNullable<NonNullable<Yaml["data"]>["parsedValue"]>
>;

export function getProperty<T extends keyof ParsedValue>(
  ast: AST,
  property: T,
): ParsedValue[T] | null {
  const yaml = ast.children.find((node): node is Yaml => node.type === "yaml");
  return yaml?.data?.parsedValue?.[property] ?? null;
}
