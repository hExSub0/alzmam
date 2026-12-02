"use client";

import { createContext, useCallback, useContext, useRef, useState } from "react";
import ToastNotification from "./ToastNotification";

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const toastSequence = useRef(0);
  const showToast = useCallback((type, text) => {
    toastSequence.current += 1;
    setToast({ id: toastSequence.current, type, text });
  }, []);
  const dismissToast = useCallback((toastId) => {
    setToast((current) => current?.id === toastId ? null : current);
  }, []);

  return <ToastContext.Provider value={showToast}>
    {children}
    <ToastNotification toast={toast} onClose={dismissToast} />
  </ToastContext.Provider>;
}

export function useToast() {
  const showToast = useContext(ToastContext);
  if (!showToast) throw new Error("useToast must be used within ToastProvider");
  return showToast;
}
