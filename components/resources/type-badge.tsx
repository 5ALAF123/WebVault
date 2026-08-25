import { typeMeta } from "@/lib/constants";
import { TAG_COLORS, tagColor, cn } from "@/lib/utils";

export function TypeBadge({ type, className }: { type: Parameters<typeof typeMeta>[0]; className?: string }) {
  const meta = typeMeta(type);
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10px] font-medium leading-none",
        meta.chipClass,
        className
      )}
    >
      <meta.icon className="size-3" />
      <span className="hidden sm:inline">{meta.shortLabel}</span>
    </span>
  );
}

export function TagChip({
  name,
  active,
  onClick,
  count,
}: {
  name: string;
  active?: boolean;
  onClick?: () => void;
  count?: number;
}) {
  const color = TAG_COLORS[tagColor(name)];
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!onClick}
      aria-pressed={active}
      className={cn(
        "inline-flex max-w-32 items-center gap-1 truncate rounded-md border px-1.5 py-0.5 text-[11px] font-medium leading-none transition-all",
        active ? color.active : color.chip,
        onClick && "cursor-pointer active:scale-95",
        !onClick && "cursor-default"
      )}
    >
      #{name}
      {typeof count === "number" ? <span className="opacity-70">{count}</span> : null}
    </button>
  );
}
