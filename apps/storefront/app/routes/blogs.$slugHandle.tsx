import { Container } from "@app/components/common/container"
import { getPostBySlug } from "@libs/util/server/posts.server";
import clsx from "clsx";
import { Link } from "react-router";
import { LoaderFunctionArgs, MetaFunction, useLoaderData } from "react-router";
import { getCommonMeta, getParentMeta, mergeMeta } from "@libs/util/meta";
import {
  DEFAULT_BRAND_NAME,
  buildArticleJsonLd,
  buildBreadcrumbJsonLd,
  truncateMetaDescription,
} from "@libs/util/seo";
import { useRootLoaderData } from "@app/hooks/useRootLoaderData";
import { useEffect, useState } from "react";
interface BlogPost {
  id: string;
  title: string;
  description: string;
  slug: string;
  sub_title: string;
  content: string;
  thumbnail: string;
  created_at: string;
  updated_at: string;
}

export const loader = async ({ request, params }: LoaderFunctionArgs) => {
  const slugHandle = params.slugHandle as string;
  const response = await getPostBySlug(slugHandle);
  const rawPost = response ? ((response as any).post || response) : null;
  const postData = (Array.isArray(rawPost) ? rawPost[0] : rawPost) as BlogPost | null;

  return {
    post: postData,
  };
};

export type BlogsIndexRouteLoader = typeof loader;

export const meta: MetaFunction<BlogsIndexRouteLoader> = mergeMeta(
  getParentMeta,
  getCommonMeta,
  ({ data }) => {
    const post = (data as { post?: BlogPost | null } | undefined)?.post;
    if (!post) {
      return [{ title: `Không tìm thấy bài viết | ${DEFAULT_BRAND_NAME}` }];
    }

    const title = `${post.title} | Blog ${DEFAULT_BRAND_NAME}`;
    const description =
      truncateMetaDescription(post.description || post.content) ||
      `Đọc bài viết ${post.title} trên Blog nước hoa ${DEFAULT_BRAND_NAME}.`;

    return [
      { title },
      { name: "description", content: description },
      { property: "og:type", content: "article" },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      ...(post.thumbnail ? [{ property: "og:image", content: post.thumbnail }] : []),
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
      ...(post.thumbnail ? [{ name: "twitter:image", content: post.thumbnail }] : []),
    ];
  },
);

export default function BlogsIndexRoute() {
  const { post } = useLoaderData<BlogsIndexRouteLoader>();
  const rootData = useRootLoaderData();
  const [showBackToTop, setShowBackToTop] = useState(false);

  const origin = rootData?.requestOrigin || "https://kiraparfums.com";
  const postUrl = post ? `${origin}/blogs/${encodeURIComponent(post.slug || post.id)}` : `${origin}/blogs`;
  const postDescription = post ? truncateMetaDescription(post.description || post.content) : "";
  const articleJsonLd = post
    ? buildArticleJsonLd({
        title: post.title,
        description: postDescription,
        url: postUrl,
        image: post.thumbnail,
        datePublished: post.created_at,
        dateModified: post.updated_at,
        origin,
      })
    : null;
  const breadcrumbJsonLd = post
    ? buildBreadcrumbJsonLd([
        { name: "Trang chủ", url: `${origin}/` },
        { name: "Blog", url: `${origin}/blogs` },
        { name: post.title, url: postUrl },
      ])
    : null;

  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 300);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section>
      {articleJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
        />
      )}
      {breadcrumbJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
        />
      )}
      <Container className="flex flex-col gap-10 xl:gap-12 pt-6 pb-12">
        {post ? (
          <>
            <div className="flex flex-col gap-4">
              <h1 className="text-[36px] xl:text-[72px] font-title font-extrabold leading-tight xl:leading-[80px] tracking-0% text-center">
                {post.title}
              </h1>
              {post.sub_title && (
                <p className="font-centuryBook italic text-[28px] xl:text-[64px] leading-tight xl:leading-[72px] text-center">
                  {post.sub_title}
                </p>
              )}
              {post.description && (
                <div
                  className="font-montserrat font-normal text-sm xl:text-[16px] leading-relaxed xl:leading-[28px] text-center max-w-3xl mx-auto text-gray-700"
                  dangerouslySetInnerHTML={{ __html: post.description }}
                />
              )}
            </div>
            {post.thumbnail && (
              <div className="w-full max-w-5xl mx-auto aspect-[2/1] overflow-hidden rounded-2xl shadow-sm">
                <img src={post.thumbnail} alt={post.title} className="w-full h-full object-cover" />
              </div>
            )}
            <div className="flex flex-col gap-8 max-w-4xl mx-auto w-full">
              <div
                className="prose prose-lg max-w-none font-montserrat leading-relaxed"
                dangerouslySetInnerHTML={{ __html: post.content || "" }}
              />
            </div>
          </>
        ) : (
          <div className="py-16 text-center flex flex-col items-center gap-4">
            <h1 className="text-2xl xl:text-4xl font-title font-bold text-gray-900">Blog post not found</h1>
            <Link
              to="/blogs"
              className="button--primary px-6 py-3 rounded-2xl bg-primary text-white font-bold hover:bg-primary-800 transition-colors"
            >
              Back to Blogs
            </Link>
          </div>
        )}
        <div className="flex justify-center items-center relative mb-[100px]">
          <img src="/assets/images/blog-btn.webp" className="max-w-[500px]" alt="explore more thought" />
          <Link
            to="/blogs"
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 hover:text-white px-6 rounded-full border border-primary text-primary bg-outline-primary hover:bg-primary-800 focus:border-primary-500 py-2 whitespace-nowrap !font-bold transition-colors duration-200 justify-center items-center flex"
          >
            explore more thought
          </Link>
        </div>
      </Container>
      <button
        id="back-to-top"
        onClick={scrollToTop}
        className={clsx(
          // Sits above the floating cart button (bottom-6, 80px tall on mobile
          // and 128px from xl) instead of being hidden behind it.
          "fixed bottom-28 right-6 z-40 xl:bottom-44 transition-all duration-300 hover:scale-110 cursor-pointer",
          showBackToTop ? "opacity-100 visible" : "opacity-0 invisible"
        )}
        aria-label="Back to top"
      >
        <svg width="56" height="56" viewBox="0 0 56 56" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="28" cy="28" r="28" transform="matrix(1.19249e-08 -1 -1 -1.19249e-08 56 56)" fill="black" />
          <path d="M26.5858 17.97C27.3668 17.189 28.6332 17.189 29.4142 17.97L42.1421 30.6979C42.9232 31.479 42.9232 32.7453 42.1421 33.5264C41.3611 34.3074 40.0948 34.3074 39.3137 33.5264L28 22.2127L16.6863 33.5264C15.9052 34.3074 14.6389 34.3074 13.8579 33.5264C13.0768 32.7453 13.0768 31.479 13.8579 30.6979L26.5858 17.97ZM28 21.5381L26 21.5381L26 19.3842L28 19.3842L30 19.3842L30 21.5381L28 21.5381Z" fill="white" />
        </svg>
      </button>
    </section>
  );
}