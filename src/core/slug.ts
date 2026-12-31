/**
 * Builds the same DOM id used for heading anchors (see nodes/Heading.tsx)
 * from a raw heading string. Kept in `lib` (rather than a component file)
 * so it can be imported from server-side parsing code (parser.ts,
 * wikiLinks.ts) without pulling in any React/JSX.
 */
export function buildId(value: string) {
  const result = value
    .replace(/,|\(|\|«|«|»|\(|\)|\.|:|☆|—|\?|\|\/"/g, "")
    .replace(/\s+/g, "-");
  return result;
}
