
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

type Order = {
  id: number;
  customer_name: string;
  phone: string;
  email: string;
  city: string;
  payment_method: string;
  status: string;
  total_amount: number;
  created_at: string;
};

export default function AdminOrders() {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadOrders() {
      const { data } = await supabase.auth.getSession();

      if (!data.session) {
        router.replace("/admin/login");
        return;
      }

      const response = await fetch("/api/admin/orders", {
        headers: {
          Authorization: `Bearer ${data.session.access_token}`,
        },
      });

      const result = await response.json();

      if (!response.ok) {
        setError(result.error || "Unable to load orders.");
      } else {
        setOrders(result.orders || []);
      }

      setLoading(false);
    }

    loadOrders();
  }, [router]);

  return (
    <main className="min-h-screen bg-[#f7f8fa] p-8">
      <div className="max-w-6xl mx-auto">
        <button
          onClick={() => router.push("/admin")}
          className="text-[#14243a] mb-6"
        >
          ← Back to Dashboard
        </button>

        <h1 className="text-3xl font-semibold text-[#14243a] mb-2">
          REVIA Orders
        </h1>
        <p className="text-gray-500 mb-8">Manage customer orders</p>

        {loading && <p>Loading orders...</p>}
        {error && <p className="text-red-600">{error}</p>}

        {!loading && !error && (
          <div className="bg-white rounded-xl shadow-sm overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-100">
                <tr>
                  <th className="p-4">Order ID</th>
                  <th className="p-4">Customer</th>
                  <th className="p-4">Phone</th>
                  <th className="p-4">City</th>
                  <th className="p-4">Payment</th>
                  <th className="p-4">Total</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id} className="border-t">
                    <td className="p-4">#{order.id}</td>
                    <td className="p-4">{order.customer_name}</td>
                    <td className="p-4">{order.phone}</td>
                    <td className="p-4">{order.city}</td>
                    <td className="p-4">{order.payment_method}</td>
                    <td className="p-4">
                      PKR {Number(order.total_amount).toLocaleString()}
                    </td>
                    <td className="p-4">{order.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {orders.length === 0 && (
              <p className="p-6 text-gray-500">No orders found.</p>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
