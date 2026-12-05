"use client";

import * as React from "react";
import { motion, HTMLMotionProps } from "framer-motion";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface ButtonProps extends Omit<HTMLMotionProps<"button">, "children"> {
  variant?: "primary" | "secondary" | "outline" | "ghost";
  size?: "sm" | "md" | "lg" | "icon";
  loading?: boolean;
  children: React.ReactNode;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", loading = false, disabled, children, ...props }, ref) => {
    const variants = {
      primary: "btn-glow text-white hover:brightness-110",
      secondary: "glass-surface border border-border text-ink hover:bg-white/60 dark:hover:bg-white/10",
      outline: "border border-border bg-white/20 dark:bg-white/[0.04] backdrop-blur-md text-ink hover:border-accent hover:bg-white/50 dark:hover:bg-white/10",
      ghost: "bg-transparent text-ink hover:bg-white/50 dark:hover:bg-white/10"
    };

    const sizes = {
      sm: "h-9 px-4 text-xs font-medium rounded-full",
      md: "h-11 px-6 text-sm font-medium rounded-full",
      lg: "h-13 px-8 py-3.5 text-base font-medium rounded-full",
      icon: "h-10 w-10 rounded-full flex items-center justify-center p-0"
    };

    return (
      <motion.button
        ref={ref}
        whileTap={{ scale: disabled || loading ? 1 : 0.97 }}
        transition={{ duration: 0.15 }}
        disabled={disabled || loading}
        className={cn(
          "inline-flex items-center justify-center gap-2 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg disabled:opacity-50 disabled:pointer-events-none",
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      >
        {loading && <Loader2 className="h-4 w-4 animate-spin" />}
        {children}
      </motion.button>
    );
  }
);
Button.displayName = "Button";
