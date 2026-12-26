"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { readBag, saveBag, useBag } from "@/lib/bag";
import type { BagItem } from "@/lib/bag";
import { MAX_QUANTITY } from "@/lib/cart-limits";
import { PRODUCT_SIZES } from "@/lib/product-sizes";
import type { Product } from "@/lib/products";
import { supabase } from "@/lib/supabase";

type Bag = {
  products: Product[];
  productsChecked: boolean;
  items: (BagItem & { product: Product })[];
  count: number;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  addToBag: (productId: number, quantity?: number) => void;
  setQuantity: (productId: number, quantity: number) => void;
  refreshProducts: () => Promise<void>;
};

const BagContext = createContext<Bag | null>(null);

export function useShop() {
  const bag = useContext(BagContext);

  if (!bag) throw new Error("useShop must be used inside BagProvider");

  return bag;
}

export default function BagProvider({
  initialProducts,
  children,
}: {
  initialProducts: Product[];
  children: React.ReactNode;
}) {
  const savedItems = useBag();
  const [products, setProducts] = useState(initialProducts);
  const [productsChecked, setProductsChecked] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  // Gets the latest names and prices from Supabase.
  const refreshProducts = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from("products")
        .select("id, name, description, price, image_url, category")
        .order("id");

      if (error) {
        console.error("Products loading error:", error.message);
        return;
      }

      setProducts(
        (data || []).map((item) => ({
          id: item.id,
          name: item.name,
          category: item.category,
          size: PRODUCT_SIZES[item.name] || "",
          image: encodeURI(item.image_url),
          description: item.description || "",
          price: Number(item.price),
        }))
      );
    } catch (error) {
      console.error("Unexpected product error:", error);
    } finally {
      setProductsChecked(true);
    }
  }, []);

  const bag = useMemo<Bag>(() => {
    const items = savedItems.flatMap((item) => {
      const product = products.find((entry) => entry.id === item.id);
      return product ? [{ ...item, product }] : [];
    });

    // While products cannot be loaded, every saved item still counts.
    const counted = products.length === 0 ? savedItems : items;

    return {
      products,
      productsChecked,
      items,
      count: counted.reduce((total, item) => total + item.quantity, 0),
      isOpen,
      setIsOpen,
      refreshProducts,

      addToBag(productId, quantity = 1) {
        const saved = readBag();
        const isInBag = saved.some((item) => item.id === productId);

        saveBag(
          isInBag
            ? saved.map((item) =>
                item.id === productId
                  ? {
                      ...item,
                      quantity: Math.min(item.quantity + quantity, MAX_QUANTITY),
                    }
                  : item
              )
            : [...saved, { id: productId, quantity }]
        );
        setIsOpen(true);
      },

      setQuantity(productId, quantity) {
        saveBag(
          readBag()
            .map((item) =>
              item.id === productId
                ? { ...item, quantity: Math.min(quantity, MAX_QUANTITY) }
                : item
            )
            .filter((item) => item.quantity > 0)
        );
      },
    };
  }, [savedItems, products, productsChecked, isOpen, refreshProducts]);

  return <BagContext.Provider value={bag}>{children}</BagContext.Provider>;
}
