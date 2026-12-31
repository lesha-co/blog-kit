import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  resolveConfig,
  type BlogConfig,
  type ResolvedConfig,
} from "../config.ts";
import { Article } from "../react/Article.tsx";
import { getProperty } from "../core/yaml.ts";
import { enrichImageNodes } from "../core/enrichAst.ts";
import { getAST, getMdSlugs, getPublishedArticles } from "../server/content.ts";
import { getImageDimensions } from "../server/imageDimensions.ts";
import { getFaviconPath } from "../server/icons.ts";
import { Logo } from "./logo.tsx";

function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}

function publisher(config: ResolvedConfig) {
  const favicon = getFaviconPath(config);
  return {
    "@type": "Organization",
    name: config.siteName,
    url: config.siteUrl,
    ...(favicon && {
      logo: { "@type": "ImageObject", url: `${config.siteUrl}${favicon}` },
    }),
  };
}

function Tag({ tag }: { tag: string }) {
  return (
    <span className="text-sm border border-(--color-border) rounded-sm px-2 select-none">
      {tag}
    </span>
  );
}

export function createHomePage(userConfig: BlogConfig) {
  const config = resolveConfig(userConfig);

  return function Home() {
    const articles = getPublishedArticles(config);
    const jsonLd = {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: config.siteName,
      description: config.description,
      inLanguage: config.lang,
      url: `${config.siteUrl}${config.pathPrefix}`,
      publisher: publisher(config),
    };

    return (
      <>
        <JsonLd data={jsonLd} />
        <div className="md-content">
          <h1 className="flex items-center ">
            <Logo
              config={config}
              className="logo-icon w-8 inline absolute ml-[-1.5em]"
            />
            {config.siteName}
          </h1>
          <p className="mb-8">{config.description}</p>
          <ul className="flex flex-col gap-4">
            {articles.map(({ slug, title, tags, description }) => (
              <li key={slug}>
                <div className="flex flex-col gap-2">
                  <p>
                    <a href={`${config.pathPrefix}/${slug}`}>{title}</a>:{" "}
                    <span>{description}</span>
                  </p>
                  <div>
                    {tags && (
                      <span className="tags flex gap-1 leading-4 ">
                        {tags.map((tag) => (
                          <Tag key={tag} tag={tag} />
                        ))}
                      </span>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </>
    );
  };
}

type SlugParams = { params: Promise<{ slug: string[] }> };

export function createArticlePage(userConfig: BlogConfig) {
  const config = resolveConfig(userConfig);
  const { siteName, siteUrl, locale, pathPrefix } = config;

  async function generateMetadata({ params }: SlugParams): Promise<Metadata> {
    const { slug: slugParts } = await params;
    const slug = slugParts.join("/");
    const ast = getAST(config, slug);
    if (!ast) return {};
    const title = getProperty(ast, "title") ?? undefined;
    const description = getProperty(ast, "description") ?? undefined;
    const publishedTime = getProperty(ast, "published_time") ?? undefined;
    const author = getProperty(ast, "author") ?? undefined;
    const url = `${pathPrefix}/${slug}`;
    return {
      title,
      description,
      alternates: { canonical: url },
      openGraph: {
        type: "article",
        title,
        description,
        url,
        siteName,
        locale,
        publishedTime,
        authors: author ? [author] : undefined,
        images: [
          {
            url: `${url}/og.png`,
            width: 1200,
            height: 630,
            alt: title ?? siteName,
          },
        ],
      },
      twitter: {
        card: "summary_large_image",
        title,
        description,
        images: [{ url: `${url}/og.png`, alt: title ?? siteName }],
      },
    };
  }

  function generateStaticParams() {
    return getMdSlugs(config).map((slug) => ({ slug: slug.split("/") }));
  }

  async function Page({ params }: SlugParams) {
    const { slug: slugParts } = await params;
    const slug = slugParts.join("/");

    const ast = getAST(config, slug);
    if (!ast) notFound();
    enrichImageNodes(ast, slug, getImageDimensions(config), pathPrefix);
    const accent = getProperty(ast, "accent");
    const title = getProperty(ast, "title");
    const description = getProperty(ast, "description");
    const publishedTime = getProperty(ast, "published_time");

    const jsonLd = {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: title,
      description,
      datePublished: publishedTime,
      inLanguage: config.lang,
      url: `${siteUrl}${pathPrefix}/${slug}`,
      image: `${siteUrl}${pathPrefix}/${slug}/og.png`,
      publisher: publisher(config),
    };

    return (
      <>
        <JsonLd data={jsonLd} />
        {accent && <style>{`:root { --accent: ${accent}; }`}</style>}
        <Article
          ast={ast}
          title={title}
          strings={config.strings}
          homeHref={pathPrefix || "/"}
          logo={
            config.logo ? (
              <Logo config={config} className="logo-icon" />
            ) : undefined
          }
        />
      </>
    );
  }

  return { generateMetadata, generateStaticParams, Page };
}
