"use client";

import { Fragment, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { ORDER_STATUSES } from "@/lib/order-status";

type OrderItem = {
  order_id: number;
  product_id: number;
  product_name: string;
  quantity: number;
  unit_price: number;
};

type Order = {
  id: number;
  customer_name: string;
  phone: string;
  email: string | null;
  address: string;
  city: string;
  postal_code: string | null;
  country: string | null;
  billing_address: string | null;
  billing_same_as_shipping: boolean | null;
  payment_method: string;
  status: string;
  total_amount: number;
  created_at: string | null;
  items: OrderItem[];
};

function formatPrice(amount: number) {
  return `PKR ${Number(amount).toLocaleString("en-PK")}`;
}

function formatDate(value: string | null) {
  if (!value) return "Not recorded";

  const hasTimeZone = /(Z|[+-]\d{2}:?\d{2})$/.test(value);

  return new Date(hasTimeZone ? value : `${value}Z`).toLocaleString("en-GB", {
    timeZone: "Asia/Karachi",
    dateStyle: "medium",
    timeStyle: "short",
  });
}

// The part of the total that is not products.
function getDeliveryPaid(order: Order) {
  const products = order.items.reduce(
    (total, item) => total + Number(item.unit_price) * item.quantity,
    0
  );

  return Number(order.total_amount) - products;
}

export default function AdminOrders() {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [openOrderId, setOpenOrderId] = useState<number | null>(null);
  const [savingOrderId, setSavingOrderId] = useState<number | null>(null);
  const [statusMessage, setStatusMessage] = useState("");
  const [statusFailed, setStatusFailed] = useState(false);

  useEffect(() => {
    async function loadOrders() {
      try {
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
          setError("");
          setOrders(result.orders || []);
        }
      } catch {
        setError("Unable to load orders. Please refresh the page.");
      }

      setLoading(false);
    }

    loadOrders();
  }, [router]);

  async function changeStatus(orderId: number, status: string) {
    setSavingOrderId(orderId);
    setStatusMessage("");
    setStatusFailed(false);

    try {
      const { data } = await supabase.auth.getSession();

      if (!data.session) {
        router.replace("/admin/login");
        return;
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
        setStatusFailed(true);
        setStatusMessage(
          `Order #${orderId} was not changed. ${result.error || ""}`
        );
        return;
      }

      setOrders((previous) =>
        previous.map((order) =>
          order.id === orderId ? { ...order, status } : order
        )
      );
      setStatusMessage(`Order #${orderId} is now ${status}.`);
    } catch {
      setStatusFailed(true);
      setStatusMessage(
        `Order #${orderId} was not changed. Please check your connection.`
      );
    } finally {
      setSavingOrderId(null);
    }
  }

  return (
    <main className="min-h-screen bg-[#f7f8fa] px-8 pb-8 pt-20">
      <div className="max-w-6xl mx-auto">
        <button
          type="button"
          onClick={() => router.push("/admin")}
          className="text-[#14243a] mb-6"
        >
          ← Back to Dashboard
        </button>

        <h1 className="text-3xl font-semibold text-[#14243a] mb-2">
          REVIA Orders
        </h1>
        <p className="text-gray-500 mb-8">
          Latest 200 orders. Click View to see products and address.
        </p>

        {loading && <p>Loading orders...</p>}
        {error && <p className="text-red-600">{error}</p>}

        <p
          role="status"
          className={`mb-4 min-h-6 ${
            statusFailed ? "text-red-600" : "text-green-700"
          }`}
        >
          {statusMessage}
        </p>

        {!loading && !error && (
          <div className="bg-white rounded-xl shadow-sm overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-100">
                <tr>
                  <th className="p-4">Order</th>
                  <th className="p-4">Date</th>
                  <th className="p-4">Customer</th>
                  <th className="p-4">City</th>
                  <th className="p-4">Payment</th>
                  <th className="p-4">Total</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Details</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => {
                  const isOpen = openOrderId === order.id;

                  return (
                    <Fragment key={order.id}>
                      <tr className="border-t">
                        <td className="p-4">#{order.id}</td>
                        <td className="p-4">{formatDate(order.created_at)}</td>
                        <td className="p-4">{order.customer_name}</td>
                        <td className="p-4">{order.city}</td>
                        <td className="p-4">{order.payment_method}</td>
                        <td className="p-4">
                          {formatPrice(order.total_amount)}
                        </td>
                        <td className="p-4">
                          <select
                            aria-label={`Status of order ${order.id}`}
                            className="border rounded-lg p-2 bg-white capitalize"
                            value={order.status}
                            disabled={savingOrderId !== null}
                            onChange={(event) =>
                              changeStatus(order.id, event.target.value)
                            }
                          >
                            {!ORDER_STATUSES.includes(order.status) && (
                              <option value={order.status}>
                                {order.status}
                              </option>
                            )}
                            {ORDER_STATUSES.map((status) => (
                              <option key={status} value={status}>
                                {status}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="p-4">
                          <button
                            type="button"
                            className="underline text-[#14243a]"
                            aria-expanded={isOpen}
                            onClick={() =>
                              setOpenOrderId(isOpen ? null : order.id)
                            }
                          >
                            {isOpen ? "Hide" : "View"}
                          </button>
                        </td>
                      </tr>

                      {isOpen && (
                        <tr className="bg-[#f7f8fa]">
                          <td colSpan={8} className="p-6">
                            <div className="grid gap-8 md:grid-cols-2">
                              <div>
                                <h2 className="font-semibold text-[#14243a] mb-3">
                                  Products to pack
                                </h2>

                                {order.items.length === 0 ? (
                                  <p className="text-red-600">
                                    No products were saved for this order.
                                  </p>
                                ) : (
                                  <ul className="space-y-2">
                                    {order.items.map((item) => (
                                      <li key={item.product_id}>
                                        {item.quantity} × {item.product_name}{" "}
                                        ({formatPrice(item.unit_price)} each)
                                      </li>
                                    ))}
                                  </ul>
                                )}

                                {order.items.length > 0 &&
                                  getDeliveryPaid(order) > 0 && (
                                    <p className="mt-3">
                                      Delivery:{" "}
                                      {formatPrice(getDeliveryPaid(order))}
                                    </p>
                                  )}
                              </div>

                              <div>
                                <h2 className="font-semibold text-[#14243a] mb-3">
                                  Deliver to
                                </h2>
                                <p>{order.customer_name}</p>
                                <p>{order.address}</p>
                                <p>
                                  {order.city} {order.postal_code}
                                </p>
                                <p>{order.country}</p>
                                <p className="mt-3">Phone: {order.phone}</p>
                                <p>Email: {order.email || "Not provided"}</p>

                                {order.billing_same_as_shipping === false && (
                                  <p className="mt-3">
                                    Billing address: {order.billing_address}
                                  </p>
                                )}
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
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
