"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown, GripVertical, ImagePlus, LoaderCircle, Pencil, Plus, Save, Search, SlidersHorizontal, Trash2, Upload, X } from "lucide-react";
import { useAuth } from "./AuthProvider";
import { getProductImageUrl } from "../lib/productApi";
import { useToast } from "./ToastProvider";
import ConfirmDialog from "./ConfirmDialog";

const emptyForm = { name: "", parentSection: "", banner: { src: "", alt: "", link: "" }, sortOrder: 0, isActive: true };
const fieldClass = "mt-2 h-11 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm outline-none focus:border-gray-500";
const resolvePreview = (src) => src?.startsWith("/uploads/") ? getProductImageUrl(src) : src;

function SectionFilterDropdown({ value, onChange, options, label }) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const selectedOption = options.find((option) => option.value === value);

  useEffect(() => {
    if (!isOpen) return undefined;
    const closeOnOutsidePointer = (event) => {
      if (!dropdownRef.current?.contains(event.target)) setIsOpen(false);
    };
    const closeOnEscape = (event) => { if (event.key === "Escape") setIsOpen(false); };
    document.addEventListener("pointerdown", closeOnOutsidePointer);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsidePointer);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [isOpen]);

  return <div ref={dropdownRef} className="relative min-w-40">
    <button type="button" aria-label={label} aria-haspopup="listbox" aria-expanded={isOpen} onClick={() => setIsOpen((open) => !open)} className={`flex min-h-10 w-full cursor-pointer items-center justify-between gap-2 rounded-xl border bg-white px-3 text-right text-xs font-semibold text-gray-700 transition hover:border-gray-400 ${isOpen ? "border-[#1D1F1F] ring-2 ring-[#1D1F1F]/10" : "border-gray-200"}`}>
      <span className="truncate">{selectedOption?.label || label}</span><motion.span animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.16 }} className="shrink-0 text-gray-400"><ChevronDown size={14} /></motion.span>
    </button>
    <AnimatePresence initial={false}>{isOpen && <motion.div role="listbox" aria-label={label} initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.14 }} className="absolute right-0 top-full z-40 mt-2 max-h-64 w-52 overflow-y-auto rounded-xl border border-gray-200 bg-white p-1.5 shadow-xl">
      {options.map((option) => <button key={option.value} type="button" role="option" aria-selected={value === option.value} onClick={() => { onChange(option.value); setIsOpen(false); }} className={`flex w-full cursor-pointer items-center rounded-lg px-3 py-2.5 text-right text-xs transition hover:bg-gray-50 ${value === option.value ? "bg-gray-50 font-bold text-[#1D1F1F]" : "text-gray-600"}`}>
        {option.label}{value === option.value && <Check size={14} className="mr-auto text-emerald-600" />}
      </button>)}
    </motion.div>}</AnimatePresence>
  </div>;
}

