
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function AdminDashboard() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function checkAdmin() {
      const { data, error } = await supabase.auth.getUser();

      if (error || !data.user) {
        router.replace("/admin/login");
        return;
      }

      setEmail(data.user.email ?? "");
      setLoading(false);
    }

    checkAdmin();
  }, [router]);

  async function handleLogout() {
    await supabase.auth.signOut();
    // A full page load clears customer data from the browser's memory.
    window.location.replace("/admin/login");
  }

  if (loading) {
    return <main className="admin-page">Loading Admin Dashboard...</main>;
  }

  return (
    <main className="admin-page">
      <div className="mx-auto max-w-6xl">
        <header className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <h1>Admin Dashboard</h1>

          <button
            onClick={handleLogout}
            type="button"
            className="button button-outline"
          >
            Logout
          </button>
        </header>

        <section className="admin-panel p-8 md:p-12">
          <h2>
            Welcome to REVIA Admin
          </h2>

          <p className="mt-3 text-muted">
            Signed in as: {email}
          </p>

          <Link
            href="/admin/orders"
            className="button mt-8"
          >
            View Orders
          </Link>
        </section>
      </div>
    </main>
  );
}
