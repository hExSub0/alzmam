"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";

const TOAST_DURATION = 4000;

export default function ToastNotification({ toast, onClose }) {
  const onCloseRef = useRef(onClose);

  useEffect(() => { onCloseRef.current = onClose; }, [onClose]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => onCloseRef.current(), TOAST_DURATION);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const isError = toast?.type === "error";

  return <AnimatePresence>
    {toast && <motion.div
      key={toast.id || `${toast.type}:${toast.text}`}
      role={isError ? "alert" : "status"}
      initial={{ opacity: 0, scale: 0.9, y: -12 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.94, y: -8 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className={`fixed left-1/2 top-6 z-[100] w-[min(92vw,28rem)] -translate-x-1/2 overflow-hidden rounded-xl px-4 py-3.5 pr-12 text-center text-sm font-semibold text-white shadow-xl ${isError ? "bg-red-700" : "bg-emerald-700"}`}
      dir="rtl"
    >
      <span className="block break-words">{toast.text}</span>
      <button type="button" onClick={onClose} aria-label="إغلاق الإشعار" className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 cursor-pointer place-items-center rounded-lg text-white/80 transition hover:bg-white/15 hover:text-white">
        <X size={17} />
      </button>
      <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1 overflow-hidden bg-black/10" dir="ltr">
        <motion.span className="absolute inset-y-0 left-0 w-1/3 rounded-full bg-white/85" initial={{ x: "-100%" }} animate={{ x: "400%" }} transition={{ duration: 1.25, ease: "easeInOut", repeat: Infinity, repeatType: "reverse" }} />
      </span>
    </motion.div>}
  </AnimatePresence>;
}
