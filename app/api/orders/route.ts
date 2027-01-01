
import { after, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { MAX_QUANTITY } from "@/lib/cart-limits";
import { getDeliveryFee } from "@/lib/delivery";
import { sendOrderAlert } from "@/lib/order-alert";
import { getTax } from "@/lib/tax";


type CartItem = {
  id?: string | number;
  product_id?: string | number;
  productId?: string | number;
  quantity: number | string;
};

// One phone number can place this many orders per hour.
const MAX_ORDERS_PER_HOUR = 3;

const LETTERS_ONLY = /^[\p{L}\p{M}\s'-]+$/u;

function badRequest(message: string) {
  return NextResponse.json({ error: message }, { status: 400 });
}

function tooManyOrders() {
  return NextResponse.json(
    {
      error:
        "Too many orders from this phone number. Please try again in one hour.",
    },
    { status: 429 }
  );
}

// Orders must come from this website, not from another one.
function isFromThisWebsite(request: Request) {
  try {
    const origin = request.headers.get("origin");
    const host = request.headers.get("host");

    return !!origin && !!host && new URL(origin).host === host;
  } catch {
    return false;
  }
}

// Returns trimmed text, or an empty string if the value is not text.
function cleanText(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

export async function POST(request: Request) {
  try {
    if (!isFromThisWebsite(request)) {
      return NextResponse.json(
        { error: "Orders can only be placed on the REVIA website." },
        { status: 403 }
      );
    }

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
    const body = await request.json().catch(() => null);

    if (!body || typeof body !== "object" || !body.customer) {
      return badRequest("Please provide all required customer details.");
    }

    const cart = body.cart as CartItem[];

    // 3. Validate customer information
    const firstName = cleanText(body.customer.firstName);
    const lastName = cleanText(body.customer.lastName);
    const phone = cleanText(body.customer.phone);
    const email = cleanText(body.customer.email);
    const country = cleanText(body.customer.country);
    const city = cleanText(body.customer.city);
    const postalCode = cleanText(body.customer.postalCode);
    const address = cleanText(body.customer.address);
    const billingSameAsShipping =
      body.customer.billingSameAsShipping !== false;
    const billingAddress = billingSameAsShipping
      ? address
      : cleanText(body.customer.billingAddress);

    if (!LETTERS_ONLY.test(firstName) || firstName.length > 50) {
      return badRequest("Please enter a valid first name using letters only.");
    }

    if (!LETTERS_ONLY.test(lastName) || lastName.length > 50) {
      return badRequest("Please enter a valid last name using letters only.");
    }

    if (!/^03[0-9]{9}$/.test(phone)) {
      return badRequest(
        "Please enter a valid Pakistani mobile number, such as 0300 1234567."
      );
    }

    if (
      email &&
      (email.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    ) {
      return badRequest("Please provide a valid email address.");
    }

    if (country !== "Pakistan") {
      return badRequest("We currently deliver only within Pakistan.");
    }

    if (!LETTERS_ONLY.test(city) || city.length > 60) {
      return badRequest("Please enter a valid city name using letters only.");
    }

    if (!/^[0-9]{1,10}$/.test(postalCode)) {
      return badRequest("Please enter a valid postal code using digits only.");
    }

    if (!address || address.length > 300) {
      return badRequest(
        "Please enter a delivery address of up to 300 characters."
      );
    }

    if (!billingAddress || billingAddress.length > 300) {
      return badRequest(
        "Please enter a billing address of up to 300 characters."
      );
    }

    if (body.paymentMethod !== "cod") {
      return badRequest("Only Cash on Delivery is available.");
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
        item?.id ?? item?.product_id ?? item?.productId
      ),
      quantity: Number(item?.quantity),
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

    // Count recent orders from this phone number
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();

    const { data: recentOrders, error: recentError } = await supabaseAdmin
      .from("orders")
      .select("id")
      .eq("phone", phone)
      .gte("created_at", oneHourAgo)
      .limit(MAX_ORDERS_PER_HOUR);

    if (recentError) {
      console.error("Recent orders check failed:", recentError);

      return NextResponse.json(
        { error: "Unable to create your order. Please try again." },
        { status: 500 }
      );
    }

    if (recentOrders.length >= MAX_ORDERS_PER_HOUR) {
      return tooManyOrders();
    }

    // 5. Fetch products and real prices from Supabase
    const {
      data: products,
      error: productError,
    } = await supabaseAdmin
      .from("products")
      .select("id, name, price")
      .in("id", productIds);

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
    const subtotal = orderItems.reduce(
      (total, item) =>
        total + item.unit_price * item.quantity,
      0
    );

    const deliveryFee = getDeliveryFee(subtotal);
    const taxAmount = getTax(subtotal);
    const totalAmount = subtotal + taxAmount + deliveryFee;

    // 8. Create order
    const createdAt = new Date().toISOString();

    const {
      data: order,
      error: orderError,
    } = await supabaseAdmin
      .from("orders")
      .insert({
        customer_name: `${firstName} ${lastName}`,
        first_name: firstName,
        last_name: lastName,
        phone,
        email: email || null,
        country,
        city,
        postal_code: postalCode,
        address,
        billing_address: billingAddress,
        billing_same_as_shipping: billingSameAsShipping,
        payment_method: "COD",
        status: "pending",
        created_at: createdAt,
        tax_amount: taxAmount,
        delivery_fee: deliveryFee,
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

    // Check again, in case many orders arrived at the same moment
    const { data: earlierOrders } = await supabaseAdmin
      .from("orders")
      .select("id")
      .eq("phone", phone)
      .gte("created_at", oneHourAgo)
      .lt("id", order.id)
      .limit(MAX_ORDERS_PER_HOUR);

    if (earlierOrders && earlierOrders.length >= MAX_ORDERS_PER_HOUR) {
      const { error: limitDeleteError } = await supabaseAdmin
        .from("orders")
        .delete()
        .eq("id", order.id);

      if (limitDeleteError) {
        console.error("Extra order cleanup failed:", limitDeleteError);
      }

      return tooManyOrders();
    }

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

    // 10. Email the shop owner, after the customer has the answer
    after(() =>
      sendOrderAlert({
        orderId: order.id,
        items: orderItems,
        taxAmount,
        deliveryFee,
        totalAmount,
      })
    );

    // 11. Successful order response
    return NextResponse.json(
      {
        success: true,
        orderId: order.id,
        totalAmount,
        taxAmount,
        deliveryFee,
        createdAt,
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
