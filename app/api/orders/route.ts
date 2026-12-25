
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { MAX_QUANTITY } from "@/lib/cart-limits";


type CartItem = {
  id?: string | number;
  product_id?: string | number;
  productId?: string | number;
  quantity: number | string;
};

type Customer = {
  fullName: string;
  firstName: string;
  lastName: string;
  phone: string;
  email?: string;
  country: string;
  city: string;
  postalCode: string;
  address: string;
  billingAddress: string;
  billingSameAsShipping: boolean;
};

export async function POST(request: Request) {
  try {
    // 1. Check server environment variables
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !serviceRoleKey) {
      console.error("Supabase server environment variables are missing.");

      return NextResponse.json(
        { error: "Server configuration is incomplete." },
        { status: 500 }
      );
    }

    const supabaseAdmin = createClient(
      supabaseUrl,
      serviceRoleKey,
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      }
    );

    // 2. Read request
    const body = await request.json();

    const customer = body.customer as Customer;
    const paymentMethod = body.paymentMethod;
    const cart = body.cart as CartItem[];

    // 3. Validate customer information
    if (
      !customer ||
      typeof customer.fullName !== "string" ||
      !customer.fullName.trim() ||
      typeof customer.phone !== "string" ||
      !customer.phone.trim() ||
      typeof customer.city !== "string" ||
      !customer.city.trim() ||
      typeof customer.address !== "string" ||
      !customer.address.trim()
    ) {
      return NextResponse.json(
        { error: "Please provide all required customer details." },
        { status: 400 }
      );
    }

