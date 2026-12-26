import type { MetadataRoute } from "next";
import { getProducts } from "@/lib/products";
import { SITE_URL } from "@/lib/site-info";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await getProducts();
  const pages = ["", "/contact", "/delivery", "/returns", "/privacy"];

  return [
    ...pages.map((page) => ({ url: `${SITE_URL}${page}` })),
    ...products.map((product) => ({
      url: `${SITE_URL}/products/${product.id}`,
    })),
  ];
}
