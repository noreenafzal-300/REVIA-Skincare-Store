
"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Product = {
  id: number;
  name: string;
  description: string;
  price: number;
  image_url: string;
  category: string;
};

export default function SupabaseTest() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function getProducts() {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .order("id", { ascending: true });

      if (error) {
        setError(error.message);
      } else {
        setProducts(data || []);
      }

      setLoading(false);
    }

    getProducts();
  }, []);

  return (
    <main style={{ padding: "40px", fontFamily: "Arial" }}>
      <h1>REVIA Products Database</h1>

      {loading && <p>Loading products...</p>}

      {error && <p style={{ color: "red" }}>{error}</p>}

      {!loading && !error && (
        <>
          <h2>Products Found: {products.length}</h2>

          {products.map((product) => (
            <div
              key={product.id}
              style={{
                border: "1px solid #ddd",
                padding: "20px",
                marginBottom: "20px",
                maxWidth: "450px",
              }}
            >
              <h3>{product.name}</h3>

              <p>{product.category}</p>

              <p>{product.description}</p>

              <h3>Rs. {Number(product.price).toLocaleString("en-PK")}</h3>

              <p>Image: {product.image_url}</p>
            </div>
          ))}
        </>
      )}
    </main>
  );
}
