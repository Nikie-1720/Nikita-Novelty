"use client";

import * as React from "react";
import * as Sentry from "@sentry/nextjs";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  React.useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  return (
    <html lang="en">
      <body className="bg-canvas text-ink antialiased">
        <main className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center px-6 py-16 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-champagne">
            Nikita Novelty
          </p>
          <h1 className="mt-2 font-editorial text-3xl font-medium text-ink">
            Something went wrong
          </h1>
          <p className="mt-3 text-sm text-ink-secondary">
            An unexpected error occurred and our monitoring team has been
            notified. Please try reloading the page.
          </p>
          <button
            type="button"
            onClick={() => reset()}
            className="mt-6 border border-obsidian bg-obsidian px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-white hover:bg-obsidian/90"
          >
            Try Again
          </button>
        </main>
      </body>
    </html>
  );
}
