import { notFound } from "next/navigation";

// The old database test page is closed to visitors.
export default function SupabaseTest() {
  notFound();
}
