import { cn } from "@/lib/utils";

interface BadgeProps {
  children: React.ReactNode;
  variant?: "default" | "accent" | "outline";
  className?: string;
}

export function Badge({ children, variant = "default", className }: BadgeProps) {
  const styles = {
    default: "bg-surface/90 text-ink backdrop-blur-md border border-border/60",
    accent: "bg-accent text-white",
    outline: "border border-border text-muted bg-transparent"
  };

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1 text-[11px] font-medium tracking-wide uppercase",
        styles[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
