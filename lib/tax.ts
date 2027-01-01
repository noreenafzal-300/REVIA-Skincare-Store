// Change the sales tax rate here. 5 means 5%.
// The tax is added to the product prices at checkout, not to the delivery cost.
export const TAX_RATE = 5;

// The tax for this product total, in whole rupees.
export function getTax(subtotal: number) {
  return Math.round((subtotal * TAX_RATE) / 100);
}