// Validate Full Name
const nameRegex = /^[\p{L}\p{M}\s'-]+$/u;

if (
  !nameRegex.test(customer.fullName.trim()) ||
  customer.fullName.trim().length > 80
) {
  return NextResponse.json(
    { error: "Please enter a valid name using letters only." },
    { status: 400 }
  );
}

// Validate Phone Number
const phoneRegex = /^[0-9]{7,15}$/;

if (!phoneRegex.test(customer.phone.trim())) {
  return NextResponse.json(
    { error: "Please enter a valid phone number using digits only." },
    { status: 400 }
  );
}

// Validate City
const cityRegex = /^[\p{L}\p{M}\s'-]+$/u;

if (
  !cityRegex.test(customer.city.trim()) ||
  customer.city.trim().length > 60
) {
  return NextResponse.json(
    { error: "Please enter a valid city name using letters only." },
    { status: 400 }
  );
}



    if (
      customer.email !== undefined &&
      typeof customer.email !== "string"
    ) {
      return NextResponse.json(
        { error: "Invalid email address." },
        { status: 400 }
      );
    }

    if (
      customer.email?.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email.trim())
    ) {
      return NextResponse.json(
        { error: "Please provide a valid email address." },
        { status: 400 }
      );
    }

    if (!["cod", "online"].includes(paymentMethod)) {
      return NextResponse.json(
        { error: "Invalid payment method." },
        { status: 400 }
      );
    }

    // 4. Validate cart
    if (
      !Array.isArray(cart) ||
      cart.length === 0 ||
      cart.length > 50
    ) {
      return NextResponse.json(
        { error: "Your shopping bag is empty or invalid." },
        { status: 400 }
      );
    }

    const validCart = cart.map((item) => ({
      id: Number(
        item.id ?? item.product_id ?? item.productId
      ),
      quantity: Number(item.quantity),
    }));

    if (
      validCart.some(
        (item) =>
          !Number.isSafeInteger(item.id) ||
          item.id <= 0 ||
          !Number.isInteger(item.quantity) ||
          item.quantity <= 0 ||
                    item.quantity > MAX_QUANTITY
      )
    ) {
      console.error("Invalid cart received:", cart);

      return NextResponse.json(
                { error: `Please check your bag. You can order up to ${MAX_QUANTITY} of each product.` },
        { status: 400 }
      );
    }

    const productIds = validCart.map((item) => item.id);

    if (new Set(productIds).size !== productIds.length) {
      return NextResponse.json(
        { error: "Duplicate cart items are not allowed." },
        { status: 400 }
      );
    }

    // 5. Fetch products and real prices from Supabase
    const {
      data: products,
      error: productError,
    } = await supabaseAdmin
      .from("products")
      .select("id, name, price")
      .in("id", productIds);

    // Diagnostic logs
    console.log("========== REVIA ORDER DEBUG ==========");
    console.log("Cart product IDs:", productIds);
    console.log("Supabase product error:", productError);
    console.log("Products found:", products);

    if (productError) {
      console.error("Product database query failed:", productError);

      return NextResponse.json(
        { error: "Unable to verify products. Please try again." },
        { status: 500 }
      );
    }

    const availableProducts = products ?? [];

    const missingIds = productIds.filter(
      (id) =>
        !availableProducts.some(
          (product) => Number(product.id) === id
        )
    );

    console.log("Missing product IDs:", missingIds);

    if (missingIds.length > 0) {
      return NextResponse.json(
        {
          error: "One or more products are unavailable.",
          missingProductIds: missingIds,
        },
        { status: 400 }
      );
    }

    // 6. Prepare order items using database prices
    const orderItems = validCart.map((item) => {
      const product = availableProducts.find(
        (p) => Number(p.id) === item.id
      );

      if (
        !product ||
        !Number.isFinite(Number(product.price)) ||
        Number(product.price) <= 0
      ) {
        throw new Error(
          `Invalid product or price for ID ${item.id}`
        );
      }

      return {
        product_id: product.id,
        product_name: product.name,
        quantity: item.quantity,
        unit_price: Number(product.price),
      };
    });

    // 7. Calculate total using actual database prices
    const totalAmount = orderItems.reduce(
      (total, item) =>
        total + item.unit_price * item.quantity,
      0
    );

    // 8. Create order
    const {
      data: order,
      error: orderError,
    } = await supabaseAdmin
      .from("orders")
      .insert({
  customer_name: customer.fullName.trim(),
  first_name: customer.firstName.trim(),
  last_name: customer.lastName.trim(),
  phone: customer.phone.trim(),
  email: customer.email?.trim() || null,
  country: customer.country.trim(),
  city: customer.city.trim(),
  postal_code: customer.postalCode.trim(),
  address: customer.address.trim(),
  billing_address: customer.billingAddress.trim(),
  billing_same_as_shipping: customer.billingSameAsShipping,
  payment_method: "COD",
  status: "pending",
    created_at: new Date().toISOString(),
  total_amount: totalAmount,
})
      .select("id")
      .single();

    if (orderError || !order) {
      console.error("Order creation failed:", orderError);

      return NextResponse.json(
        { error: "Unable to create your order." },
        { status: 500 }
      );
    }

    console.log("Order created:", order.id);

    // 9. Save individual order products
    const itemsToInsert = orderItems.map((item) => ({
      ...item,
      order_id: order.id,
    }));

    const {
      error: itemsError,
    } = await supabaseAdmin
      .from("order_items")
      .insert(itemsToInsert);

    if (itemsError) {
      console.error(
        "Order items creation failed:",
        itemsError
      );

      // Delete incomplete order
      const { error: deleteError } = await supabaseAdmin
        .from("orders")
        .delete()
        .eq("id", order.id);

      if (deleteError) {
        console.error("Incomplete order cleanup failed:", deleteError);
      }

      return NextResponse.json(
        { error: "Unable to save order products. Please try again." },
        { status: 500 }
      );
    }

    // 10. Successful order response
    console.log("Order successfully completed:", order.id);
    console.log("Order total:", totalAmount);
    console.log("=======================================");

    return NextResponse.json(
      {
        success: true,
        orderId: order.id,
        totalAmount,
        message: "Your order has been saved successfully.",
      },
      { status: 201 }
    );

  } catch (error) {
    console.error("REVIA ORDER API ERROR:", error);

    return NextResponse.json(
      {
        error: "Something went wrong while processing your order.",
      },
      { status: 500 }
    );
  }
}
