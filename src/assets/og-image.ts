/**
 * Renders the shared Open Graph image layout (logo, title, description,
 * tiled background pattern) to a PNG buffer, using the ImageResponse
 * (satori + resvg) implementation bundled with Next.js itself. satori only
 * needs a `{ type, props }` element tree, so no React/JSX is involved.
 */

import { toSatoriColor, tintWithColor } from "../core/color.ts";

const SCALE = 6;
const ORIGINAL_SIZE = 96;

export const OG_IMAGE_SIZE = { width: 1200, height: 630 };

type El = { type: string; props: Record<string, unknown> };

function h(
  type: string,
  props: Record<string, unknown> = {},
  children?: unknown,
): El {
  return {
    type,
    props: children === undefined ? props : { ...props, children },
  };
}

export type OgAssets = {
  /** null → ImageResponse's built-in (Latin-only) Noto Sans. */
  fontData: Buffer | null;
  logoSvg: string | null;
  patternSvg: string | null;
};

const FONT_NAME = "og-font";

export async function renderOgImage(
  {
    title,
    description,
    rawAccent,
  }: { title: string; description?: string | null; rawAccent?: string | null },
  assets: OgAssets,
): Promise<Buffer> {
  const { ImageResponse } = await import(
    // Internal module, but stable across Next 13–16; avoids a direct satori dependency.
    "next/dist/server/og/image-response.js"
  );

  const accentColor = rawAccent ? toSatoriColor(rawAccent) : "black";
  const background = rawAccent
    ? tintWithColor(accentColor, "white", 0.05)
    : "white";
  const foreground = rawAccent
    ? tintWithColor(accentColor, "black", 0.5)
    : "black";

  const iconSrc =
    assets.logoSvg &&
    "data:image/svg+xml;base64," +
      Buffer.from(assets.logoSvg.replace(/currentColor/g, foreground)).toString(
        "base64",
      );

  const { width, height } = OG_IMAGE_SIZE;
  const children: El[] = [];

  if (assets.patternSvg) {
    // satori doesn't support CSS background-repeat, so build a tiled SVG
    // covering the full image instead.
    const pathsContent = assets.patternSvg
      .replace(/^[\s\S]*?<svg[^>]*>/, "")
      .replace(/<\/svg>\s*$/, "")
      .trim();
    const patternSvg =
      `<svg width="${width * 2}" height="${height * 2}" xmlns="http://www.w3.org/2000/svg">` +
      `<defs><pattern id="p" width="${ORIGINAL_SIZE * SCALE}" height="${ORIGINAL_SIZE * SCALE}" patternUnits="userSpaceOnUse">` +
      `<g transform="scale(${SCALE}) translate(-4,-4)">${pathsContent}</g>` +
      `</pattern></defs>` +
      `<rect width="${width * 2}" height="${height * 2}" fill="url(#p)"/>` +
      `</svg>`;
    children.push(
      h("img", {
        src:
          "data:image/svg+xml;base64," +
          Buffer.from(patternSvg).toString("base64"),
        alt: "tiles",
        style: {
          position: "absolute",
          top: -height * 0.5,
          left: -width * 0.5,
          width: width * 2,
          height: height * 2,
          opacity: 0.03,
          transform: "rotate(30deg)",
        },
      }),
    );
  }

  children.push(
    h(
      "div",
      {
        style: {
          display: "flex",
          flexDirection: "row",
          alignItems: "flex-start",
          gap: "40px",
          width: "100%",
        },
      },
      [
        iconSrc &&
          h("img", { alt: "icon", src: iconSrc, width: 80, height: 80 }),
        h(
          "div",
          {
            style: {
              display: "flex",
              flexDirection: "column",
              gap: "28px",
              flex: 1,
            },
          },
          [
            h(
              "span",
              { style: { fontSize: 64, color: foreground, lineHeight: 1.1 } },
              title,
            ),
            description &&
              h(
                "span",
                {
                  style: { fontSize: 40, color: foreground, lineHeight: 1.45 },
                },
                description,
              ),
          ].filter(Boolean),
        ),
      ].filter(Boolean),
    ),
  );

  const element = h(
    "div",
    {
      style: {
        position: "relative",
        width: "100%",
        height: "100%",
        background,
        display: "flex",
        alignItems: "center",
        padding: "60px 80px",
        ...(assets.fontData && { fontFamily: FONT_NAME }),
      },
    },
    children,
  );

  const response = new ImageResponse(element as never, {
    ...OG_IMAGE_SIZE,
    ...(assets.fontData && {
      fonts: [
        {
          name: FONT_NAME,
          data: assets.fontData,
          style: "normal",
          weight: 400,
        },
      ],
    }),
  });

  return Buffer.from(await response.arrayBuffer());
}
