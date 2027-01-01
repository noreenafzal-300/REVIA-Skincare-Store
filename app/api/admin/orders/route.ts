
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { ORDER_STATUSES } from "@/lib/order-status";

const PAGE_SIZE = 500;
const ORDERS_PER_READ = 20;

export async function GET(request: NextRequest) {
  try {
    const token = request.headers
      .get("Authorization")
      ?.replace("Bearer ", "");

    if (!token) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const authClient = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );

    const { data, error } = await authClient.auth.getUser(token);

    if (error || !data.user) {
      return NextResponse.json(
        { error: "Invalid session" },
        { status: 401 }
      );
    }

    if (
      !process.env.ADMIN_EMAIL ||
      data.user.email?.toLowerCase() !==
        process.env.ADMIN_EMAIL.toLowerCase()
    ) {
      return NextResponse.json(
        { error: "Access denied" },
        { status: 403 }
      );
    }

    const adminClient = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      }
    );

    // Supabase returns a limited number of rows, so read page by page.
    const ordersWithItems: { id: number; items: unknown[] }[] = [];

    while (true) {
      let query = adminClient
        .from("orders")
        .select("*")
        .order("id", { ascending: false })
        .limit(PAGE_SIZE);

      const lastOrder = ordersWithItems.at(-1);
      if (lastOrder) query = query.lt("id", lastOrder.id);

      const { data: orders, error: ordersError } = await query;

      if (ordersError) {
        console.error("Loading orders failed:", ordersError);

        return NextResponse.json(
          { error: "Unable to load orders." },
          { status: 500 }
        );
      }

      if (orders.length === 0) break;

      // An order has at most 50 products, so 20 orders always fit in one read.
      const reads = [];

      for (let start = 0; start < orders.length; start += ORDERS_PER_READ) {
        reads.push(
          adminClient
            .from("order_items")
            .select("order_id, product_id, product_name, quantity, unit_price")
            .in(
              "order_id",
              orders
                .slice(start, start + ORDERS_PER_READ)
                .map((order) => order.id)
            )
        );
      }

      const results = await Promise.all(reads);
      const itemsError = results.find((result) => result.error)?.error;

      if (itemsError) {
        console.error("Loading orders failed:", itemsError);

        return NextResponse.json(
          { error: "Unable to load orders." },
          { status: 500 }
        );
      }

      const items = results.flatMap((result) => result.data ?? []);

      for (const order of orders) {
        ordersWithItems.push({
          ...order,
          id: order.id,
          items: items.filter((item) => item.order_id === order.id),
        });
      }
    }

    return NextResponse.json({ orders: ordersWithItems });
  } catch {
    return NextResponse.json(
      { error: "Server error" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    // 1. Only the admin may change an order
    const token = request.headers
      .get("Authorization")
      ?.replace("Bearer ", "");

    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const authClient = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );

    const { data, error } = await authClient.auth.getUser(token);

    if (error || !data.user) {
      return NextResponse.json({ error: "Invalid session" }, { status: 401 });
    }

    if (
      !process.env.ADMIN_EMAIL ||
      data.user.email?.toLowerCase() !==
        process.env.ADMIN_EMAIL.toLowerCase()
    ) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 });
    }

    // 2. Check the order number and the new status
    const body = await request.json().catch(() => null);
    const orderId = body?.orderId;
    const status = body?.status;

    if (
      !Number.isSafeInteger(orderId) ||
      orderId <= 0 ||
      !ORDER_STATUSES.includes(status)
    ) {
      return NextResponse.json(
        { error: "Invalid order or status." },
        { status: 400 }
      );
    }

    // 3. Save the new status
    const adminClient = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      }
    );

    const { data: order, error: updateError } = await adminClient
      .from("orders")
      .update({ status })
      .eq("id", orderId)
      .select("id, status")
      .maybeSingle();

    if (updateError) {
      console.error("Order status update failed:", updateError);

      return NextResponse.json(
        { error: "Unable to save the new status." },
        { status: 500 }
      );
    }

    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    return NextResponse.json({ order });
  } catch {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
