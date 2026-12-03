import { notFound } from "next/navigation";

import ProductDetailsClient from "@/components/products/ProductDetailsClient";
import { DEMO_PRODUCTS_SEED } from "@/lib/demo-store";

type ProductPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export const dynamic = "force-dynamic";

export default async function ProductPage({
  params,
}: ProductPageProps) {
  const { slug } = await params;

  const decodedSlug = decodeURIComponent(slug).trim();

  const product = DEMO_PRODUCTS_SEED.find((item) => item.slug === decodedSlug);
  if (!product) {
    notFound();
  }

  const relatedProducts = DEMO_PRODUCTS_SEED.filter(
    (item) =>
      item.category === product.category &&
      item.id !== product.id &&
      item.inStock
  ).slice(0, 4);

  return (
    <ProductDetailsClient
      product={product}
      relatedProducts={relatedProducts}
      initialReviews={[]}
      initialRating={product.rating}
      initialReviewCount={product.reviews}
    />
  );
}