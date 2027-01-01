"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { Order } from "@/lib/admin-orders";
import { supabase } from "@/lib/supabase";

// Loads every order for the administration pages.
export function useAdminOrders() {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadOrders() {
      try {
        const { data } = await supabase.auth.getSession();

        if (!data.session) {
          router.replace("/admin/login");
          return;
        }

        const response = await fetch("/api/admin/orders", {
          cache: "no-store",
          headers: { Authorization: `Bearer ${data.session.access_token}` },
        });
        const result = await response.json();

        if (!active) return;

        setEmail(data.session.user.email ?? "");

        if (response.ok) {
          setError("");
          setOrders(result.orders ?? []);
        } else {
          setError(result.error || "Unable to load orders.");
        }
      } catch {
        if (!active) return;
        setError("Unable to load orders. Please refresh the page.");
      }

      setLoading(false);
    }

    loadOrders();

    return () => {
      active = false;
    };
  }, [router]);

  // Returns an error message, or an empty string when the status was saved.
  async function changeStatus(orderId: number, status: string) {
    try {
      const { data } = await supabase.auth.getSession();

      if (!data.session) {
        router.replace("/admin/login");
        return "Please sign in again.";
      }

      const response = await fetch("/api/admin/orders", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${data.session.access_token}`,
        },
        body: JSON.stringify({ orderId, status }),
      });
      const result = await response.json();

      if (!response.ok) {
        return result.error || "Unable to save the new status.";
      }

      setOrders((previous) =>
        previous.map((order) =>
          order.id === orderId ? { ...order, status } : order
        )
      );
      return "";
    } catch {
      return "Please check your connection.";
    }
  }

  return { orders, email, loading, error, changeStatus };
}