function ParentSectionDropdown({ sections, value, onChange, editingId }) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const options = sections.filter((section) => !section.parentSection && section._id !== editingId);
  const selected = options.find((section) => section._id === value);

  useEffect(() => {
    if (!isOpen) return undefined;
    const closeOnOutsideClick = (event) => {
      if (!dropdownRef.current?.contains(event.target)) setIsOpen(false);
    };
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [isOpen]);

  return <div ref={dropdownRef} className="relative mt-2">
    <button type="button" aria-haspopup="listbox" aria-expanded={isOpen} onClick={() => setIsOpen((open) => !open)} className={`flex h-11 w-full cursor-pointer items-center justify-between rounded-xl border bg-white px-3 text-right text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-[#1D1F1F]/15 ${isOpen ? "border-[#1D1F1F]" : "border-gray-200 hover:border-gray-400"}`}>
      <span className={selected ? "font-medium text-gray-800" : "text-gray-400"}>{selected?.name || "قسم رئيسي"}</span>
      <motion.span animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.18 }} className="text-gray-500"><ChevronDown size={17} /></motion.span>
    </button>
    <AnimatePresence initial={false}>
      {isOpen && <motion.div role="listbox" aria-label="القسم الرئيسي" initial={{ opacity: 0, y: -6, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -4, scale: 0.98 }} transition={{ duration: 0.16, ease: "easeOut" }} className="absolute right-0 top-full z-40 mt-2 max-h-64 w-full origin-top overflow-y-auto rounded-xl border border-gray-200 bg-white p-1.5 shadow-xl">
        <button type="button" role="option" aria-selected={!value} onClick={() => { onChange(""); setIsOpen(false); }} className={`flex w-full cursor-pointer items-center rounded-lg px-3 py-3 text-right text-sm transition hover:bg-gray-100 ${!value ? "bg-gray-50 font-bold text-[#1D1F1F]" : "text-gray-700"}`}>
          قسم رئيسي{!value && <Check size={15} className="mr-auto text-emerald-600" />}
        </button>
        {options.map((section) => <button key={section._id} type="button" role="option" aria-selected={value === section._id} onClick={() => { onChange(section._id); setIsOpen(false); }} className={`flex w-full cursor-pointer items-center rounded-lg px-3 py-3 text-right text-sm transition hover:bg-gray-100 ${value === section._id ? "bg-gray-50 font-bold text-[#1D1F1F]" : "text-gray-700"}`}>
          {section.name}{value === section._id && <Check size={15} className="mr-auto text-emerald-600" />}
        </button>)}
      </motion.div>}
    </AnimatePresence>
  </div>;
}

