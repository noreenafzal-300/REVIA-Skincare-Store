import { Suspense } from "react";
import OrderBook from "@/components/admin/OrderBook";

export default function AdminOrdersPage() {
  return (
    <Suspense fallback={<main className="admin-page">Loading orders...</main>}>
      <OrderBook />
    </Suspense>
  );
}
