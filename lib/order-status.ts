// Every status an order can have, in the order the work happens.
export const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "packed",
  "shipped",
  "delivered",
  "returned",
  "cancelled",
];

// The usual next step for each status, and the words on its button.
export const NEXT_STEP: Record<string, { status: string; label: string }> = {
  pending: { status: "confirmed", label: "Confirm order" },
  confirmed: { status: "packed", label: "Mark as packed" },
  packed: { status: "shipped", label: "Mark as shipped" },
  shipped: { status: "delivered", label: "Mark as delivered" },
};

// Orders that you still have to finish.
export const OPEN_STATUSES = ["pending", "confirmed", "packed", "shipped"];
