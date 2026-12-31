import NextImage from "next/image";
import Eye from "../icons/Eye.tsx";

/**
 * node.url   — image URL (may be relative, absolute, or external)
 * node.alt   — Obsidian-encoded alt string:
 *                "description|250"              → width hint only
 *                "description|dark_url|250"     → dark variant + width hint
 *                "description|dark_url"         → dark variant only
 * node.title — optional title attribute
 * node.data  — enriched server-side by enrichImageNodes():
 *                nativeWidth, nativeHeight
 */
export function Image({ node }: { node: import("mdast").Image }) {
  const { title } = node;
  const url = (node.data?.resolvedUrl as string | undefined) ?? node.url;
  const raw = node.alt ?? "";

  // Obsidian alt syntax: "alt text|250" or "alt text|dark_url|250"
  const [alt, ...extraParams] = raw.split("|");
  let widthOverride = undefined;
  let dark = undefined;

  if (extraParams.length === 2) {
    dark = extraParams[0];
    widthOverride = parseInt(extraParams[1]);
  } else if (extraParams.length === 1) {
    if (isNaN(parseInt(extraParams[0]))) {
      dark = extraParams[0];
    } else {
      widthOverride = parseInt(extraParams[0]);
    }
  }

  const nativeW = node.data?.nativeWidth;
  const nativeH = node.data?.nativeHeight;

  // Displayed width: prefer the Obsidian override, fall back to native.
  const displayW = widthOverride ?? nativeW;

  // Compute height that preserves the aspect ratio for the chosen display width.
  let displayH = undefined;
  if (nativeW && nativeH && displayW) {
    displayH = Math.round((displayW / nativeW) * nativeH);
  }

  return (
    <span className="picture">
      <picture>
        {dark && <source srcSet={dark} media="(prefers-color-scheme:dark)" />}
        <NextImage
          src={url}
          alt={alt}
          title={title ?? undefined}
          width={displayW}
          height={displayH}
          loading="lazy"
          unoptimized
        />
        {alt && <span className="picture__alt">{alt}</span>}
      </picture>
      <span className="nsfw-warning text-(--accent-to-text-50)">
        <Eye />
      </span>
    </span>
  );
}
