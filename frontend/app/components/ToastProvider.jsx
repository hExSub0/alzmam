"use client";

import { createContext, useCallback, useContext, useState } from "react";
import ToastNotification from "./ToastNotification";

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const showToast = useCallback((type, text) => {
    setToast({ id: Date.now(), type, text });
  }, []);
  const dismissToast = useCallback(() => setToast(null), []);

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
