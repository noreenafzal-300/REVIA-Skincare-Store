// Change the delivery price here. All amounts are in PKR.
export const DELIVERY_FEE = 200;
export const FREE_DELIVERY_FROM = 5000;

export function getDeliveryFee(subtotal: number) {
  return subtotal >= FREE_DELIVERY_FROM ? 0 : DELIVERY_FEE;
}

export function formatDeliveryFee(fee: number) {
  return fee === 0 ? "Free" : `PKR ${fee.toLocaleString("en-PK")}`;
}
