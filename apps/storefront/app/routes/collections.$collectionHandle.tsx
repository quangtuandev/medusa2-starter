import { Container } from "@app/components/common/container";
import { ProductListWithPagination } from "@app/components/product/ProductListWithPagination";
import { HalfFanSlider } from "@app/components/product/HalfFanSlider";
import { PRODUCTS_SCROLL_TARGET_ID, useScrollToProducts } from "@app/hooks/useScrollToProducts";
import { fetchCollections } from "@libs/util/server/data/collections.server";
import { fetchProducts } from "@libs/util/server/products.server";
import { fetchSliderCards } from "@libs/util/server/slider-cards.server";
import { LoaderFunctionArgs, MetaFunction, redirect, useLoaderData } from "react-router";
import { getCommonMeta, getParentMeta, mergeMeta } from "@libs/util/meta";
import { DEFAULT_BRAND_NAME, buildBreadcrumbJsonLd, truncateMetaDescription } from "@libs/util/seo";
import { useRootLoaderData } from "@app/hooks/useRootLoaderData";

export const loader = async ({ request, params }: LoaderFunctionArgs) => {
  const handle = params.collectionHandle as string;

  const { collections } = await fetchCollections(request);

  const collection = collections?.find(
    (collection) => collection.handle === handle
  );

  if (!collection) throw redirect("/products");

  const [productsData, slider_cards] = await Promise.all([
    fetchProducts(request, {
      collection_id: collection.id,
    }),
    fetchSliderCards(),
  ]);

  const { products, count, limit, offset } = productsData;

  return {
    products,
    count,
    limit,
    offset,
    collection,
    slider_cards,
    // Lets the slider tell which cards point at a collection that exists.
    collectionHandles: collections.map((item) => item.handle),
  };
};

export type ProductCollectionRouteLoader = typeof loader;

export const meta: MetaFunction<ProductCollectionRouteLoader> = mergeMeta(
  getParentMeta,
  getCommonMeta,
  ({ data }) => {
    const collection = (data as { collection?: { title?: string; metadata?: Record<string, unknown> } } | undefined)?.collection;
    if (!collection) return [];

    const title = `Bộ Sưu Tập ${collection.title} | Nước Hoa ${DEFAULT_BRAND_NAME}`;
    const rawDesc = (collection.metadata?.description as string) || "";
    const description =
      truncateMetaDescription(rawDesc) ||
      `Khám phá bộ sưu tập nước hoa ${collection.title} từ ${DEFAULT_BRAND_NAME} – thương hiệu nước hoa niche độc lập Việt Nam.`;

    return [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
    ];
  },
);

export default function ProductCollectionRoute() {
  const data = useLoaderData<ProductCollectionRouteLoader>();
  const rootData = useRootLoaderData();

  if (!data) return null;

  const { products, count, limit, offset, collection, slider_cards, collectionHandles } = data;
  const description = (collection.metadata?.description as string) || "";
  const origin = rootData?.requestOrigin || "https://kiraparfums.com";
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Trang chủ", url: `${origin}/` },
    { name: "Bộ sưu tập", url: `${origin}/collections` },
    { name: collection.title, url: `${origin}/collections/${collection.handle}` },
  ]);
  // Jump to the products when the fan deck opened this collection.
  useScrollToProducts();

  return (
    <div className="min-h-[max(calc(100vh-144px),_900px)] flex flex-col items-center w-full">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <HalfFanSlider
        sliderCards={slider_cards}
        activeHandle={collection.handle}
        collectionHandles={collectionHandles}
      />

      <Container id={PRODUCTS_SCROLL_TARGET_ID} className="w-full pb-16 mt-8 xl:mt-16 scroll-mt-28 xl:scroll-mt-32">

        <div className="relative mb-2 lg:mb-14 flex flex-col xl:flex-row items-center xl:items-end text-4xl xl:text-[110px] leading-normal xl:leading-[114px] text-[#321D14] mt-12 after:hidden xl:after:block after:content-[''] after:block after:w-1/2 after:h-[1px] after:bg-[#000000] after:absolute after:bottom-[32px] after:left-0">
          <p className="flex-1 font-title font-bold uppercase leading-none relative lg:top-[-18px] top-0">
            <span>This</span> <br className="hidden xl:block" />
            <span className="px-0 xl:pl-[14px] xl:pr-16 bg-white z-10 relative">is</span>
          </p>
          <div className="flex-1 flex items-center justify-center">
            <h1 className="inline-block justify-center bg-white z-10 relative lg:pl-16 px-1 text-center font-centuryBook block italic font-normal">
              {collection.title}
            </h1>
            <div className="relative h-10 xl:h-20 w-10 xl:w-20 z-10 top-[-5px] left-[-5px]">
              <img
                className="animate-rotate-bounce absolute top-0 left-0"
                src="/assets/images/home/cup.svg"
                alt="Cup"
              />
              <img
                className="reverse-animate-rotate-bounce absolute top-0 left-0"
                src="/assets/images/home/cup-bg.svg"
                alt="Cup"
              />
            </div>
          </div>
          <div className="flex-1" />
        </div>
        {description && (
          <div className="flex gap-4 sm:flex-row max-w-3xl mx-auto h-[84px] mb-6">
            <p className="text-lg font-montserrat font-regular text-[15px] leading-[26px] text-center text-[#000] flex-1">
              {description}
            </p>
          </div>
        )}
        <div className="flex flex-col gap-4 sm:flex-row">
          <div className="flex-1">
            <ProductListWithPagination
              products={products}
              paginationConfig={{ count, offset, limit }}
              context="products"
            />
          </div>
        </div>
      </Container>
    </div>
  );
}
