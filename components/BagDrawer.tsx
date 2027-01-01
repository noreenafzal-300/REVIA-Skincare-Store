"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { useShop } from "@/components/BagProvider";
import QuantityControl from "@/components/ui/quantity-control";
import Sheet from "@/components/ui/sheet";
import { FREE_DELIVERY_FROM } from "@/lib/delivery";
import { TAX_RATE } from "@/lib/tax";

function DeliveryProgress({ subtotal }: { subtotal: number }) {
  const missing = FREE_DELIVERY_FROM - subtotal;
  const percent = Math.min((subtotal / FREE_DELIVERY_FROM) * 100, 100);

  return (
    <div className="delivery-progress">
      <p>
        {missing > 0
          ? `Add PKR ${missing.toLocaleString("en-PK")} more for free delivery.`
          : "Your order has free delivery."}
      </p>
      <div aria-hidden="true">
        <span style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}

export default function BagDrawer() {
  const { items, count, isOpen, setIsOpen, setQuantity, refreshProducts } =
    useShop();
  const close = () => setIsOpen(false);

  // Show the latest prices each time the bag opens.
  useEffect(() => {
    if (isOpen) refreshProducts();
  }, [isOpen, refreshProducts]);

  const subtotal = items.reduce(
    (total, item) => total + item.product.price * item.quantity,
    0
  );

  return (
    <Sheet
      open={isOpen}
      onOpenChange={setIsOpen}
      title="Your Shopping Bag"
      className="cart-drawer"
    >
      {items.length === 0 ? (
        <div className="empty-cart">
          <p>
            {count > 0
              ? "We could not load your products. Your bag is safe, please try again."
              : "Your bag is currently empty."}
          </p>
          <button className="button" onClick={close} type="button">
            Continue shopping
          </button>
        </div>
      ) : (
        <>
          <DeliveryProgress subtotal={subtotal} />

          <ul className="cart-items">
            {items.map(({ id, quantity, product }) => (
              <li className="cart-item" key={id}>
                <Link
                  href={`/products/${id}`}
                  className="cart-item-image"
                  onClick={close}
                  tabIndex={-1}
                  aria-hidden="true"
                >
                  <Image src={product.image} alt="" fill sizes="96px" />
                </Link>

                <div className="cart-item-details">
                  <h3>{product.name}</h3>
                  <p>{product.size}</p>

                  <div className="cart-item-actions">
                    <QuantityControl
                      name={product.name}
                      quantity={quantity}
                      onChange={(value) => setQuantity(id, value)}
                    />
                    <button
                      type="button"
                      className="text-button"
                      onClick={() => setQuantity(id, 0)}
                      aria-label={`Remove ${product.name}`}
                    >
                      Remove
                    </button>
                  </div>
                </div>

                <strong className="cart-item-price">
                  PKR {(product.price * quantity).toLocaleString("en-PK")}
                </strong>
              </li>
            ))}
          </ul>

          <div className="cart-summary">
            <p>
              <span>Subtotal</span>
              <strong>PKR {subtotal.toLocaleString("en-PK")}</strong>
            </p>
            <p className="cart-price-note">
              Delivery and {TAX_RATE}% sales tax are added at checkout. You pay in cash on delivery.
            </p>

            <Link href="/checkout" className="button" onClick={close}>
              Proceed to checkout
            </Link>
            <Link
              href="/cart"
              className="button button-outline cart-view-button"
              onClick={close}
            >
              View cart
            </Link>
          </div>
        </>
      )}
    </Sheet>
  );
}
