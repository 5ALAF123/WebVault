import Link from "next/link";
import { Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-background px-4 text-center">
      <span className="flex size-14 items-center justify-center rounded-2xl border border-line bg-surface text-accent shadow-card [&_svg]:size-6">
        <Compass />
      </span>
      <h1 className="mt-6 text-2xl font-semibold tracking-tight text-fg">Page not found</h1>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted">
        The page you&apos;re looking for doesn&apos;t exist or has moved. Your vault is still
        exactly where you left it.
      </p>
      <Link
        href="/"
        className="mt-6 rounded-lg bg-gradient-to-b from-accent to-accent-strong px-4 py-2 text-sm font-medium text-white transition-all hover:brightness-110"
      >
        Back to safety
      </Link>
    </div>
  );
}
