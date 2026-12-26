import Link from "next/link";

export default function MessagePage({
  title,
  text,
}: {
  title: string;
  text: string;
}) {
  return (
    <main className="message-page">
      <h1>{title}</h1>
      <p>{text}</p>
      <div>
        <Link href="/#shop" className="button">
          View the collection
        </Link>
        <Link href="/" className="button button-outline">
          Return to homepage
        </Link>
      </div>
    </main>
  );
}
