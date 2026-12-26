// Sample texts for the portfolio, matched by the product name in Supabase.
// Replace them with the real product information before selling.
export type ProductDetails = {
  benefits: string[];
  howToUse: string;
};

export const PRODUCT_DETAILS: Record<string, ProductDetails> = {
  "Gentle Purifying Facial Cleanser": {
    benefits: [
      "Lifts away daily dirt, oil and light make-up",
      "Leaves skin feeling fresh, not tight",
      "Gentle enough for morning and evening",
    ],
    howToUse:
      "Massage a small amount onto damp skin for about one minute, then rinse with lukewarm water. Use morning and evening.",
  },
  "Hyaluronic Acid Serum": {
    benefits: [
      "Helps skin hold on to moisture",
      "Makes skin feel smooth and soft",
      "Light texture that sits well under moisturizer",
    ],
    howToUse:
      "After cleansing, press two or three drops into slightly damp skin. Follow with your moisturizer.",
  },
  "Advanced Hydrating Moisturizer": {
    benefits: [
      "Gives long-lasting, comfortable hydration",
      "Helps protect skin from feeling dry",
      "Leaves a soft, natural-looking finish",
    ],
    howToUse:
      "Smooth over the face and neck as the last step of your routine, morning and evening.",
  },
  "Advanced Eye Cream": {
    benefits: [
      "Made for the delicate skin around the eyes",
      "Helps the eye area look brighter and smoother",
      "Small tube that lasts, because you only need a little",
    ],
    howToUse:
      "Tap a very small amount around the eye area with your ring finger. Keep it out of the eyes.",
  },
};
