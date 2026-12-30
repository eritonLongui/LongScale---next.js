"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Undo2 } from "lucide-react";

interface FloatingToastProps {
  visible: boolean;
  message: string;
  onUndo?: () => void;
  onDismiss: () => void;
}

export function FloatingToast({
  visible,
  message,
  onUndo,
  onDismiss,
}: FloatingToastProps) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: 18, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 14, scale: 0.96 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          className="fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-3 rounded-full bg-[#1E1033] px-4 py-2.5 text-xs font-medium text-white shadow-[0_14px_38px_rgba(17,17,17,0.3)]"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#C4B5FD]" />
          <span className="whitespace-nowrap">{message}</span>
          {onUndo && (
            <button
              type="button"
              onClick={onUndo}
              className="ml-1 inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-[#EDE9FE] transition hover:bg-white/20"
            >
              <Undo2 className="h-3 w-3" />
              Desfazer
            </button>
          )}
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Fechar notificação"
            className="ml-1 text-[11px] text-white/60 transition hover:text-white"
          >
            ✕
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
