"use client";

import { AlertTriangle } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-background px-4 text-center">
      <span className="flex size-14 items-center justify-center rounded-2xl border border-red-500/20 bg-red-500/10 text-red-400 [&_svg]:size-6">
        <AlertTriangle />
      </span>
      <h1 className="mt-6 text-2xl font-semibold tracking-tight text-fg">Something went wrong</h1>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted">
        An unexpected error occurred. It&apos;s been noted — try again in a moment.
      </p>
      <button
        onClick={reset}
        className="mt-6 rounded-lg bg-gradient-to-b from-accent to-accent-strong px-4 py-2 text-sm font-medium text-white transition-all hover:brightness-110"
      >
        Try again
      </button>
      {error.digest ? (
        <p className="mt-4 font-mono text-[11px] text-subtle">ref: {error.digest}</p>
      ) : null}
    </div>
  );
}
