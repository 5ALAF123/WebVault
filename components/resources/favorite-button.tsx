"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { Heart } from "lucide-react";
import { cn } from "@/lib/utils";

interface FavoriteButtonProps {
  isFavorite: boolean;
  onToggle: () => void;
  className?: string;
  size?: "sm" | "md";
  label?: string;
}

export function FavoriteButton({ isFavorite, onToggle, className, size = "sm", label }: FavoriteButtonProps) {
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.75 }}
      onClick={(event) => {
        event.stopPropagation();
        event.preventDefault();
        onToggle();
      }}
      aria-label={isFavorite ? `Remove from favorites${label ? `: ${label}` : ""}` : `Add to favorites${label ? `: ${label}` : ""}`}
      aria-pressed={isFavorite}
      className={cn(
        "relative flex items-center justify-center rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50",
        size === "sm" ? "size-7" : "size-9",
        isFavorite
          ? "text-red-400 hover:bg-red-500/10"
          : "text-subtle hover:bg-elevated hover:text-muted",
        className
      )}
    >
      <Heart
        className={cn(
          "transition-all duration-200",
          size === "sm" ? "size-4" : "size-5",
          isFavorite && "fill-red-400 scale-110"
        )}
      />
      {isFavorite ? (
        <motion.span
          initial={{ scale: 0.6, opacity: 0.8 }}
          animate={{ scale: 1.6, opacity: 0 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="pointer-events-none absolute inset-0 rounded-full border-2 border-red-400"
          aria-hidden="true"
        />
      ) : null}
    </motion.button>
  );
}
