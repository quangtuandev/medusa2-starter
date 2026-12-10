import { Container } from "@app/components/common/container"
import { listPosts } from "@libs/util/server/posts.server";
import { withPaginationParams } from "@libs/util/withPaginationParams";
import clsx from "clsx";
import { Link } from "react-router";
import { LoaderFunctionArgs, MetaFunction, useLoaderData } from "react-router";
import { getCommonMeta, getParentMeta, mergeMeta } from "@libs/util/meta";
import { DEFAULT_BRAND_NAME } from "@libs/util/seo";
import { getCookie } from "@libs/util/server/cookies.server";

const normalizePostSlug = (slug?: string | null, fallbackId?: string): string => {
  const cleaned = (slug || "")
    .trim()
    .replace(/^https?:\/\/[^/]+/i, "")
    .replace(/^\/+|\/+$/g, "")
    .split("/")
    .filter(Boolean)
    .pop();
  return cleaned || fallbackId || "";
};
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

export const loader = async ({ request }: LoaderFunctionArgs) => {

  const { limit: postsLimit, offset: postsOffset } = withPaginationParams({
    request: request,
    defaultPageSize: 2,
  });

  const language = (await getCookie(request.headers, "lng")) || "en";
  const data = await listPosts(language);
  const postsList = Array.isArray(data) ? data : (data?.posts || []);
  return {
    count: postsList.length,
    limit: postsLimit,
    offset: postsOffset,
    posts: postsList,
  };
};

export type BlogsIndexRouteLoader = typeof loader;

export const meta: MetaFunction<BlogsIndexRouteLoader> = mergeMeta(getParentMeta, getCommonMeta, () => {
  const title = `Blog Nước Hoa & Mùi Hương | ${DEFAULT_BRAND_NAME}`;
  const description =
    "Đọc các bài viết chuyên sâu về nước hoa niche, cách chọn mùi hương, tầng hương và câu chuyện sáng tạo từ Kira Parfums.";

  return [
    { title },
    { name: "description", content: description },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: description },
  ];
});

export default function BlogsIndexRoute() {
  const data = useLoaderData<BlogsIndexRouteLoader>();

  return (
    <Container className="flex flex-col gap-6 xl:gap-12 pb-12 xl:pb-0">
      <div className="flex flex-col gap-2 xl:gap-4">
        <h1 className="text-4xl font-title font-extrabold xl:text-[110px] leading-normal xl:leading-[114px] tracking-0% text-center">THIS IS OUR</h1>
        <p className="text-4xl font-centuryBook italic xl:text-[125px] leading-normal xl:leading-[114px] text-center">Blogs</p>
        <p className="text-base font-montserrat font-normal text-sm xl:text-[15px] leading-normal xl:leading-[26px] text-center max-w-3xl mx-auto">Khám phá câu chuyện mùi hương, nghệ thuật điều hương và thế giới nước hoa niche độc lập từ Kira Parfums.</p>
      </div>
      <div className="flex flex-col gap-6 xl:gap-12">
        {data.posts && data.posts.map((post, index) => {
          const cleanSlug = normalizePostSlug(post.slug, post.id);
          return (
            <div key={post.id} className={clsx("flex gap-4 flex-col", index % 2 === 0 ? "xl:flex-row" : "xl:flex-row-reverse")}>
              <Link to={`/blogs/${encodeURIComponent(cleanSlug)}`} className="w-full xl:w-[65%] h-full aspect-[2/1] overflow-hidden rounded-lg mb-4 block">
                <img src={post.thumbnail} alt={post.title} className="w-full h-full object-cover hover:scale-105 transition-transform duration-300" />
              </Link>
              <div className="w-full xl:w-[35%] flex flex-col gap-2 xl:gap-6 items-start justify-center">
                <h3 className="font-alexandria font-extrabold text-2xl xl:text-[30px] leading-normal xl:leading-[35px] tracking-0%">{post.title}</h3>
                <div dangerouslySetInnerHTML={{ __html: post.description }}></div>
                <Link
                  to={`/blogs/${encodeURIComponent(cleanSlug)}`}
                  className="button--primary w-[155px] text-white bg-primary hover:bg-primary-800 focus:border-primary-500 !h-12 mt-4 whitespace-nowrap !text-base !font-bold transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed !rounded-2xl justify-center items-center flex"
                >
                  Read More
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </Container>

  );
}