export default function AdminSections() {
  const { request } = useAuth();
  const showToast = useToast();
  const [sections, setSections] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [bannerFile, setBannerFile] = useState(null);
  const [bannerPreview, setBannerPreview] = useState("");
  const [fileInputKey, setFileInputKey] = useState(0);
  const [draggedSectionId, setDraggedSectionId] = useState("");
  const [dragOverSectionId, setDragOverSectionId] = useState("");
  const [isReordering, setIsReordering] = useState(false);
  const [sectionPendingDelete, setSectionPendingDelete] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortOrder, setSortOrder] = useState("manual");

  useEffect(() => {
    if (!bannerPreview.startsWith("blob:")) return undefined;
    return () => URL.revokeObjectURL(bannerPreview);
  }, [bannerPreview]);

  const loadSections = useCallback(async () => {
    setLoading(true);
    try {
      const response = await request("/admin/sections");
      setSections(response.sections || []);
    } catch (error) { showToast("error", error.message); }
    finally { setLoading(false); }
  }, [request, showToast]);
  useEffect(() => { loadSections(); }, [loadSections]);

  const updateForm = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  const resetEditor = () => {
    setForm(emptyForm); setEditingId(null); setBannerFile(null); setBannerPreview(""); setFileInputKey((key) => key + 1);
  };
  const chooseBannerFile = (file) => {
    setBannerFile(file || null);
    setBannerPreview(file ? URL.createObjectURL(file) : resolvePreview(form.banner.src));
  };
  const submit = async (event) => {
    event.preventDefault(); setSaving(true);
    try {
      const endpoint = editingId ? `/admin/sections/${editingId}` : "/admin/sections";
      const payload = new FormData();
      payload.append("payload", JSON.stringify(form));
      if (bannerFile) payload.append("bannerImage", bannerFile);
      const response = await request(endpoint, { method: editingId ? "PATCH" : "POST", body: payload });
      const savedParent = response.section.parentSection?._id || response.section.parentSection || "";
      if (String(savedParent) !== String(form.parentSection || "")) {
        await loadSections();
        showToast("error", "لم يتم حفظ القسم الرئيسي. حدّث خادم المتجر ثم أعد المحاولة.");
        return;
      }
      setSections((current) => (editingId
        ? current.map((section) => section._id === editingId ? response.section : section)
        : [...current, response.section]).sort((a, b) => a.sortOrder - b.sortOrder));
      resetEditor();
      showToast("success", editingId ? "تم تحديث القسم." : "تم إنشاء القسم.");
    } catch (error) { showToast("error", error.message); }
    finally { setSaving(false); }
  };
  const startEdit = (section) => {
    setEditingId(section._id);
    setForm({ name: section.name, parentSection: section.parentSection || "", banner: { src: section.banner?.src || "", alt: section.banner?.alt || "", link: section.banner?.link || "" }, sortOrder: section.sortOrder || 0, isActive: section.isActive });
    setBannerFile(null); setBannerPreview(resolvePreview(section.banner?.src || "")); setFileInputKey((key) => key + 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const remove = async (section) => {
    try {
      await request(`/admin/sections/${section._id}`, { method: "DELETE" });
      setSections((current) => current.filter((item) => item._id !== section._id));
      if (editingId === section._id) resetEditor();
      setSectionPendingDelete(null);
    } catch (error) { showToast("error", error.message); }
  };
  const dropSectionOn = async (targetId) => {
    const sourceId = draggedSectionId;
    setDraggedSectionId("");
    setDragOverSectionId("");
    if (!sourceId || sourceId === targetId || isReordering) return;

    const previousSections = sections;
    const nextSections = [...sections];
    const sourceIndex = nextSections.findIndex((section) => section._id === sourceId);
    const targetIndex = nextSections.findIndex((section) => section._id === targetId);
    if (sourceIndex < 0 || targetIndex < 0) return;
    const [movedSection] = nextSections.splice(sourceIndex, 1);
    nextSections.splice(targetIndex, 0, movedSection);
    const orderedSections = nextSections.map((section, index) => ({ ...section, sortOrder: index + 1 }));
    setSections(orderedSections);
    setIsReordering(true);

    try {
      await Promise.all(orderedSections.map((section) => request(`/admin/sections/${section._id}`, {
        method: "PATCH",
        body: JSON.stringify({
          name: section.name,
          parentSection: section.parentSection || "",
          banner: section.banner || { src: "", alt: "", link: "" },
          sortOrder: section.sortOrder,
          isActive: section.isActive,
        }),
      })));
      showToast("success", "تم حفظ ترتيب الأقسام.");
    } catch (error) {
      setSections(previousSections);
      showToast("error", error.message || "تعذر حفظ ترتيب الأقسام.");
      await loadSections();
    } finally {
      setIsReordering(false);
    }
  };

  const displayedSections = useMemo(() => {
    const query = searchQuery.trim().toLocaleLowerCase("ar");
    return sections
      .filter((section) => !query || section.name.toLocaleLowerCase("ar").includes(query))
      .sort((first, second) => {
        if (sortOrder === "name-asc") return first.name.localeCompare(second.name, "ar");
        if (sortOrder === "name-desc") return second.name.localeCompare(first.name, "ar");
        if (sortOrder === "newest") return new Date(second.createdAt || 0).getTime() - new Date(first.createdAt || 0).getTime();
        return (first.sortOrder || 0) - (second.sortOrder || 0);
      });
  }, [sections, searchQuery, sortOrder]);

  const clearSectionFilters = () => {
    setSearchQuery("");
    setSortOrder("manual");
  };

  return <div className="space-y-6" dir="rtl">
    <form onSubmit={submit} className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7">
      <div className="mb-5 flex items-center justify-between gap-3"><div><h2 className="text-lg font-bold">{editingId ? "تعديل القسم" : "إنشاء قسم"}</h2><p className="mt-1 text-sm text-gray-500">أنشئ أقسام المتجر وأضف صورة عريضة تظهر قبل منتجات كل قسم.</p></div>{editingId && <button type="button" onClick={resetEditor} className="grid h-9 w-9 cursor-pointer place-items-center rounded-full hover:bg-gray-100" aria-label="إلغاء التعديل"><X size={18} /></button>}</div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-semibold text-gray-700">اسم القسم<input required minLength={2} maxLength={100} value={form.name} onChange={(event) => updateForm("name", event.target.value)} className={fieldClass} placeholder="مثال: الدروع التذكارية" /></label>
        <label className="text-sm font-semibold text-gray-700">القسم الرئيسي<ParentSectionDropdown sections={sections} value={form.parentSection} onChange={(value) => updateForm("parentSection", value)} editingId={editingId} /></label>
        <div className="sm:col-span-2"><label htmlFor="section-banner-image" className="text-sm font-semibold text-gray-700">صورة غلاف القسم</label><label htmlFor="section-banner-image" className="mt-2 flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border border-dashed border-gray-300 bg-gray-50 px-4 py-3 text-sm text-gray-600 transition hover:border-gray-500 hover:bg-gray-100"><Upload size={17} /><span className="font-semibold">{bannerFile?.name || (form.banner.src ? "اختيار صورة جديدة" : "رفع صورة")}</span><span className="mr-auto text-xs text-gray-400">JPG أو PNG أو WebP أو AVIF، حتى 5 MB</span></label><input key={fileInputKey} id="section-banner-image" type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={(event) => chooseBannerFile(event.target.files?.[0])} className="sr-only" /></div>
        <label className="text-sm font-semibold text-gray-700 sm:col-span-2">الرابط عند الضغط على الغلاف<input dir="ltr" value={form.banner.link} onChange={(event) => updateForm("banner", { ...form.banner, link: event.target.value })} className={fieldClass} placeholder="/products أو https://example.com" /></label>
        <label className="text-sm font-semibold text-gray-700 sm:col-span-2">النص البديل للصورة<input value={form.banner.alt} onChange={(event) => updateForm("banner", { ...form.banner, alt: event.target.value })} className={fieldClass} /></label>
        {(bannerPreview || form.banner.src) && <img src={bannerPreview || resolvePreview(form.banner.src)} alt={form.banner.alt} className="sm:col-span-2 aspect-[16/6] w-full rounded-xl object-cover" />}
        <div className="sm:col-span-2"><span className="mb-2 block text-sm font-medium text-gray-700">القسم ظاهر في المتجر</span><div className="flex items-center gap-3"><button type="button" role="switch" aria-checked={form.isActive} onClick={() => updateForm("isActive", !form.isActive)} className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full p-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D1F1F]/30 focus-visible:ring-offset-2 ${form.isActive ? "bg-emerald-600" : "bg-gray-300"}`}><span className={`grid h-5 w-5 place-items-center rounded-full bg-white text-emerald-700 shadow transition-transform ${form.isActive ? "translate-x-0" : "-translate-x-5"}`}>{form.isActive && <Check size={13} strokeWidth={3} />}</span></button><span className={`text-xs font-semibold leading-none ${form.isActive ? "text-emerald-700" : "text-gray-500"}`}>{form.isActive ? "ظاهر" : "مخفي"}</span></div></div>
      </div>
      <button disabled={saving} type="submit" className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#1D1F1F] px-5 py-3 text-sm font-semibold text-white disabled:cursor-wait disabled:opacity-60">{editingId ? <Save size={16} /> : <Plus size={16} />}{saving ? "جارٍ الحفظ…" : editingId ? "حفظ القسم" : "إنشاء القسم"}</button>
    </form>
    <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7">
      <div className="mb-5 space-y-3 rounded-2xl border border-gray-100 bg-gray-50/50 p-4">
        <label className="relative block"><Search size={18} aria-hidden="true" className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-gray-400" /><input value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} placeholder="ابحث باسم القسم..." aria-label="ابحث في الأقسام" className="min-h-12 w-full rounded-xl border border-gray-200 bg-white pr-11 pl-11 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-gray-400 focus:ring-4 focus:ring-gray-900/5" />{searchQuery && <button type="button" onClick={() => setSearchQuery("")} aria-label="مسح البحث" className="absolute left-3 top-1/2 grid h-8 w-8 -translate-y-1/2 cursor-pointer place-items-center rounded-lg text-gray-400 hover:bg-gray-100"><X size={16} /></button>}</label>
        <div className="flex flex-wrap items-center gap-2.5"><span className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500"><SlidersHorizontal size={14} />الترتيب</span><SectionFilterDropdown label="الترتيب" value={sortOrder} onChange={setSortOrder} options={[{ value: "manual", label: "الترتيب اليدوي" }, { value: "newest", label: "الأحدث أولًا" }, { value: "name-asc", label: "الاسم: أ-ي" }, { value: "name-desc", label: "الاسم: ي-أ" }]} />{(searchQuery || sortOrder !== "manual") && <><span className="text-xs text-gray-500">عرض {new Intl.NumberFormat("ar-SA").format(displayedSections.length)} من {new Intl.NumberFormat("ar-SA").format(sections.length)}</span><button type="button" onClick={clearSectionFilters} className="cursor-pointer text-xs font-bold text-gray-700 underline underline-offset-4">مسح البحث والفلاتر</button></>}</div>
      </div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2"><h2 className="text-lg font-bold">أقسام المتجر</h2>{sections.length > 1 && <p className="text-xs text-gray-400">اسحب المقبض بجانب الصورة لتغيير ترتيب القسم</p>}</div>
      {loading ? <div className="grid min-h-32 place-items-center"><LoaderCircle className="animate-spin" /></div> : sections.length && displayedSections.length ? <div className="space-y-3 rounded-xl" aria-busy={isReordering}>
        {displayedSections.map((section) => <article key={section._id} onDragOver={(event) => { if (draggedSectionId && sortOrder === "manual" && !searchQuery) { event.preventDefault(); event.dataTransfer.dropEffect = "move"; setDragOverSectionId(section._id); } }} onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setDragOverSectionId(""); }} onDrop={(event) => { event.preventDefault(); dropSectionOn(section._id); }} className={`flex flex-wrap items-center gap-3 rounded-xl border p-3 transition-colors ${dragOverSectionId === section._id && draggedSectionId !== section._id ? "border-[#1D1F1F] bg-gray-50 ring-2 ring-[#1D1F1F]/10" : "border-gray-100"} ${draggedSectionId === section._id ? "opacity-45" : ""}`}>
          <button type="button" draggable={!isReordering} aria-label={`اسحب لتغيير ترتيب قسم ${section.name}`} title="اسحب لتغيير الترتيب" onDragStart={(event) => { event.dataTransfer.effectAllowed = "move"; event.dataTransfer.setData("text/plain", section._id); setDraggedSectionId(section._id); }} onDragEnd={() => { setDraggedSectionId(""); setDragOverSectionId(""); }} className={`grid h-10 w-8 shrink-0 cursor-grab touch-none place-items-center rounded-lg text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 active:cursor-grabbing ${isReordering ? "cursor-wait opacity-50" : ""}`}><GripVertical size={19} /></button>
          {section.banner?.src ? <img src={section.banner.src} alt={section.banner.alt} className="h-16 w-28 rounded-lg object-cover" /> : <span className="grid h-16 w-28 place-items-center rounded-lg bg-gray-50 text-gray-400"><ImagePlus size={20} /></span>}
          <div className="min-w-0 flex-1"><h3 className="font-bold">{section.name}</h3><p className="mt-1 text-xs text-gray-500">{section.isActive ? "ظاهر" : "مخفي"} · الترتيب {section.sortOrder || 0}</p></div>
          <button type="button" onClick={() => startEdit(section)} className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-2 text-sm text-gray-600 hover:bg-gray-100"><Pencil size={15} />تعديل</button>
          <button type="button" onClick={() => setSectionPendingDelete(section)} className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50"><Trash2 size={15} />حذف</button>
        </article>)}
      </div> : sections.length ? <div className="grid min-h-40 place-items-center rounded-xl border border-dashed border-gray-200 bg-gray-50 px-6 text-center"><div><Search size={24} className="mx-auto text-gray-300" /><p className="mt-2 text-sm font-bold text-gray-700">لا توجد أقسام مطابقة</p><button type="button" onClick={clearSectionFilters} className="mt-2 cursor-pointer text-xs font-bold text-gray-800 underline underline-offset-4">مسح البحث والفلاتر</button></div></div> : <p className="rounded-xl bg-gray-50 p-8 text-center text-sm text-gray-500">لا توجد أقسام. أنشئ أول قسم ثم اربط المنتجات به.</p>}
      <ConfirmDialog open={Boolean(sectionPendingDelete)} title="حذف القسم" message={sectionPendingDelete ? `حذف القسم «${sectionPendingDelete.name}»؟ ستبقى المنتجات ويمكن إسنادها إلى قسم آخر.` : ""} confirmLabel="حذف القسم" onCancel={() => setSectionPendingDelete(null)} onConfirm={() => remove(sectionPendingDelete)} />
    </section>
  </div>;
}
