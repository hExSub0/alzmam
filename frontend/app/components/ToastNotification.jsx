"use client";

import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";

const TOAST_DURATION = 4000;

export default function ToastNotification({ toast, onClose }) {
  const isError = toast?.type === "error";

  return <AnimatePresence>
    {toast && <motion.div
      key={toast.id || `${toast.type}:${toast.text}`}
      role={isError ? "alert" : "status"}
      initial={{ opacity: 0, scale: 0.9, y: -12 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.94, y: -8 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className={`fixed left-1/2 top-12 z-[100] w-[min(92vw,28rem)] -translate-x-1/2 overflow-hidden rounded-3xl px-4 py-3.5 pr-12 text-center text-sm font-semibold text-white shadow-xl ${isError ? "bg-red-700" : "bg-emerald-700"}`}
      dir="rtl"
    >
      <span className="block break-words">{toast.text}</span>
      <button type="button" onClick={() => onClose(toast.id)} aria-label="إغلاق الإشعار" className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 cursor-pointer place-items-center rounded-lg text-white/80 transition hover:bg-white/15 hover:text-white">
        <X size={17} />
      </button>
      <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1 overflow-hidden bg-black/10" dir="ltr">
        <motion.span className="block h-full w-full bg-white/85" initial={{ width: "100%" }} animate={{ width: "0%" }} transition={{ duration: TOAST_DURATION / 1000, ease: "linear" }} onAnimationComplete={() => onClose(toast.id)} />
      </span>
    </motion.div>}
  </AnimatePresence>;
}
