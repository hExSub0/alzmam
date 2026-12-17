"use client";

import Image from "next/image";
import Link from "next/link";
import { Bell, ChevronDown, Heart, LayoutDashboard, LogOut, Menu, Package, ShoppingCart, User, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useCart } from "./CartProvider";
import { AnimatePresence, motion } from "framer-motion";
import AuthPage from "./AuthPage";
import { useAuth } from "./AuthProvider";
import { API_BASE_URL } from "../lib/productApi";

function AccountAvatar() {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" className="h-9 w-9">
      <path d="M4 35c1.7-7.3 7.4-11 16-11s14.3 3.7 16 11a19 19 0 0 1-32 0Z" fill="#426681" />
      <path d="m14 24 6 5 6-5 4 3-4 9H14l-4-9 4-3Z" fill="#e8eef2" />
      <path d="M16 21h8v7l-4 3-4-3v-7Z" fill="#e7b99a" />
      <path d="M11.5 12.8c0-6.2 3.4-9.6 8.5-9.6s8.5 3.4 8.5 9.6v4.8c0 5.2-3.5 8.8-8.5 8.8s-8.5-3.6-8.5-8.8v-4.8Z" fill="#f2c9a5" />
      <path d="M11.4 14.5c-1.7-7.2 2.2-11.8 8.6-11.8 6.6 0 9.4 4.6 8.5 11.1l-2.3-1.4-1.5-4.1c-2.5 2-6.2 3-11 2.9l-2.3 3.3Z" fill="#4a5261" />
      <path d="m16 26 4 3 4-3-1.2 8h-5.6L16 26Z" fill="#fff" />
    </svg>
  );
}

const getParentSectionId = (section) => {
  const parentSection = section.parentSection;
  if (!parentSection) return "";
  return String(typeof parentSection === "object" ? parentSection._id || parentSection.id || "" : parentSection);
};

