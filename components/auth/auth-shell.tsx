import Link from "next/link";
import { Logo } from "@/components/logo";

export function AuthShell({
  title,
  description,
  children,
  footer,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center bg-background px-4 py-12">
      <div className="grid-pattern pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,black_10%,transparent_70%)]" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 h-72 w-125 -translate-x-1/2 rounded-full bg-accent/10 blur-[110px]"
      />
      <div className="relative w-full max-w-sm">
        <div className="mb-8 flex justify-center">
          <Logo />
        </div>
        <div className="rounded-2xl border border-line bg-surface p-6 shadow-pop sm:p-8">
          <h1 className="text-lg font-semibold tracking-tight text-fg">{title}</h1>
          <p className="mt-1.5 text-sm leading-relaxed text-muted">{description}</p>
          <div className="mt-6">{children}</div>
        </div>
        {footer ? (
          <div className="mt-5 text-center text-sm text-muted">{footer}</div>
        ) : null}
        <div className="mt-6 text-center">
          <Link href="/" className="text-xs text-subtle transition-colors hover:text-fg">
            ← Back to webvault.app
          </Link>
        </div>
      </div>
    </div>
  );
}

export function FormFieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="mt-1.5 text-xs font-medium text-red-400">
      {message}
    </p>
  );
}
