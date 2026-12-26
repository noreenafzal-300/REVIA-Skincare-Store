import { Minus, Plus } from "lucide-react";
import { MAX_QUANTITY } from "@/lib/cart-limits";

export default function QuantityControl({
  name,
  quantity,
  min = 0,
  onChange,
}: {
  name: string;
  quantity: number;
  min?: number;
  onChange: (quantity: number) => void;
}) {
  return (
    <div className="quantity-control">
      <button
        type="button"
        onClick={() => onChange(quantity - 1)}
        disabled={quantity <= min}
        aria-label={`Decrease ${name} quantity`}
      >
        <Minus size={15} strokeWidth={1.75} aria-hidden="true" />
      </button>

      <span aria-live="polite">{quantity}</span>

      <button
        type="button"
        onClick={() => onChange(quantity + 1)}
        disabled={quantity >= MAX_QUANTITY}
        aria-label={`Increase ${name} quantity`}
      >
        <Plus size={15} strokeWidth={1.75} aria-hidden="true" />
      </button>
    </div>
  );
}
