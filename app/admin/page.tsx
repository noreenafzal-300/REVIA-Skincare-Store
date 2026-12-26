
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
    return <main className="p-10">Loading Admin Dashboard...</main>;
  }

  return (
    <main className="min-h-screen bg-[#f7f8fa] p-8">
      <div className="max-w-6xl mx-auto">
        <header className="flex justify-between items-center mb-10">
          <div>
            <h1 className="text-3xl font-semibold tracking-[5px] text-[#14243a]">
              REVIA
            </h1>
            <p className="text-gray-500 mt-2">Admin Dashboard</p>
          </div>

          <button
            onClick={handleLogout}
            className="bg-[#14243a] text-white px-5 py-3 rounded-lg"
          >
            Logout
          </button>
        </header>

        <section className="bg-white rounded-2xl p-8 shadow-sm">
          <h2 className="text-2xl font-semibold text-[#14243a]">
            Welcome to REVIA Admin
          </h2>

          <p className="text-gray-500 mt-3">
            Signed in as: {email}
          </p>

          <Link
            href="/admin/orders"
            className="inline-block mt-6 bg-[#14243a] text-white! px-5 py-3 rounded-lg"
          >
            View Orders
          </Link>
        </section>
      </div>
    </main>
  );
}
