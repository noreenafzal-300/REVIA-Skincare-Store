import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import ProductDetail from "@/components/ProductDetail";
import { getProducts } from "@/lib/products";

type PageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { id } = await params;
  const products = await getProducts();
  const product = products.find((item) => String(item.id) === id);

  if (!product) return { title: "Product" };

  return {
    title: product.name,
    description: product.description,
    openGraph: { title: product.name, images: [product.image] },
  };
}

async function ProductContent({ params }: PageProps) {
  const { id } = await params;
  const products = await getProducts();

  if (products.length === 0) {
    return (
      <main className="product-not-found">
        <h1>We could not load this product</h1>
        <p>Please try again in a few minutes.</p>
        <Link href="/">Return to REVIA Homepage</Link>
      </main>
    );
  }

  const product = products.find((item) => String(item.id) === id);

  if (!product) notFound();

  return <ProductDetail product={product} />;
}

export default function ProductDetailPage({ params }: PageProps) {
  return (
    <Suspense
      fallback={
        <main className="product-not-found">
          <h1>Loading Product...</h1>
        </main>
      }
    >
      <ProductContent params={params} />
    </Suspense>
  );
}
