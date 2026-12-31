// Extra fields blog-kit attaches to MDAST nodes (see parser.ts and enrichAst.ts).
declare module "mdast" {
  interface ImageData {
    resolvedUrl?: string;
    nativeWidth?: number;
    nativeHeight?: number;
  }
  interface YamlData {
    parsedValue?: {
      title?: string;
      accent?: string;
      hidden?: boolean;
      nsfw?: boolean;
      description?: string;
      published_time?: string;
      author?: string;
      tags?: string[];
      [key: string]: unknown;
    };
  }
}

export {};
