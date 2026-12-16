"use client";

import { useEffect } from "react";
import { AlertTriangle, X } from "lucide-react";

export default function ConfirmDialog({ open, title, message, confirmLabel = "تأكيد", cancelLabel = "إلغاء", busy = false, onConfirm, onCancel }) {
  useEffect(() => {
    if (!open) return undefined;
    const closeOnEscape = (event) => {
      if (event.key === "Escape" && !busy) onCancel();
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [busy, onCancel, open]);

  if (!open) return null;

  return <div className="fixed inset-0 z-[110] grid place-items-center bg-black/35 p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && !busy) onCancel(); }}>
    <div role="dialog" aria-modal="true" aria-labelledby="confirm-dialog-title" dir="rtl" className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
      <div className="flex items-start gap-3">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-red-50 text-red-600"><AlertTriangle size={21} /></span>
        <div className="min-w-0 flex-1"><h2 id="confirm-dialog-title" className="text-base font-bold text-gray-900">{title}</h2><p className="mt-2 text-sm leading-6 text-gray-500">{message}</p></div>
        <button type="button" disabled={busy} onClick={onCancel} aria-label="إغلاق" className="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-lg text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 disabled:cursor-not-allowed disabled:opacity-50"><X size={18} /></button>
      </div>
      <div className="mt-6 flex justify-start gap-2">
        <button type="button" disabled={busy} onClick={onCancel} className="min-h-10 cursor-pointer rounded-xl border border-gray-200 px-4 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50">{cancelLabel}</button>
        <button type="button" disabled={busy} onClick={onConfirm} className="min-h-10 cursor-pointer rounded-xl bg-red-600 px-4 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-wait disabled:opacity-60">{busy ? "جارٍ التنفيذ..." : confirmLabel}</button>
      </div>
    </div>
  </div>;
}
