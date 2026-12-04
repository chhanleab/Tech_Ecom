"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, X } from "lucide-react";
import { useCartStore } from "@/store/useCartStore";

export function CartToast() {
  const toastMessage = useCartStore((s) => s.toastMessage);
  const clearToast = useCartStore((s) => s.clearToast);
  const openDrawer = useCartStore((s) => s.openDrawer);

  return (
    <AnimatePresence>
      {toastMessage && (
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.96 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 flex items-center gap-3 rounded-full border border-border bg-surface/95 px-5 py-3 shadow-glass backdrop-blur-xl"
        >
          <CheckCircle2 className="h-4 w-4 text-accent shrink-0" />
          <span className="text-sm font-medium text-ink">{toastMessage}</span>
          <button
            onClick={() => {
              clearToast();
              openDrawer();
            }}
            className="ml-1 text-xs font-semibold text-accent underline-offset-4 hover:underline"
          >
            View bag
          </button>
          <button
            onClick={clearToast}
            aria-label="Dismiss notification"
            className="ml-1 rounded-full p-1 text-muted hover:text-ink"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
