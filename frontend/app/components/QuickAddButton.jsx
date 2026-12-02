"use client";

import { ShoppingCart } from "lucide-react";
import { getQuickAddSelection } from "../lib/productApi";
import { useToast } from "./ToastProvider";

export default function QuickAddButton({ product, addItem, className = "" }) {
  const showToast = useToast();

  const handleAdd = () => {
    const selection = getQuickAddSelection(product);
    addItem(product, 1, selection.options, selection.price);
    showToast("success", "تمت إضافة المنتج إلى السلة.");
  };

  return (
    <button
      type="button"
      onClick={handleAdd}
      aria-live="polite"
      className={`${className} flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#1D1F1F] px-3 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#343838]`}
    >
      <ShoppingCart size={16} />أضف إلى السلة
    </button>
  );
}
