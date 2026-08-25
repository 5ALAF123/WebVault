import Link from "next/link";
import { Logo } from "@/components/logo";

const COLUMNS: { title: string; links: { label: string; href: string }[] }[] = [
  {
    title: "Product",
    links: [
      { label: "Features", href: "/#features" },
      { label: "Demo", href: "/#demo" },
      { label: "How it works", href: "/#how-it-works" },
      { label: "Sign up", href: "/signup" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Features overview", href: "/#features" },
      { label: "Resource types", href: "/#demo" },
      { label: "Log in", href: "/login" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy", href: "/#" },
      { label: "Terms", href: "/#" },
      { label: "GitHub", href: "https://github.com" },
    ],
  },
];

export function LandingFooter() {
  return (
    <footer className="border-t border-line bg-surface/40">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">
              Your entire internet, organized. A personal vault for everything useful you
              discover online.
            </p>
          </div>
          {COLUMNS.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-subtle">
                {column.title}
              </h3>
              <ul className="mt-4 flex flex-col gap-2.5">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-muted transition-colors hover:text-fg"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-line pt-6 sm:flex-row">
          <p className="text-xs text-subtle">
            © {new Date().getFullYear()} WebVault. All rights reserved.
          </p>
          <p className="text-xs text-subtle">Built with Next.js, Supabase and Tailwind CSS.</p>
        </div>
      </div>
    </footer>
  );
}
