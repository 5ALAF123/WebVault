import Link from "next/link";
import { Vault } from "lucide-react";
import { cn } from "@/lib/utils";
import { APP_NAME } from "@/lib/constants";

function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "relative flex size-8 shrink-0 items-center justify-center rounded-[10px] bg-gradient-to-b from-accent to-accent-strong text-white shadow-[0_2px_10px_-2px_var(--accent-glow)]",
        className
      )}
    >
      <Vault className="size-4.5" strokeWidth={2} />
    </span>
  );
}

function Logo({ className, href = "/" }: { className?: string; href?: string }) {
  return (
    <Link
      href={href}
      className={cn("group flex items-center gap-2.5 outline-none focus-visible:ring-2 focus-visible:ring-accent/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded-lg", className)}
      aria-label={`${APP_NAME} home`}
    >
      <LogoMark className="transition-transform duration-200 group-hover:scale-105" />
      <span className="text-[15px] font-semibold tracking-tight text-fg">
        Web<span className="text-accent">Vault</span>
      </span>
    </Link>
  );
}

export { Logo, LogoMark };
