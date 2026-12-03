import { normalizeCategorySlug } from "@/lib/category-normalization";
import { DEMO_STATE } from "@/lib/demo-store";

export { normalizeCategorySlug } from "@/lib/category-normalization";

export type CatalogCategory = {
  id: string;
  name: string;
  slug: string;
  image: string | null;
  productCategories: string[];
};

export async function getCatalogCategories(): Promise<CatalogCategory[]> {
  const categories: CatalogCategory[] = DEMO_STATE.categories
    .filter((category) => category.isActive)
    .map((category) => {
      const categoryKeys = new Set([
        normalizeCategorySlug(category.name),
        normalizeCategorySlug(category.slug),
      ]);
      return {
      id: category.id,
      name: category.name,
      slug: category.slug,
      image: category.image,
        productCategories: DEMO_STATE.products
          .map(({ category: productCategory }) => productCategory)
          .filter((productCategory) =>
            categoryKeys.has(normalizeCategorySlug(productCategory))
          ),
      };
    });

  return categories.sort((a, b) => a.name.localeCompare(b.name));
}
