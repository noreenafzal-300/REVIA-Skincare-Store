import {
  formatDate,
  formatPrice,
  getDeliveryPaid,
  getProductTotal,
  getTaxPaid,
  type Order,
} from "@/lib/admin-orders";

// This part is hidden on the screen and shows only when you print.
export default function PackingSlip({ order }: { order: Order }) {
  const delivery = getDeliveryPaid(order);
  const tax = getTaxPaid(order);

  return (
    <section className="packing-slip">
      <h1>REVIA</h1>
      <p className="mt-2">
        Order #{order.id}, {formatDate(order.created_at)}
      </p>

      <h2 className="mt-8 mb-2">Deliver to</h2>
      <p>{order.customer_name}</p>
      <p>{order.address}</p>
      <p>
        {order.city} {order.postal_code}
      </p>
      <p>{order.country}</p>
      <p>Phone: {order.phone}</p>

      <table className="mt-8 w-full text-left">
        <thead>
          <tr>
            <th>Product</th>
            <th className="text-right">Quantity</th>
            <th className="text-right">Price</th>
            <th className="text-right">Amount</th>
          </tr>
        </thead>
        <tbody>
          {order.items.map((item) => (
            <tr key={item.product_id}>
              <td>{item.product_name}</td>
              <td className="text-right">{item.quantity}</td>
              <td className="text-right">{formatPrice(item.unit_price)}</td>
              <td className="text-right">
                {formatPrice(Number(item.unit_price) * item.quantity)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="mt-6 text-right">
        <p>Products: {formatPrice(getProductTotal(order))}</p>
        {tax > 0 && <p>Sales tax: {formatPrice(tax)}</p>}
        <p>Delivery: {delivery === 0 ? "Free" : formatPrice(delivery)}</p>
        <p>
          <strong>Total: {formatPrice(order.total_amount)}</strong>
        </p>
        <p>Payment: {order.payment_method}</p>
      </div>
    </section>
  );
}
