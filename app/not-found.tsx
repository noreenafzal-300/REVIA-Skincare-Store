import Link from "next/link";

export default function NotFound() {
  return (
    <main className="product-not-found">
      <h1>Page Not Found</h1>
      <p>This page or product does not exist.</p>
      <Link href="/">Return to REVIA Homepage</Link>
    </main>
  );
}
