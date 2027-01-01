import { SITE_URL } from "@/lib/site-info";

type OrderAlert = {
  orderId: number;
  items: { product_name: string; quantity: number }[];
  taxAmount: number;
  deliveryFee: number;
  totalAmount: number;
};

function formatPrice(amount: number) {
  return `PKR ${amount.toLocaleString("en-PK")}`;
}

// Emails the shop owner about a new order. Use this on the server only.
// The email has no customer details. Those stay in the protected admin.
export async function sendOrderAlert(order: OrderAlert) {
  const apiKey = process.env.RESEND_API_KEY;
  // Add ORDER_ALERT_EMAIL only if alerts should go to another address.
  const to = process.env.ORDER_ALERT_EMAIL || process.env.ADMIN_EMAIL;

  if (!apiKey || !to) {
    console.warn("Order alert not sent: RESEND_API_KEY is not set.");
    return;
  }

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "REVIA Orders <onboarding@resend.dev>",
        to: [to],
        subject: `New order #${order.orderId}: ${formatPrice(order.totalAmount)}`,
        text: [
          `You have a new REVIA order, #${order.orderId}.`,
          "",
          ...order.items.map(
            (item) => `${item.quantity} x ${item.product_name}`
          ),
          "",
          `Sales tax: ${formatPrice(order.taxAmount)}`,
          `Delivery: ${
            order.deliveryFee === 0 ? "Free" : formatPrice(order.deliveryFee)
          }`,
          `Total to collect: ${formatPrice(order.totalAmount)}`,
          "",
          "See the customer and delivery address in your order book:",
          `${SITE_URL}/admin/orders?status=pending`,
        ].join("\n"),
      }),
      signal: AbortSignal.timeout(10000),
    });

    if (!response.ok) {
      console.error(
        `Order alert for #${order.orderId} failed:`,
        response.status,
        await response.text()
      );
    }
  } catch (error) {
    // The order is already saved, so a failed email must not stop anything.
    console.error(`Order alert for #${order.orderId} failed:`, error);
  }
}
