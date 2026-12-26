import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import MessagePage from "@/components/MessagePage";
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
      <MessagePage
        title="We could not load this product"
        text="Please try again in a few minutes."
      />
    );
  }

  const product = products.find((item) => String(item.id) === id);

  if (!product) notFound();

  return (
    <ProductDetail
      key={product.id}
      product={product}
      otherProducts={products.filter((item) => item.id !== product.id)}
    />
  );
}

export default function ProductDetailPage({ params }: PageProps) {
  return (
    <Suspense
      fallback={
        <main className="product-detail-page" aria-busy="true">
          <div className="product-detail-container">
            <div className="product-detail-image" />
            <p role="status">Loading product...</p>
          </div>
        </main>
      }
    >
      <ProductContent params={params} />
    </Suspense>
  );
}
