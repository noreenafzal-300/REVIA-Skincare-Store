
import Link from "next/link";

export default function HomeButton() {
  return (
    <Link
      href="/"
      aria-label="Go to REVIA homepage"
      style={{
        position: "fixed",
        top: "18px",
        left: "20px",
        zIndex: 9999,
        display: "inline-flex",
        alignItems: "center",
        padding: "10px 17px",
        background: "#142b49",
        color: "#ffffff",
        borderRadius: "3px",
        textDecoration: "none",
        fontSize: "12px",
        fontWeight: 600,
        letterSpacing: "0.5px",
      }}
    >
      ← HOME
    </Link>
  );
}
