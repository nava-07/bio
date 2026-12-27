import Link from "next/link";
export default function Missing() {
  return (
    <main className="sheet">
      <h1>404 · Page not found</h1>
      <Link href="/">Return to the portfolio</Link>
    </main>
  );
}
