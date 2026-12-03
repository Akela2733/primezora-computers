import { getCatalogCategories, normalizeCategorySlug } from "@/lib/categories";
import { getStorefrontContent } from "@/lib/storefront-content";
import { DEMO_PRODUCTS_SEED } from "@/lib/demo-store";

import ShopClient from "./ShopClient";

export const dynamic = "force-dynamic";

export default async function ShopPage() {
  const [categories, content] = await Promise.all([
    getCatalogCategories(),
    getStorefrontContent(),
  ]);
  const productRecords = [...DEMO_PRODUCTS_SEED].sort((a, b) =>
    (b.createdAt ?? "").localeCompare(a.createdAt ?? "")
  );
  const brands = [...new Set(productRecords.map(({ brand }) => brand))].sort();

  return (
    <ShopClient
      products={productRecords}
      categories={categories.map((category) => ({
        id: category.id,
        name: category.name,
        slug: category.slug,
        image: category.image,
        productCategories: category.productCategories,
        productCount: productRecords.filter((product) =>
          category.productCategories.includes(
            normalizeCategorySlug(product.category)
          )
        ).length,
      }))}
      brands={brands}
      content={content.shop}
      hero={content.home.hero}
      categoryContent={content.home.categories}
    />
  );
}