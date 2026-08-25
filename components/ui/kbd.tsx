import { cn } from "@/lib/utils";

function Kbd({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <kbd
      className={cn(
        "inline-flex h-5 min-w-5 items-center justify-center rounded border border-line bg-surface px-1 font-mono text-[10px] font-medium text-muted shadow-sm",
        className
      )}
    >
      {children}
    </kbd>
  );
}

export { Kbd };
