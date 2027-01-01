"use client";

import { Fragment, useState } from "react";
import { flushSync } from "react-dom";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import PackingSlip from "@/components/admin/PackingSlip";
import {
  countByStatus,
  filterByPeriod,
  formatDate,
  formatPrice,
  getDeliveryPaid,
  getTaxPaid,
  ordersToCsv,
  PERIODS,
  searchOrders,
  type Order,
} from "@/lib/admin-orders";
import { NEXT_STEP, ORDER_STATUSES } from "@/lib/order-status";
import { useAdminOrders } from "@/lib/use-admin-orders";

const PAGE_SIZE = 25;

export default function OrderBook() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { orders, loading, error, changeStatus } = useAdminOrders();

  const [search, setSearch] = useState("");
  const [shownCount, setShownCount] = useState(PAGE_SIZE);
  const [openOrderId, setOpenOrderId] = useState<number | null>(null);
  const [savingOrderId, setSavingOrderId] = useState<number | null>(null);
  const [message, setMessage] = useState({ text: "", failed: false });
  const [slipOrder, setSlipOrder] = useState<Order | null>(null);

  // The chosen tab and dates stay in the page address.
  const status = searchParams.get("status") ?? "all";
  const period = searchParams.get("period") ?? "all";

  const foundOrders = searchOrders(filterByPeriod(orders, period), search);
  const counts = countByStatus(foundOrders);
  const shownOrders =
    status === "all"
      ? foundOrders
      : foundOrders.filter((order) => order.status === status);

  function setFilters(nextStatus: string, nextPeriod: string) {
    setShownCount(PAGE_SIZE);
    router.replace(
      `/admin/orders?status=${nextStatus}&period=${nextPeriod}`,
      { scroll: false }
    );
  }

  async function saveStatus(orderId: number, nextStatus: string) {
    setSavingOrderId(orderId);
    setMessage({ text: "", failed: false });

    const problem = await changeStatus(orderId, nextStatus);

    setMessage(
      problem
        ? { text: `Order #${orderId} was not changed. ${problem}`, failed: true }
        : { text: `Order #${orderId} is now ${nextStatus}.`, failed: false }
    );
    setSavingOrderId(null);
  }

  function printSlip(order: Order) {
    // The slip must be on the page before the print window opens.
    flushSync(() => setSlipOrder(order));
    window.print();
  }

  function downloadCsv() {
    const url = URL.createObjectURL(
      new Blob([ordersToCsv(shownOrders)], { type: "text/csv;charset=utf-8" })
    );
    const link = document.createElement("a");

    link.href = url;
    link.download = `revia-orders-${status}.csv`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <main className="admin-page">
      <div className="admin-screen mx-auto max-w-7xl">
        <Link href="/admin" className="text-button mb-6 inline-block">
          Back to Dashboard
        </Link>

        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <h1>Order Book</h1>
          <button
            type="button"
            className="button button-outline"
            disabled={shownOrders.length === 0}
            onClick={downloadCsv}
          >
            Download for Excel
          </button>
        </header>

        {loading && <p>Loading orders...</p>}
        {error && (
          <p role="alert" className="text-error">
            {error}
          </p>
        )}

        {!loading && !error && (
          <>
            <div className="mb-5 flex flex-wrap gap-3">
              <input
                type="search"
                aria-label="Search orders"
                placeholder="Order number, name, phone or city"
                className="admin-field w-full sm:w-96"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setShownCount(PAGE_SIZE);
                }}
              />
              <select
                aria-label="Orders placed"
                className="admin-field"
                value={period}
                onChange={(event) => setFilters(status, event.target.value)}
              >
                {PERIODS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="admin-tabs" role="group" aria-label="Order status">
              {["all", ...ORDER_STATUSES].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  aria-pressed={status === tab}
                  onClick={() => setFilters(tab, period)}
                >
                  {tab} ({tab === "all" ? foundOrders.length : counts[tab]})
                </button>
              ))}
            </div>

            <p
              role="status"
              className={`my-4 min-h-6 ${
                message.failed ? "text-error" : "text-success"
              }`}
            >
              {message.text}
            </p>

            <div className="admin-panel admin-table">
              <table className="w-full text-left">
                <thead>
                  <tr>
                    <th className="p-4">Order</th>
                    <th className="p-4">Date</th>
                    <th className="p-4">Customer</th>
                    <th className="p-4">City</th>
                    <th className="p-4">Total</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Next step</th>
                    <th className="p-4">Details</th>
                  </tr>
                </thead>
                <tbody>
                  {shownOrders.slice(0, shownCount).map((order) => {
                    const isOpen = openOrderId === order.id;
                    const nextStep = NEXT_STEP[order.status];
                    const delivery = getDeliveryPaid(order);

                    return (
                      <Fragment key={order.id}>
                        <tr className="border-t">
                          <td className="p-4">#{order.id}</td>
                          <td className="p-4">
                            {formatDate(order.created_at)}
                          </td>
                          <td className="p-4">{order.customer_name}</td>
                          <td className="p-4">{order.city}</td>
                          <td className="p-4 whitespace-nowrap">
                            {formatPrice(order.total_amount)}
                          </td>
                          <td className="p-4">
                            <select
                              aria-label={`Status of order ${order.id}`}
                              className="admin-status"
                              data-status={order.status}
                              value={order.status}
                              disabled={savingOrderId !== null}
                              onChange={(event) =>
                                saveStatus(order.id, event.target.value)
                              }
                            >
                              {!ORDER_STATUSES.includes(order.status) && (
                                <option value={order.status}>
                                  {order.status}
                                </option>
                              )}
                              {ORDER_STATUSES.map((option) => (
                                <option key={option} value={option}>
                                  {option}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="p-4 whitespace-nowrap">
                            {nextStep ? (
                              <button
                                type="button"
                                className="button"
                                aria-label={`${nextStep.label}, order ${order.id}`}
                                disabled={savingOrderId !== null}
                                onClick={() =>
                                  saveStatus(order.id, nextStep.status)
                                }
                              >
                                {savingOrderId === order.id
                                  ? "Saving..."
                                  : nextStep.label}
                              </button>
                            ) : (
                              <span className="text-muted">Finished</span>
                            )}
                          </td>
                          <td className="p-4">
                            <button
                              type="button"
                              className="text-button"
                              aria-label={`${isOpen ? "Hide" : "View"} order ${order.id}`}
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
                          <tr className="bg-mist">
                            <td colSpan={8} className="p-6">
                              <div className="grid gap-8 md:grid-cols-2">
                                <div>
                                  <h2 className="mb-3 text-xl">
                                    Products to pack
                                  </h2>

                                  {order.items.length === 0 ? (
                                    <p className="text-error">
                                      No products were saved for this order.
                                    </p>
                                  ) : (
                                    <>
                                      <ul className="space-y-2">
                                        {order.items.map((item) => (
                                          <li key={item.product_id}>
                                            {item.quantity} ×{" "}
                                            {item.product_name} (
                                            {formatPrice(item.unit_price)} each)
                                          </li>
                                        ))}
                                      </ul>
                                      <p className="mt-3">
                                        Delivery:{" "}
                                        {delivery === 0
                                          ? "Free"
                                          : formatPrice(delivery)}
                                      </p>
                                      <p>
                                        Tax: {formatPrice(getTaxPaid(order))}
                                      </p>
                                    </>
                                  )}

                                  <p>Payment: {order.payment_method}</p>

                                  <button
                                    type="button"
                                    className="button button-outline mt-5"
                                    onClick={() => printSlip(order)}
                                  >
                                    Print packing slip
                                  </button>
                                </div>

                                <div>
                                  <h2 className="mb-3 text-xl">Deliver to</h2>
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

              {shownOrders.length === 0 && (
                <p className="p-6 text-muted">No orders found.</p>
              )}
            </div>

            {shownOrders.length > shownCount && (
              <button
                type="button"
                className="button button-outline mt-6"
                onClick={() => setShownCount(shownCount + PAGE_SIZE)}
              >
                Show more orders
              </button>
            )}
          </>
        )}
      </div>

      {slipOrder && <PackingSlip order={slipOrder} />}
    </main>
  );
}
