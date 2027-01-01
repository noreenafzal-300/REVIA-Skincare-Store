import { OPEN_STATUSES, ORDER_STATUSES } from "@/lib/order-status";

export type OrderItem = {
  order_id: number;
  product_id: number;
  product_name: string;
  quantity: number;
  unit_price: number;
};

export type Order = {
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
  // Empty on orders placed before tax was added to the shop.
  tax_amount?: number | null;
  delivery_fee?: number | null;
  created_at: string | null;
  items: OrderItem[];
};

export const PERIODS = [
  { value: "all", label: "All time" },
  { value: "today", label: "Today" },
  { value: "7", label: "Last 7 days" },
  { value: "30", label: "Last 30 days" },
  { value: "month", label: "This month" },
];

const TIME_ZONE = "Asia/Karachi";

export function formatPrice(amount: number) {
  return `PKR ${Math.round(Number(amount)).toLocaleString("en-PK")}`;
}

// Dates without a time zone were saved in UTC.
function toDate(value: string) {
  const hasTimeZone = /(Z|[+-]\d{2}:?\d{2})$/.test(value);

  return new Date(hasTimeZone ? value : `${value}Z`);
}

export function formatDate(value: string | null) {
  if (!value) return "Not recorded";

  return toDate(value).toLocaleString("en-GB", {
    timeZone: TIME_ZONE,
    dateStyle: "medium",
    timeStyle: "short",
  });
}

// The day in Pakistan, written like 2026-12-31.
function getDay(date: Date) {
  return date.toLocaleDateString("en-CA", { timeZone: TIME_ZONE });
}

export function filterByPeriod(orders: Order[], period: string) {
  if (period === "all") return orders;

  const now = new Date();
  let firstDay = getDay(now);

  if (period === "month") {
    firstDay = `${firstDay.slice(0, 7)}-01`;
  } else if (period !== "today") {
    const days = Number(period) - 1;
    firstDay = getDay(new Date(now.getTime() - days * 24 * 60 * 60 * 1000));
  }

  return orders.filter(
    (order) => order.created_at && getDay(toDate(order.created_at)) >= firstDay
  );
}

export function getProductTotal(order: Order) {
  return order.items.reduce(
    (total, item) => total + Number(item.unit_price) * item.quantity,
    0
  );
}

// Orders placed before tax was added have no tax.
export function getTaxPaid(order: Order) {
  return Number(order.tax_amount ?? 0);
}

export function getDeliveryPaid(order: Order) {
  if (order.delivery_fee != null) return Number(order.delivery_fee);

  // Older orders: the part of the total that is not products.
  if (order.items.length === 0) return 0;

  return Math.max(0, Number(order.total_amount) - getProductTotal(order));
}

export function countByStatus(orders: Order[]) {
  const counts: Record<string, number> = {};

  for (const status of ORDER_STATUSES) counts[status] = 0;
  for (const order of orders) {
    counts[order.status] = (counts[order.status] ?? 0) + 1;
  }

  return counts;
}

function addTotals(orders: Order[]) {
  return orders.reduce((total, order) => total + Number(order.total_amount), 0);
}

// Orders are Cash on Delivery, so money is earned when an order is delivered.
export function getSummary(orders: Order[]) {
  const delivered = orders.filter((order) => order.status === "delivered");
  const open = orders.filter((order) => OPEN_STATUSES.includes(order.status));
  const returned = orders.filter((order) => order.status === "returned");

  const earnings = addTotals(delivered);
  const tax = delivered.reduce(
    (total, order) => total + getTaxPaid(order),
    0
  );
  const finished = delivered.length + returned.length;

  return {
    earnings,
    tax,
    afterTax: earnings - tax,
    delivery: delivered.reduce(
      (total, order) => total + getDeliveryPaid(order),
      0
    ),
    deliveredCount: delivered.length,
    averageOrder: delivered.length ? earnings / delivered.length : 0,
    openAmount: addTotals(open),
    openCount: open.length,
    returnedAmount: addTotals(returned),
    returnedCount: returned.length,
    returnRate: finished ? (returned.length / finished) * 100 : 0,
  };
}

export function getBestSellers(orders: Order[]) {
  const products = new Map<
    number,
    { id: number; name: string; quantity: number; amount: number }
  >();

  for (const order of orders) {
    if (order.status !== "delivered") continue;

    for (const item of order.items) {
      const product = products.get(item.product_id) ?? {
        id: item.product_id,
        name: item.product_name,
        quantity: 0,
        amount: 0,
      };

      product.quantity += item.quantity;
      product.amount += Number(item.unit_price) * item.quantity;
      products.set(item.product_id, product);
    }
  }

  return [...products.values()]
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 5);
}

export function searchOrders(orders: Order[], search: string) {
  const text = search.trim().toLowerCase();

  if (!text) return orders;
  if (/^#\d+$/.test(text)) {
    return orders.filter((order) => `#${order.id}` === text);
  }

  // A phone number can be typed with spaces, dashes or +.
  const digits = /^[\d\s+-]+$/.test(text) ? text.replace(/\D/g, "") : "";

  return orders.filter(
    (order) =>
      String(order.id) === text ||
      [order.customer_name, order.city, order.email]
        .some((value) => value?.toLowerCase().includes(text)) ||
      (digits.length >= 3 &&
        String(order.phone).replace(/\D/g, "").includes(digits))
  );
}

// Text for one cell of a spreadsheet file.
function toCell(value: string | number | null) {
  let text = String(value ?? "");

  // Customers type this text. A spreadsheet must not run it as a formula.
  if (typeof value === "string" && /^[=+\-@\t\r]/.test(text)) {
    text = `'${text}`;
  }

  return `"${text.replace(/"/g, '""')}"`;
}

export function ordersToCsv(orders: Order[]) {
  const header = [
    "Order", "Date", "Status", "Customer", "Phone", "Email", "City",
    "Address", "Products", "Product total", "Delivery", "Total",
    "Tax", "Payment",
  ];

  const rows = orders.map((order) => [
    order.id,
    formatDate(order.created_at),
    order.status,
    order.customer_name,
    // The word stops Excel from changing long phone numbers.
    `Tel ${order.phone}`,
    order.email,
    order.city,
    order.address,
    order.items
      .map((item) => `${item.quantity} x ${item.product_name}`)
      .join("; "),
    getProductTotal(order),
    getDeliveryPaid(order),
    Number(order.total_amount),
    getTaxPaid(order),
    order.payment_method,
  ]);

  // The first character tells Excel that the file can contain any language.
  return (
    "\uFEFF" +
    [header, ...rows].map((row) => row.map(toCell).join(",")).join("\r\n")
  );
}