export default function Header() {
  const [sections, setSections] = useState([]);
  const [openDesktopSectionId, setOpenDesktopSectionId] = useState(null);
  const [authMode, setAuthMode] = useState(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [expandedMobileSection, setExpandedMobileSection] = useState(null);
  const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false);
  const [accountMenuPosition, setAccountMenuPosition] = useState(null);
  const headerRef = useRef(null);
  const accountMenuRef = useRef(null);
  const accountButtonRef = useRef(null);
  const { itemCount } = useCart();
  const { user, logout } = useAuth();
  const topLevelSections = sections.filter((section) => !getParentSectionId(section));
  const childrenByParent = sections.reduce((groups, section) => {
    const parentId = getParentSectionId(section);
    if (parentId) {
      groups[parentId] = [...(groups[parentId] || []), section];
    }
    return groups;
  }, {});
  const sectionHref = (section) => `/products?section=${encodeURIComponent(section.slug || section._id)}`;

  const updateAccountMenuPosition = () => {
    const buttonRect = accountButtonRef.current?.getBoundingClientRect();
    if (!buttonRect) return;
    const menuWidth = 240;
    const gutter = 12;
    const centeredLeft = buttonRect.left + (buttonRect.width / 2) - (menuWidth / 2);
    const maxLeft = Math.max(gutter, window.innerWidth - menuWidth - gutter);
    setAccountMenuPosition({
      top: buttonRect.bottom + 12,
      left: Math.min(Math.max(gutter, centeredLeft), maxLeft),
    });
  };

  useEffect(() => {
    if (!isAccountMenuOpen) return undefined;
    updateAccountMenuPosition();
    window.addEventListener("resize", updateAccountMenuPosition);
    window.addEventListener("scroll", updateAccountMenuPosition, true);
    return () => {
      window.removeEventListener("resize", updateAccountMenuPosition);
      window.removeEventListener("scroll", updateAccountMenuPosition, true);
    };
  }, [isAccountMenuOpen]);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`${API_BASE_URL}/sections`, { signal: controller.signal, cache: "no-store" })
      .then((response) => response.ok ? response.json() : { sections: [] })
      .then((payload) => setSections(payload.sections || []))
      .catch((error) => { if (error.name !== "AbortError") setSections([]); });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!isAccountMenuOpen && !isMobileMenuOpen) return undefined;

    const closeMenuOnOutsideClick = (event) => {
      if (!headerRef.current?.contains(event.target)) {
        setIsAccountMenuOpen(false);
        setIsMobileMenuOpen(false);
      }
    };
    const closeMenuOnEscape = (event) => {
      if (event.key === "Escape") {
        setIsAccountMenuOpen(false);
        setIsMobileMenuOpen(false);
      }
    };

    document.addEventListener("pointerdown", closeMenuOnOutsideClick);
    document.addEventListener("keydown", closeMenuOnEscape);

    return () => {
      document.removeEventListener("pointerdown", closeMenuOnOutsideClick);
      document.removeEventListener("keydown", closeMenuOnEscape);
    };
  }, [isAccountMenuOpen, isMobileMenuOpen]);

  return (
    <header ref={headerRef} className="sticky top-0 z-50 w-full border-b border-gray-100 bg-white shadow-[0_8px_24px_rgba(0,0,0,0.04)]">
      <div className="relative mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:px-4 lg:h-20 lg:gap-4">

        <div className="flex min-w-0 items-center gap-2 sm:gap-4">
          {/* ── اليمين: اللوجو ── */}
          <div className="shrink-0">
            <Link href="/">
              <Image
                src="/images/logo-alzmam.png"
                alt="Logo"
                width={64}
                height={48}
                className="h-8 w-auto object-contain sm:h-9"
                priority
              />
            </Link>
          </div>

          {/* ── القائمة بجانب اللوجو ── */}
          <nav aria-label="التنقل الرئيسي" className="hidden lg:flex items-center gap-0">
          {topLevelSections.map((section) => {
            const children = childrenByParent[String(section._id)] || [];
            const isOpen = openDesktopSectionId === String(section._id);
            return <div key={section._id} className="relative py-3" onMouseEnter={() => children.length && setOpenDesktopSectionId(String(section._id))} onMouseLeave={() => setOpenDesktopSectionId(null)} onFocus={() => children.length && setOpenDesktopSectionId(String(section._id))} onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setOpenDesktopSectionId(null); }}>
              <Link href={sectionHref(section)} aria-haspopup={children.length ? "menu" : undefined} aria-expanded={children.length ? isOpen : undefined} className="flex cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-sm whitespace-nowrap text-gray-700 transition-colors duration-300 hover:text-gray-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b69a68]">
                {section.name}{children.length > 0 && <motion.span className="inline-flex shrink-0 items-center justify-center" animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.18 }}><ChevronDown size={14} /></motion.span>}
              </Link>
              <AnimatePresence initial={false}>{children.length > 0 && isOpen && <motion.div role="menu" initial={{ opacity: 0, y: 8, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 5, scale: 0.98 }} transition={{ duration: 0.16, ease: "easeOut" }} className="absolute right-0 top-full z-[60] grid w-[24rem] max-w-[calc(100vw-2rem)] origin-top grid-cols-2 gap-1 rounded-xl border border-gray-100 bg-white p-2 shadow-xl">
                {children.map((child) => <Link key={child._id} role="menuitem" href={sectionHref(child)} className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-gray-700 transition-colors hover:bg-gray-50 hover:text-[#8e703e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b69a68]"><span className="h-1.5 w-1.5 rounded-full bg-[#b69a68]" />{child.name}</Link>)}
              </motion.div>}</AnimatePresence>
            </div>;
          })}
          </nav>
        </div>

        {/* ── اليسار: الأيقونات ── */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
          {user ? (
            <div ref={accountMenuRef} className="relative">
              <button
                type="button"
                aria-label="قائمة الحساب"
                aria-haspopup="menu"
                aria-expanded={isAccountMenuOpen}
                ref={accountButtonRef}
                onClick={() => {
                  const nextOpen = !isAccountMenuOpen;
                  if (nextOpen) updateAccountMenuPosition();
                  setIsAccountMenuOpen(nextOpen);
                }}
                className="flex cursor-pointer items-center rounded-full p-1 text-gray-600 transition-colors hover:text-gray-950"
              >
                <span className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full">
                  <AccountAvatar />
                </span>
              </button>

              <AnimatePresence>
                {isAccountMenuOpen && (
                  <motion.div
                    role="menu"
                    initial={{ opacity: 0, y: -6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -4, scale: 0.98 }}
                    transition={{ duration: 0.16, ease: "easeOut" }}
                    style={accountMenuPosition || undefined}
                    className="fixed z-[60] w-60 origin-top overflow-hidden rounded-lg border border-gray-200 bg-white py-2 shadow-lg"
                  >
                    <div className="border-b border-gray-100 px-4 pb-3 pt-2 text-right">
                      <p className="truncate text-sm font-semibold text-gray-900">{user.name}</p>
                      <p className="truncate text-xs text-gray-500">{user.email}</p>
                    </div>
                    <div className="py-1">
                      <Link href="/account/notifications" role="menuitem" onClick={() => setIsAccountMenuOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 transition-colors hover:bg-gray-50 hover:text-gray-950">
                        <Bell size={17} />
                        الإشعارات
                      </Link>
                      <Link href="/account/orders" role="menuitem" onClick={() => setIsAccountMenuOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 transition-colors hover:bg-gray-50 hover:text-gray-950">
                        <Package size={17} />
                        الطلبات
                      </Link>
                      <Link href="/account/favorites" role="menuitem" onClick={() => setIsAccountMenuOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 transition-colors hover:bg-gray-50 hover:text-gray-950">
                        <Heart size={17} />
                        قائمة الأمنيات
                      </Link>
                      <Link href="/account/profile" role="menuitem" onClick={() => setIsAccountMenuOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 transition-colors hover:bg-gray-50 hover:text-gray-950">
                        <User size={17} />
                        حسابي
                      </Link>
                      {user.role === "admin" && (
                        <Link href="/admin" role="menuitem" onClick={() => setIsAccountMenuOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 transition-colors hover:bg-gray-50 hover:text-gray-950">
                          <LayoutDashboard size={17} />
                          لوحة التحكم
                        </Link>
                      )}
                    </div>
                    <div className="border-t border-gray-100 pt-1">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setIsAccountMenuOpen(false);
                          logout().catch(() => {});
                        }}
                        className="flex w-full cursor-pointer items-center gap-3 px-4 py-2.5 text-right text-sm text-red-600 transition-colors hover:bg-red-50 hover:text-red-700"
                      >
                        <LogOut size={17} />
                        تسجيل الخروج
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setAuthMode("login")}
              aria-label="تسجيل الدخول"
              className="cursor-pointer p-1 text-gray-500 transition-colors hover:text-gray-800"
            >
              <User size={20} strokeWidth={1.8} />
            </button>
          )}

          <Link href="/cart" aria-label={`سلة التسوق (${itemCount})`} className="relative cursor-pointer p-1 text-gray-500 transition-colors hover:text-gray-800">
            <ShoppingCart size={20} strokeWidth={1.8} />
            {itemCount > 0 && (
              <span className="absolute -top-1 -left-1 bg-red-500 text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                {itemCount > 99 ? "99+" : itemCount}
              </span>
            )}
          </Link>

          <button
            type="button"
            aria-label={isMobileMenuOpen ? "إغلاق القائمة" : "فتح القائمة"}
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setIsMobileMenuOpen((isOpen) => !isOpen)}
            className="grid h-10 w-10 cursor-pointer place-items-center rounded-lg text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-950 lg:hidden"
          >
            {isMobileMenuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>

        </div>

      </div>
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.nav
            id="mobile-navigation"
            aria-label="قائمة التنقل"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden border-t border-gray-100 bg-white px-4 pb-5 pt-3 shadow-xl lg:hidden"
            dir="rtl"
          >
            <p className="px-1 pb-2 text-xs font-semibold text-gray-400">تصفح الأقسام</p>
            <div className="divide-y divide-gray-100">
              {topLevelSections.map((section) => {
                const children = childrenByParent[String(section._id)] || [];
                const isExpanded = expandedMobileSection === String(section._id);
                return <div key={section._id} className="py-1">
                  <div className="flex min-h-12 items-center justify-between gap-3">
                    <Link href={sectionHref(section)} onClick={() => setIsMobileMenuOpen(false)} className="flex min-h-12 flex-1 cursor-pointer items-center py-3 text-sm text-gray-700 hover:text-black">{section.name}</Link>
                    {children.length > 0 && <button type="button" aria-label={`عرض أقسام ${section.name}`} aria-expanded={isExpanded} onClick={() => setExpandedMobileSection(isExpanded ? null : String(section._id))} className="grid h-10 w-10 cursor-pointer place-items-center rounded-lg text-gray-500 hover:bg-gray-50"><motion.span animate={{ rotate: isExpanded ? 180 : 0 }} transition={{ duration: 0.16 }}><ChevronDown size={17} /></motion.span></button>}
                  </div>
                  <AnimatePresence initial={false}>{children.length > 0 && isExpanded && <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.18 }} className="overflow-hidden border-r border-gray-200 pr-3">
                    {children.map((child) => <Link key={child._id} href={sectionHref(child)} onClick={() => setIsMobileMenuOpen(false)} className="flex min-h-10 cursor-pointer items-center py-2 text-sm text-gray-600 hover:text-[#8e703e]">{child.name}</Link>)}
                  </motion.div>}</AnimatePresence>
                </div>;
              })}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {authMode && (
          <AuthPage
            mode={authMode}
            modal
            onClose={() => setAuthMode(null)}
            onModeChange={setAuthMode}
          />
        )}
      </AnimatePresence>
    </header>
  );
}

