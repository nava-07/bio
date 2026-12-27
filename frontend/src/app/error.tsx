"use client";
export default function Failed({ reset }: { reset: () => void }) {
  return (
    <main className="sheet">
      <h1>Unable to load this page.</h1>
      <button className="btn" onClick={reset}>
        Try again
      </button>
    </main>
  );
}
