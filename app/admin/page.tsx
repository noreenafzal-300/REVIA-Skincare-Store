"use client";

import { useState } from "react";
import Link from "next/link";
import {
  countByStatus,
  filterByPeriod,
  formatPrice,
  getBestSellers,
  getSummary,
  PERIODS,
} from "@/lib/admin-orders";
import { ORDER_STATUSES } from "@/lib/order-status";
import { supabase } from "@/lib/supabase";
import { useAdminOrders } from "@/lib/use-admin-orders";

export default function AdminDashboard() {
  const { orders, email, loading, error } = useAdminOrders();
  const [period, setPeriod] = useState("all");

  async function handleLogout() {
    await supabase.auth.signOut();
    // A full page load clears customer data from the browser's memory.
    window.location.replace("/admin/login");
  }

  const periodOrders = filterByPeriod(orders, period);
  const summary = getSummary(periodOrders);
  const counts = countByStatus(periodOrders);
  const bestSellers = getBestSellers(periodOrders);

  const tiles = [
    {
      label: "Total earnings",
      value: formatPrice(summary.earnings),
      hint: `From ${summary.deliveredCount} delivered ${
        summary.deliveredCount === 1 ? "order" : "orders"
      }, with tax and delivery`,
    },
    {
      label: "Total tax",
      value: formatPrice(summary.tax),
      hint: "Sales tax collected on delivered orders",
    },
    {
      label: "Earnings after tax",
      value: formatPrice(summary.afterTax),
      hint: `Includes ${formatPrice(summary.delivery)} for delivery`,
    },
    {
      label: "Still to collect",
      value: formatPrice(summary.openAmount),
      hint: `From ${summary.openCount} open ${
        summary.openCount === 1 ? "order" : "orders"
      }`,
    },
    {
      label: "Average order",
      value: formatPrice(summary.averageOrder),
      hint: "Delivered orders only",
    },
    {
      label: "Returned",
      value: formatPrice(summary.returnedAmount),
      hint: `${summary.returnedCount} returned, ${summary.returnRate.toFixed(
        0
      )}% of finished deliveries`,
    },
  ];

  return (
    <main className="admin-page">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1>Admin Dashboard</h1>
            {email && <p className="mt-1 text-muted">Signed in as: {email}</p>}
          </div>

          <div className="flex flex-wrap gap-3">
            <Link href="/admin/orders" className="button">
              Open order book
            </Link>
            <button
              onClick={handleLogout}
              type="button"
              className="button button-outline"
            >
              Logout
            </button>
          </div>
        </header>

        {loading && <p>Loading dashboard...</p>}
        {error && (
          <p role="alert" className="text-error">
            {error}
          </p>
        )}

        {!loading && !error && (
          <>
            <label className="mb-6 flex flex-wrap items-center gap-3">
              Orders placed
              <select
                className="admin-field"
                value={period}
                onChange={(event) => setPeriod(event.target.value)}
              >
                {PERIODS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

            <dl className="admin-tiles">
              {tiles.map((tile) => (
                <div key={tile.label} className="admin-tile">
                  <dt>{tile.label}</dt>
                  <dd className="admin-figure">{tile.value}</dd>
                  <dd className="admin-hint">{tile.hint}</dd>
                </div>
              ))}
            </dl>

            <h2 className="mt-12 mb-4">Orders by status</h2>
            <ul className="admin-steps">
              {ORDER_STATUSES.map((status) => (
                <li key={status}>
                  <Link
                    href={`/admin/orders?status=${status}&period=${period}`}
                  >
                    <strong>{counts[status]}</strong>
                    {status}
                  </Link>
                </li>
              ))}
            </ul>

            <h2 className="mt-12 mb-4">Best sellers</h2>
            <div className="admin-panel admin-table">
              {bestSellers.length === 0 ? (
                <p className="p-6 text-muted">
                  Products appear here after an order is delivered.
                </p>
              ) : (
                <table className="w-full text-left">
                  <thead>
                    <tr>
                      <th className="p-4">Product</th>
                      <th className="p-4 text-right">Sold</th>
                      <th className="p-4 text-right">Sales</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bestSellers.map((product) => (
                      <tr key={product.id} className="border-t">
                        <td className="p-4">{product.name}</td>
                        <td className="p-4 text-right">{product.quantity}</td>
                        <td className="p-4 text-right">
                          {formatPrice(product.amount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
