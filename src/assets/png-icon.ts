/**
 * Rasterizes an SVG icon into a square PNG, using the ImageResponse
 * (satori + resvg) implementation bundled with Next.js itself.
 */
export async function renderPngIcon({
  svgContent,
  size,
  innerScale,
  background = "transparent",
}: {
  svgContent: string;
  size: number;
  innerScale: number;
  background?: string;
}): Promise<Buffer> {
  const { ImageResponse } = await import(
    // Internal module, but stable across Next 13–16; avoids a direct satori dependency.
    "next/dist/server/og/image-response.js"
  );

  const iconSrc =
    "data:image/svg+xml;base64," +
    Buffer.from(svgContent.replace(/currentColor/g, "black")).toString(
      "base64",
    );

  const innerSize = Math.round(size * innerScale);
  const element = {
    type: "div",
    props: {
      style: {
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background,
      },
      children: {
        type: "img",
        props: { src: iconSrc, width: innerSize, height: innerSize },
      },
    },
  };

  const response = new ImageResponse(element as never, { width: size, height: size });
  return Buffer.from(await response.arrayBuffer());
}
