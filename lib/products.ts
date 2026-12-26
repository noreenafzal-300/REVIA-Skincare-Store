import { cacheLife } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import { PRODUCT_SIZES } from "@/lib/product-sizes";

export type Product = {
  id: number;
  name: string;
  category: string;
  size: string;
  image: string;
  description: string;
  price: number;
};

// Loads the products on the server, so Google can read them.
// Returns an empty list if Supabase cannot be reached.
export async function getProducts(): Promise<Product[]> {
  "use cache";
  cacheLife("minutes");

  try {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { auth: { autoRefreshToken: false, persistSession: false } }
    );

    const { data, error } = await supabase
      .from("products")
      .select("id, name, description, price, image_url, category")
      .order("id");

    if (error) {
      console.error("Products loading error:", error.message);
      return [];
    }

    return (data || []).map((item) => ({
      id: item.id,
      name: item.name,
      category: item.category,
      size: PRODUCT_SIZES[item.name] || "",
      image: encodeURI(item.image_url),
      description: item.description || "",
      price: Number(item.price),
    }));
  } catch (error) {
    console.error("Unexpected product error:", error);
    return [];
  }
}
