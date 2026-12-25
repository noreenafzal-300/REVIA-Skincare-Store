
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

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

    const { data: orders, error: ordersError } = await adminClient
      .from("orders")
      .select("*")
            .order("created_at", { ascending: false })
      .limit(200);

    if (ordersError) {
      return NextResponse.json(
        { error: ordersError.message },
        { status: 500 }
      );
    }

      const orderIds = (orders ?? []).map((order) => order.id);

    const { data: items, error: itemsError } = await adminClient
      .from("order_items")
      .select("order_id, product_id, product_name, quantity, unit_price")
      .in("order_id", orderIds);

    if (itemsError) {
      return NextResponse.json(
        { error: itemsError.message },
        { status: 500 }
      );
    }

    const ordersWithItems = (orders ?? []).map((order) => ({
      ...order,
      items: (items ?? []).filter((item) => item.order_id === order.id),
    }));

    return NextResponse.json({ orders: ordersWithItems });
  } catch {
    return NextResponse.json(
      { error: "Server error" },
      { status: 500 }
    );
  }
}
