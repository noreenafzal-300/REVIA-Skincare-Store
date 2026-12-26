
"use client";

import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function AdminLogin() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    if (!data.user) {
      setError("Unable to verify account.");
      setLoading(false);
      return;
    }

    // The server sends accounts without admin access away from /admin.
    const adminCheck = await fetch("/admin", {
      redirect: "manual",
      cache: "no-store",
    });

    if (adminCheck.type === "opaqueredirect") {
      await supabase.auth.signOut();
      setError("This account does not have admin access.");
      setLoading(false);
      return;
    }

    router.push("/admin");
    router.refresh();
  }

  return (
    <main className="admin-page admin-login">
      <div className="admin-panel w-full max-w-md p-8 md:p-10">
        <Image
          src="/images/revia-logo.webp"
          alt="REVIA Skincare"
          width={240}
          height={240}
          loading="eager"
          className="logo-image mx-auto mb-8"
        />

        <h1>Admin Login</h1>
        <p className="mt-2 mb-8 text-muted">
          Sign in to manage your REVIA store.
        </p>

        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label htmlFor="admin-email" className="mb-2 block font-medium">
              Email Address
            </label>
            <input
              id="admin-email"
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Admin email"
              className="admin-input"
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="mb-2 block font-medium">
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="admin-input"
            />
          </div>

          {error && (
            <p role="alert" className="text-sm text-error">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="button w-full"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

      </div>
    </main>
  );
}
