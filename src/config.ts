import type { Metadata } from "next";

export type FontConfig = {
  /** Google Fonts family name, exactly as `next/font/google` exports it, e.g. "Open Sans". */
  family: string;
  weight?: string | string[];
  subsets?: string[];
  style?: string | string[];
};

export type Strings = {
  contents: string;
  pictures: string;
  author: string;
  source: string;
  nsfwTitle: string;
  nsfwBody: string[];
  nsfwHint: string;
  home: string;
};

export type FooterLink = { href: string; label: string };

export type BlogConfig = {
  /** Production URL, no trailing slash. */
  baseUrl: string;
  /** Used instead of `baseUrl` under `next dev`. Default: http://localhost:3000 */
  devBaseUrl?: string;
  siteName: string;
  description: string;
  /** e.g. "ru_RU", "en_US". Drives `<html lang>`, OG locale and default UI strings. */
  locale: string;

  /**
   * Mounts the blog at `/<basePath>` inside an existing Next.js site instead
   * of owning the whole site, e.g. "blog". Then:
   *   - articles live in `public/<basePath>/<slug>/<articleFilename>` and are
   *     served at `/<basePath>/<slug>`,
   *   - routes are generated in `app/<basePath>/` (a nested layout instead of
   *     the root layout; no manifest, favicons or apple-touch-icon),
   *   - `withBlogKit` leaves `output` and `images` to the host site,
   *   - `logo` and `og.pattern` are relative to `public/<basePath>/`.
   */
  basePath?: string;

  /** Every article lives at `public/<slug>/<articleFilename>`. Default: "index.md". */
  articleFilename?: string;

  /**
   * Path to the site logo SVG, relative to `public/` (or `public/<basePath>/`).
   * Used in headers, favicons and OG images; without it those are simply left out.
   */
  logo?: string;
  /** CSS `mask` image for `<ul>` bullets. Default: the logo (plain bullets without one). */
  listBullet?: string;

  /**
   * Google Fonts for headings and body text, loaded through `next/font/google`.
   * Unset ones aren't loaded: headings fall back to `serif`, body text to the
   * system font (or, with a `basePath`, to the host site's fonts).
   */
  fonts?: { headings?: FontConfig; body?: FontConfig };

  og?: {
    /**
     * TTF/OTF used for OG image text, relative to the project root.
     * Default: the Latin-only Noto Sans bundled with Next.js.
     */
    font?: string;
    /** Optional SVG tiled in the OG image background, relative to `public/`. */
    pattern?: string;
  };

  footerLinks?: FooterLink[];
  /** Extra non-article paths to list in sitemap.xml, e.g. hidden pages. */
  sitemapPaths?: string[];
  /** Adds `@vercel/analytics`. Default: false. */
  analytics?: boolean;
  /** Merged into the root layout's Next.js `metadata`. */
  metadata?: Metadata;
  manifest?: { backgroundColor?: string; themeColor?: string };
  strings?: Partial<Strings>;
};

export type ResolvedConfig = Required<
  Omit<
    BlogConfig,
    | "strings"
    | "fonts"
    | "og"
    | "metadata"
    | "manifest"
    | "logo"
    | "listBullet"
    | "basePath"
  >
> & {
  /** Normalized `basePath` without slashes, "" when the blog owns the whole site. */
  basePath: string;
  /** URL prefix of every blog page: "" or "/<basePath>". */
  pathPrefix: string;
  logo: string | null;
  listBullet: string | null;
  strings: Strings;
  /** null: no font is loaded and the text inherits the surrounding font. */
  fonts: { headings: FontConfig | null; body: FontConfig | null };
  og: { font: string | null; pattern: string | null };
  metadata: Metadata;
  manifest: { backgroundColor: string; themeColor: string };
  /** `baseUrl` or `devBaseUrl`, depending on NODE_ENV. */
  siteUrl: string;
  /** BCP 47 language tag, e.g. "ru". */
  lang: string;
  /** "public" or "public/<basePath>": images must be served from there. */
  contentDir: string;
};

const STRINGS: Record<string, Strings> = {
  ru: {
    contents: "Содержание",
    pictures: "Картинки",
    author: "Автор",
    source: "Источник",
    nsfwTitle: "Откровенный контент",
    nsfwBody: [
      "Этот материал содержит изображения откровенного характера. Если тебе ещё нет 18, тебя оскорбляет такой материал, или в твоей стране просмотр такого контента запрещен, пожалуйста, закрой этот сайт.",
    ],
    nsfwHint: "Изображения можно скрыть кнопкой в углу страницы или здесь:",
    home: "Главная страница",
  },
  en: {
    contents: "Contents",
    pictures: "Images",
    author: "Author",
    source: "Source",
    nsfwTitle: "Explicit content",
    nsfwBody: [
      "This page contains explicit images. If you are under 18, find such material offensive, or viewing it is illegal where you live, please close this site.",
    ],
    nsfwHint:
      "Images can be hidden with the switch in the corner of the page, or here:",
    home: "Home",
  },
};

export function defaultStrings(lang: string): Strings {
  return STRINGS[lang] ?? STRINGS.en;
}

export function resolveConfig(config: BlogConfig): ResolvedConfig {
  const lang = config.locale.split("_")[0];
  const strings = { ...defaultStrings(lang), ...config.strings };
  const devBaseUrl = config.devBaseUrl ?? "http://localhost:3000";
  const logo = config.logo ? config.logo.replace(/^\//, "") : null;
  const basePath = (config.basePath ?? "").replace(/^\/+|\/+$/g, "");
  const pathPrefix = basePath ? `/${basePath}` : "";
  return {
    basePath,
    pathPrefix,
    baseUrl: config.baseUrl.replace(/\/$/, ""),
    devBaseUrl,
    siteUrl: (process.env.NODE_ENV === "development"
      ? devBaseUrl
      : config.baseUrl
    ).replace(/\/$/, ""),
    siteName: config.siteName,
    description: config.description,
    locale: config.locale,
    lang,
    contentDir: basePath ? `public/${basePath}` : "public",
    articleFilename: config.articleFilename ?? "index.md",
    logo,
    listBullet:
      config.listBullet ?? (logo ? `url("${pathPrefix}/${logo}")` : null),
    fonts: {
      headings: config.fonts?.headings ?? null,
      body: config.fonts?.body ?? null,
    },
    og: {
      font: config.og?.font ?? null,

      pattern: config.og?.pattern ?? null,
    },
    footerLinks: config.footerLinks ?? [
      { href: pathPrefix || "/", label: strings.home },
    ],
    sitemapPaths: config.sitemapPaths ?? [],
    analytics: config.analytics ?? false,
    metadata: config.metadata ?? {},
    manifest: {
      backgroundColor: config.manifest?.backgroundColor ?? "#ffffff",
      themeColor: config.manifest?.themeColor ?? "#797979",
    },
    strings,
  };
}
