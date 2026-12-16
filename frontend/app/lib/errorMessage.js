const NETWORK_ERROR_MESSAGES = new Set(["Failed to fetch", "Network request failed", "Load failed"]);

export function getErrorMessage(error, fallback = "تعذر إكمال الطلب. حاول مرة أخرى.") {
  const message = String(typeof error === "string" ? error : error?.message || "").trim();
  return NETWORK_ERROR_MESSAGES.has(message) ? "تعذر تحميل البيانات من الخادم. يرجى المحاولة مرة أخرى لاحقًا." : message || fallback;
}
