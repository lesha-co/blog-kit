import type { ResolvedConfig } from "../config.ts";
import { readLogoSvg } from "../server/icons.ts";

/**
 * Inlines the logo SVG (so `currentColor` and CSS like `.logo-icon` apply)
 * without needing an SVG loader in the consuming app. The wrapper uses
 * `display: contents`, so the `<svg>` lays out as if it were the direct child.
 * Renders nothing when no `logo` is configured.
 */
export function Logo({
  config,
  className,
}: {
  config: ResolvedConfig;
  className: string;
}) {
  const source = readLogoSvg(config);
  if (source === null) return null;
  const svg = source
    .replace(/<\?xml[\s\S]*?\?>/g, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .trim()
    .replace(/<svg\b([^>]*)>/, (_, attrs: string) =>
      /\sclass="/.test(attrs)
        ? `<svg${attrs.replace(/\sclass="([^"]*)"/, ` class="$1 ${className}"`)}>`
        : `<svg class="${className}"${attrs}>`,
    );
  return (
    <span
      style={{ display: "contents" }}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
