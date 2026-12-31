import Link from "next/link";
import { z } from "zod";
import { NSFWWarning } from "../NSFWWarning.tsx";
import { useStrings } from "../contexts/StringsContext.tsx";

/** Renders YAML frontmatter. */
const IGNORED_KEYS = [
  "accent",
  "title",
  "hidden",
  "nsfw",
  "description",
  "published_time",
  "author",
  "tags",
] as const;

// Mirrors `YamlData["parsedValue"]` from `mdast.d.ts`, but actually enforces
// the shape at runtime: `parseYaml()` in `app/lib/parser.ts` returns `any`,
// so nothing previously guaranteed these fields had the types we assumed.
const FrontmatterSchema = z.looseObject({
  title: z.string().optional(),
  accent: z.string().optional(),
  hidden: z.boolean().optional(),
  nsfw: z.boolean().optional(),
  description: z.string().optional(),
  published_time: z.string().optional(),
  author: z.string().optional(),
  tags: z.array(z.string()).optional(),
});

export function Yaml({ node }: { node: import("mdast").Yaml }) {
  const strings = useStrings();
  const result = FrontmatterSchema.safeParse(node.data?.parsedValue ?? {});
  if (!result.success) {
    console.error("Invalid YAML frontmatter:", z.prettifyError(result.error));
  }
  const parsedValue = result.success ? result.data : {};

  const isArticleNSFW = !!parsedValue.nsfw;
  const author = parsedValue.author;
  const isAuthorUrl = !!author && /^https?:\/\//.test(author);
  return (
    <>
      <div className="frontmatter">
        {author && (
          <p>
            {isAuthorUrl ? (
              <Link target="_blank" href={author}>
                {strings.source}: {author.replace(/^https?:\/\//, "")}
              </Link>
            ) : (
              <span>
                {strings.author}: {author}
              </span>
            )}
          </p>
        )}
        {Object.entries(parsedValue)
          .filter(
            ([k]) => !IGNORED_KEYS.includes(k as (typeof IGNORED_KEYS)[number]),
          )
          .map(([k, v]) => {
            if (typeof v === "string" && v.startsWith("http")) {
              return (
                <p key={k}>
                  {k}:{" "}
                  <a href={v} className="text-nowrap" target="_blank">
                    {v}
                  </a>
                </p>
              );
            } else {
              return (
                <p key={k}>
                  {k}: {String(v)}
                </p>
              );
            }
          })}
      </div>
      {isArticleNSFW && <NSFWWarning />}
    </>
  );
}
