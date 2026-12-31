import type { Metadata, MetadataRoute } from "next";
import type { ReactNode } from "react";
import { Analytics } from "@vercel/analytics/next";
import {
  resolveConfig,
  type BlogConfig,
  type ResolvedConfig,
} from "../config.ts";
import { NSFWProvider } from "../react/contexts/NSFWContext.tsx";
import { Footer } from "../react/Footer.tsx";
import { getAppleTouchIconPath, getFaviconPath } from "../server/icons.ts";
import { getPublishedArticles } from "../server/content.ts";

function blogMetadata(config: ResolvedConfig): Metadata {
  const { siteUrl, siteName, description, locale, pathPrefix } = config;
  const ogImage = `${pathPrefix}/og.png`;
  return {
    metadataBase: new URL(siteUrl),
    title: {
      template: `%s | ${siteName}`,
      default: siteName,
    },
    description,
    openGraph: {
      title: siteName,
      description,
      url: pathPrefix || "/",
      siteName,
      locale,
      images: [{ url: ogImage, width: 1200, height: 630, alt: siteName }],
    },
    twitter: {
      card: "summary_large_image",
      title: siteName,
      description,
      images: [{ url: ogImage, alt: siteName }],
    },
    ...config.metadata,
  };
}

export function createRootLayout(
  userConfig: BlogConfig,
  { className }: { className?: string } = {},
) {
  const config = resolveConfig(userConfig);
  const { siteUrl } = config;
  const metadata = blogMetadata(config);

  function RootLayout({ children }: { children: ReactNode }) {
    const favicon = getFaviconPath(config);
    const appleTouchIcon = getAppleTouchIconPath(config);
    return (
      <html
        lang={config.lang}
        data-scroll-behavior="smooth"
        className={className}
        data-list-bullet={config.listBullet ? "" : undefined}
      >
        <head>
          {favicon && (
            <>
              {/* og:logo is not in the Next.js Metadata API; inject it directly */}
              <meta property="og:logo" content={`${siteUrl}${favicon}`} />
              <link
                rel="icon"
                type="image/png"
                sizes="256x256"
                href={favicon}
              />
            </>
          )}
          {appleTouchIcon && (
            <link
              rel="apple-touch-icon"
              sizes="180x180"
              href={appleTouchIcon}
            />
          )}
          {config.listBullet && (
            <style>{`:root { --list-bullet: ${config.listBullet}; }`}</style>
          )}
        </head>
        <body>
          {config.analytics && <Analytics />}
          <NSFWProvider>
            <div id="root">
              <div className={`md-document`}>{children}</div>
            </div>
          </NSFWProvider>
        </body>
      </html>
    );
  }

  return { metadata, RootLayout };
}

/**
 * Layout for a blog mounted at `app/<basePath>/` inside an existing site:
 * the host owns `<html>`/`<body>`, so this only provides what blog-kit's root
 * and main layouts add inside `<body>`.
 */
export function createBlogLayout(
  userConfig: BlogConfig,
  { className }: { className?: string } = {},
) {
  const config = resolveConfig(userConfig);
  const metadata = blogMetadata(config);

  function BlogLayout({ children }: { children: ReactNode }) {
    return (
      <>
        {config.analytics && <Analytics />}
        {config.listBullet && (
          <style>{`:root { --list-bullet: ${config.listBullet}; }`}</style>
        )}
        <NSFWProvider>
          <div
            id="root"
            className={className}
            data-list-bullet={config.listBullet ? "" : undefined}
          >
            <div className={`md-document`}>
              {children}
              <Footer links={config.footerLinks} />
            </div>
          </div>
        </NSFWProvider>
      </>
    );
  }

  return { metadata, BlogLayout };
}

export function createMainLayout(userConfig: BlogConfig) {
  const config = resolveConfig(userConfig);
  return function MainLayout({ children }: { children: ReactNode }) {
    return (
      <>
        {children}
        <Footer links={config.footerLinks} />
      </>
    );
  };
}

export function createSitemap(userConfig: BlogConfig) {
  const config = resolveConfig(userConfig);
  return function sitemap(): MetadataRoute.Sitemap {
    const base = `${config.siteUrl}${config.pathPrefix}`;
    return [
      { url: base, changeFrequency: "monthly", priority: 1 },
      ...config.sitemapPaths.map((p) => ({
        url: `${base}${p}`,
        changeFrequency: "monthly" as const,
        priority: 1,
      })),
      ...getPublishedArticles(config).map(({ slug }) => ({
        url: `${base}/${slug}`,
        changeFrequency: "monthly" as const,
        priority: 0.8,
      })),
    ];
  };
}

export function createManifest(userConfig: BlogConfig) {
  const config = resolveConfig(userConfig);
  return function manifest(): MetadataRoute.Manifest {
    const favicon = getFaviconPath(config);
    const icons: NonNullable<MetadataRoute.Manifest["icons"]> = [];
    if (config.logo)
      icons.push({
        src: `/${config.logo}`,
        sizes: "any",
        type: "image/svg+xml",
      });
    if (favicon)
      icons.push({ src: favicon, sizes: "256x256", type: "image/png" });
    return {
      name: config.siteName,
      short_name: config.siteName,
      description: config.description,
      lang: config.locale.replace("_", "-"),
      start_url: "/",
      display: "standalone",
      background_color: config.manifest.backgroundColor,
      theme_color: config.manifest.themeColor,
      icons,
    };
  };
}
