import React, { useState, useRef, useEffect, useCallback } from "react";
import { supabase, fromRow, toRow } from "./lib/supabase.js";
import { Search, MessageSquare, Calculator, ScanLine, TrendingUp, MapPin, Send, Loader2, ArrowUpRight, ArrowDownRight, ArrowLeft, Sparkles, Upload, X, BarChart3, PlusCircle, ShieldCheck, Check, Trash2, Star, Clock, Home, BedDouble, Maximize2, CalendarDays } from "lucide-react";
import { HERO_IMG, PLAN_IMG, KEY_IMG, typeImage, TYPE_GALLERY } from "./assets.js";

// ============================================================
// بيانات جغرافية شاملة (مدمجة)
// ============================================================
// ============================================================
// قاعدة البيانات الجغرافية — مناطق السعودية الـ13 + أهم المدن والأحياء
// البنية: REGIONS = { المنطقة: { cities: { المدينة: [أحياء] } } }
// ملاحظة: الأحياء تمثّل أهم المناطق العقارية، وليست حصرًا كاملاً.
// يستطيع العميل إضافة حي جديد غير موجود عبر نموذج الإضافة.
// ============================================================

const REGIONS = {
  "الرياض": {
    cities: {
      "الرياض": ["النرجس", "الملقا", "الياسمين", "العقيق", "حطين", "الصحافة", "النخيل", "قرطبة", "الربيع", "غرناطة", "الملز", "العليا", "السليمانية", "المروج", "الورود", "اليرموك", "الرمال", "المونسية", "إشبيلية", "القادسية"],
      "الخرج": ["العزيزية", "النسيم", "الفيصلية", "السلام", "المنتزه"],
      "الدرعية": ["البجيري", "الطريف", "غصيبة", "السمحة"],
      "المجمعة": ["الخالدية", "النهضة", "الروضة"],
    },
  },
  "مكة المكرمة": {
    cities: {
      "جدة": ["الشاطئ", "الحمراء", "الروضة", "السلامة", "النعيم", "الزهراء", "أبحر الشمالية", "أبحر الجنوبية", "الصفا", "المرجان", "البساتين", "النهضة", "الفيصلية", "الربوة", "الخالدية", "الأندلس"],
      "مكة المكرمة": ["العزيزية", "الششة", "الزاهر", "النسيم", "الشوقية", "العوالي", "الرصيفة", "بطحاء قريش", "الكعكية", "النوارية"],
      "الطائف": ["الحوية", "شهار", "الوسام", "السلامة", "الفيصلية", "القمرية", "نخب"],
    },
  },
  "المنطقة الشرقية": {
    cities: {
      "الدمام": ["الشاطئ", "الحمراء", "الفيصلية", "الجلوية", "الفرسان", "ضاحية الملك فهد", "طيبة", "النورس", "الأمانة", "النزهة", "الروضة", "العدامة", "الزهور", "بدر", "المنار", "الفاخرية"],
      "الخبر": ["العقربية", "اليرموك", "الراكة", "الحمراء", "العزيزية", "الخزامى", "البحر", "اللؤلؤ", "الجسر", "الكورنيش", "الثقبة", "الروابي", "إشبيليا", "الصواري"],
      "الظهران": ["الدوحة", "هجر", "تهامة", "القشلة", "جامعة الملك فهد"],
      "الجبيل": ["الفناتير", "الدفي", "اللؤلؤ", "الحويلات", "الدانة", "الفيحاء", "البحيرة", "النخيل", "الروضة", "الجلمودة", "مدينة الجبيل الصناعية", "الحمراء"],
      "الأحساء (الهفوف)": ["الراشدية", "المزروعية", "النعاثل", "الصالحية", "محاسن", "الورود", "البصيرة", "السلمانية", "الهدا"],
      "القطيف": ["القلعة", "الناصرة", "الشريعة", "الخويلدية", "أم الحمام", "الجش"],
      "حفر الباطن": ["العزيزية", "الفيصلية", "الجامعيين", "المحمدية"],
      "رأس تنورة": ["النجمة", "الخليج", "الزهور"],
    },
  },
  "المدينة المنورة": {
    cities: {
      "المدينة المنورة": ["العوالي", "قباء", "الحرة الشرقية", "الدفاع", "شظاة", "الأزهري", "الرانوناء", "النبلاء", "الملك فهد", "بني حارثة", "العاقول", "الجرف"],
      "ينبع": ["الشربتلي", "الردة", "البحر", "الناصفة", "ينبع الصناعية", "الفيحاء"],
      "العلا": ["المعتدل", "الديرة", "الخريبة"],
    },
  },
  "القصيم": {
    cities: {
      "بريدة": ["الصفراء", "الريان", "النهضة", "الفايزية", "الإسكان", "الرحاب", "السالمية", "الخليج"],
      "عنيزة": ["المروج", "الفايزية", "الخضراء", "النخيل", "الروضة"],
      "الرس": ["الندى", "المنتزه", "الخالدية"],
    },
  },
  "عسير": {
    cities: {
      "أبها": ["المنسك", "الموظفين", "النميص", "الخالدية", "السودة", "المحالة", "الربوة", "النزهة"],
      "خميس مشيط": ["الراقي", "تندحة", "الواحة", "النصب", "الموسى", "شكر"],
      "بيشة": ["النهضة", "الربيع", "العزيزية"],
    },
  },
  "تبوك": {
    cities: {
      "تبوك": ["المروج", "الورود", "السليمانية", "العزيزية", "الفيصلية", "الروضة", "أبا الرشاش", "المصيف"],
      "ضباء": ["الشاطئ", "الميناء", "الفيصلية"],
      "حقل": ["الكورنيش", "المرجان"],
    },
  },
  "حائل": {
    cities: {
      "حائل": ["المطار", "النقرة", "الوسيطاء", "صبابة", "الخزامى", "المنتزه الشرقي", "برزان", "الزبارة"],
      "بقعاء": ["المركز", "الشمالية"],
    },
  },
  "نجران": {
    cities: {
      "نجران": ["الفهد", "الفيصلية", "الضباط", "أبا السعود", "الحضن", "الفيصلية", "شعب رير"],
      "شرورة": ["المركز", "الأمل"],
    },
  },
  "الباحة": {
    cities: {
      "الباحة": ["المنتزه", "الظفير", "شهبة", "الوية", "الزرائب"],
      "بلجرشي": ["المركز", "الجنوبية"],
    },
  },
  "الجوف": {
    cities: {
      "سكاكا": ["العزيزية", "الفيصلية", "الشلهوب", "القادسية", "الروضة"],
      "دومة الجندل": ["المركز", "الجوبة"],
      "القريات": ["الأندلس", "المنتزه", "الفيصلية"],
    },
  },
  "الحدود الشمالية": {
    cities: {
      "عرعر": ["المنتزه", "الفيصلية", "البلدية", "المساعدية", "الجوهرة"],
      "رفحاء": ["المركز", "النسيم"],
      "طريف": ["المركز", "الشمالية"],
    },
  },
  "جازان": {
    cities: {
      "جازان": ["الروضة", "الصفا", "المطار", "الشاطئ", "الرويس", "مطلع"],
      "صبيا": ["المركز", "العالية"],
      "أبو عريش": ["المركز", "الخضراء"],
    },
  },
};

// تسطيح: قائمة كل المناطق
const REGION_LIST = Object.keys(REGIONS);

// مدن منطقة معينة
function citiesOf(region) {
  return region && REGIONS[region] ? Object.keys(REGIONS[region].cities) : [];
}

// أحياء مدينة معينة
function districtsOf(region, city) {
  return region && city && REGIONS[region]?.cities[city] ? REGIONS[region].cities[city] : [];
}


// ============================================================
// عقار AI — مستشارك العقاري الذكي
// نسخة MVP تعمل بـ Claude API مباشرة
// ============================================================

// --- بيانات عقارية تجريبية (المنطقة الشرقية) ---
// ============================================================
// بيانات الأحياء — تصنيف ثلاثي للمنطقة الشرقية
// الفئة: "راقٍ" (نمو رأسمالي) | "متوازن" (أفضل عائد) | "ناشئ" (نمو مستقبلي)
// avgSqm: متوسط سعر المتر التقديري (ر.س) — للعرض، يُغذّى ببيانات سكني/العدل في الإنتاج
// growth: النمو السنوي المتوقع التقريبي (%)
// demand: درجة الطلب الإيجاري (0–100)
// ملاحظة: الأرقام استرشادية وليست بيانات صفقات رسمية
// ============================================================
const DISTRICTS = {
  // — الفئة الأولى: راقٍ / نمو رأسمالي —
  "الشاطئ":            { city: "الدمام", tier: "راقٍ",   avgSqm: 4500, growth: 6, demand: 90 },
  "العقربية":          { city: "الخبر",  tier: "راقٍ",   avgSqm: 4600, growth: 5, demand: 88 },
  "اليرموك":           { city: "الخبر",  tier: "راقٍ",   avgSqm: 4100, growth: 5, demand: 80 },
  "الحمراء":           { city: "الدمام", tier: "راقٍ",   avgSqm: 4300, growth: 5, demand: 82 },
  // — الفئة الثانية: متوازن / أفضل عائد —
  "الفيصلية":          { city: "الدمام", tier: "متوازن", avgSqm: 3600, growth: 6, demand: 86 },
  "الراكة":            { city: "الخبر",  tier: "متوازن", avgSqm: 4000, growth: 6, demand: 87 },
  "الفناتير":          { city: "الجبيل", tier: "متوازن", avgSqm: 4150, growth: 5, demand: 78 },
  "الجلوية":           { city: "الدمام", tier: "متوازن", avgSqm: 3700, growth: 4, demand: 75 },
  // — الفئة الثالثة: ناشئ / نمو مستقبلي —
  "الفرسان":           { city: "الدمام", tier: "ناشئ",   avgSqm: 2800, growth: 9, demand: 65 },
  "ضاحية الملك فهد":   { city: "الدمام", tier: "ناشئ",   avgSqm: 2400, growth: 8, demand: 60 },
  "طيبة":              { city: "الدمام", tier: "ناشئ",   avgSqm: 2200, growth: 7, demand: 58 },
};

// خصائص العرض لكل فئة
const TIER_STYLE = {
  "راقٍ":   { color: "#a8792c", dot: "🟡", note: "سعر دخول مرتفع، نمو قيمة أقوى" },
  "متوازن": { color: "#15803d", dot: "🟢", note: "أفضل توازن بين السعر والعائد" },
  "ناشئ":   { color: "#2563eb", dot: "🔵", note: "دخول رخيص، رهان طويل المدى" },
};

// حالات العقار: "منشور" يظهر للجميع | "معلّق" بانتظار الأدمن | "مرفوض"
// العقارات تُحفظ الآن في قاعدة بيانات Supabase (جدول properties).

// متوسط سعر المتر التقريبي حسب المدينة (للأحياء غير المصنّفة) — استرشادي
const CITY_AVG_SQM = {
  "الرياض": 5500, "جدة": 5200, "مكة المكرمة": 5800, "المدينة المنورة": 3800,
  "الدمام": 3700, "الخبر": 4300, "الظهران": 4200, "الجبيل": 3900,
  "الأحساء (الهفوف)": 2600, "القطيف": 2800, "بريدة": 2700, "عنيزة": 2500,
  "أبها": 3200, "خميس مشيط": 2600, "تبوك": 2700, "حائل": 2400,
  "نجران": 2200, "الباحة": 2300, "سكاكا": 2300, "عرعر": 2200, "جازان": 2600,
};

// تقدير سعر المتر: الحي المصنّف أولًا، ثم المدينة، ثم افتراضي
function estimateSqm(district, city) {
  if (DISTRICTS[district]) return DISTRICTS[district].avgSqm;
  if (CITY_AVG_SQM[city]) return CITY_AVG_SQM[city];
  return 3500;
}

const fmt = (n) => new Intl.NumberFormat("ar-SA").format(Math.round(n));

// --- استدعاء Claude API ---
async function callClaude(messages, systemPrompt, maxTokens = 1200) {
  const res = await fetch("/api/claude", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-6",
      max_tokens: maxTokens,
      system: systemPrompt,
      messages,
    }),
  });
  if (!res.ok) throw new Error("api_error");
  const data = await res.json();
  return data.content.filter((b) => b.type === "text").map((b) => b.text).join("\n");
}

// ============================================================
const TABS = [
  { id: "home", label: "الرئيسية", icon: Home },
  { id: "advisor", label: "المستشار الذكي", icon: MessageSquare },
  { id: "search", label: "البحث", icon: Search },
  { id: "valuation", label: "تقييم السعر", icon: TrendingUp },
  { id: "calc", label: "حاسبة العائد", icon: Calculator },
  { id: "vision", label: "تحليل الصور", icon: ScanLine },
  { id: "add", label: "أضف عقارك", icon: PlusCircle },
  { id: "admin", label: "الإدارة", icon: ShieldCheck },
];

// ============================================================
// شعار عقار AI — سقف داخل دائرة ذهبية (متجهي SVG)
// ============================================================
function Logo({ size = 40 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="شعار عقار AI">
      <defs>
        <linearGradient id="aqarBg" x1="10" y1="4" x2="70" y2="78" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#17614f" />
          <stop offset="1" stopColor="#0a302a" />
        </linearGradient>
        <linearGradient id="aqarGold" x1="20" y1="14" x2="60" y2="66" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#f7e4b3" />
          <stop offset=".5" stopColor="#dcb262" />
          <stop offset="1" stopColor="#b8893a" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="76" height="76" rx="22" fill="url(#aqarBg)" />
      <rect x="2.6" y="2.6" width="74.8" height="74.8" rx="21.4" stroke="#f7e4b3" strokeOpacity=".18" strokeWidth="1.2" />
      <path d="M14 40 L40 17 L66 40" stroke="url(#aqarGold)" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M21.5 35 V62.5 M58.5 35 V62.5 M15.5 62.5 H64.5" stroke="url(#aqarGold)" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M33.5 62.5 V50 A6.5 6.5 0 0 1 46.5 50 V62.5" stroke="url(#aqarGold)" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M40 26.5 L41.25 30.25 L45 31.5 L41.25 32.75 L40 36.5 L38.75 32.75 L35 31.5 L38.75 30.25 Z" fill="#fff" />
    </svg>
  );
}

// الشعار الكامل: الرمز + اسم المنصة
function Wordmark({ size = 42, tagline = true, light = false }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 11 }}>
      <Logo size={size} />
      <span style={{ display: "flex", flexDirection: "column", gap: 5 }}>
        <span style={{ display: "flex", alignItems: "center", gap: 7, lineHeight: 1 }}>
          <span style={{ fontFamily: "'Noto Kufi Arabic', sans-serif", fontWeight: 800, fontSize: size * 0.56, color: light ? "#fff" : "#0f2e29", letterSpacing: 0 }}>عقار</span>
          <span style={styles.aiBadge}>AI</span>
        </span>
        {tagline && <span style={{ fontSize: 11.5, color: light ? "rgba(255,255,255,.75)" : "#7a7465", fontWeight: 400, lineHeight: 1 }}>مستشارك العقاري الذكي</span>}
      </span>
    </span>
  );
}

export default function AqarAI() {
  const [tab, setTab] = useState("home");
  // فلاتر مسبقة للبحث عند القدوم من الصفحة الرئيسية
  const [searchPreset, setSearchPreset] = useState({ key: 0 });
  function goSearch(preset = {}) { setSearchPreset({ ...preset, key: Date.now() }); setTab("search"); window.scrollTo({ top: 0, behavior: "smooth" }); }
  function go(id) { setTab(id); window.scrollTo({ top: 0, behavior: "smooth" }); }
  // مصدر الحقيقة الوحيد للعقارات — قاعدة بيانات Supabase
  const [properties, setProperties] = useState([]);
  const [bankAccounts, setBankAccounts] = useState([]);
  const [loadError, setLoadError] = useState("");
  // مصادقة الأدمن عبر Supabase Auth + جدول admins
  const [isAdmin, setIsAdmin] = useState(false);

  const loadProperties = useCallback(async () => {
    // RLS: الزائر يرى المنشور فقط، والأدمن يرى الكل
    const { data, error } = await supabase.from("properties").select("*").order("created_at", { ascending: false });
    if (error) { setLoadError("تعذّر تحميل العقارات. حاول تحديث الصفحة."); return; }
    setLoadError("");
    setProperties(data.map(fromRow));
  }, []);

  const checkAdmin = useCallback(async (session) => {
    if (!session) { setIsAdmin(false); return; }
    const { data } = await supabase.from("admins").select("user_id").eq("user_id", session.user.id).maybeSingle();
    setIsAdmin(!!data);
  }, []);

  useEffect(() => {
    supabase.from("bank_accounts").select("bank, holder, iban").eq("active", true).order("sort")
      .then(({ data }) => setBankAccounts(data || []));
    supabase.auth.getSession().then(({ data }) => checkAdmin(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => { checkAdmin(session); });
    return () => sub.subscription.unsubscribe();
  }, [checkAdmin]);

  // إعادة التحميل عند تغيّر صلاحية الأدمن (ليرى الإعلانات المعلّقة)
  useEffect(() => { loadProperties(); }, [isAdmin, loadProperties]);

  const published = properties.filter((p) => p.status === "منشور");
  const pendingCount = properties.filter((p) => p.status === "معلّق").length;

  // إضافة عقار جديد (يدخل معلّقًا بانتظار الأدمن)
  async function addProperty(prop) {
    const { error } = await supabase.from("properties").insert(toRow({ ...prop, status: "معلّق", featured: false }));
    if (error) throw error;
    if (isAdmin) loadProperties();
  }
  async function updateProperty(id, patch) {
    const { error } = await supabase.from("properties").update(patch).eq("id", id);
    if (error) { alertError(); return; }
    setProperties((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  }
  // تغيير حالة عقار (موافقة/رفض)
  function setStatus(id, status) { updateProperty(id, { status }); }
  // تبديل التمييز
  function toggleFeatured(id) {
    const p = properties.find((x) => x.id === id);
    if (p) updateProperty(id, { featured: !p.featured });
  }
  // حذف عقار
  async function removeProperty(id) {
    const { error } = await supabase.from("properties").delete().eq("id", id);
    if (error) { alertError(); return; }
    setProperties((prev) => prev.filter((p) => p.id !== id));
  }
  function alertError() { setLoadError("تعذّر حفظ التعديل. تأكد من تسجيل الدخول وحاول مجددًا."); }
  async function logout() { await supabase.auth.signOut(); setIsAdmin(false); }

  return (
    <div dir="rtl" style={styles.app}>
      <style>{globalCSS}</style>

      {/* Header */}
      <header style={styles.header}>
        <div style={styles.headerInner}>
          <button style={styles.brand} onClick={() => go("home")} aria-label="الرئيسية">
            <Wordmark size={42} />
          </button>
          <button style={styles.headerCta} onClick={() => go("add")}>
            <PlusCircle size={16} /> <span className="hide-sm">أضف عقارك</span>
          </button>
        </div>
        {/* Tabs */}
        <nav style={styles.tabs} className="no-scrollbar">
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button key={t.id} onClick={() => go(t.id)} className="tab-btn"
                style={{ ...styles.tab, ...(active ? styles.tabActive : {}) }}>
                <Icon size={16} strokeWidth={active ? 2.4 : 1.9} />
                <span>{t.label}</span>
                {t.id === "admin" && pendingCount > 0 && (
                  <span style={styles.tabBadge}>{pendingCount}</span>
                )}
              </button>
            );
          })}
        </nav>
      </header>

      <main style={styles.main}>
        {loadError && <div style={{ ...styles.loginError, textAlign: "center", padding: 10 }}>{loadError}</div>}
        {tab === "home" && <HomeTab properties={published} onSearch={goSearch} go={go} />}
        {tab === "advisor" && <Advisor properties={published} />}
        {tab === "search" && <SearchTab key={searchPreset.key} preset={searchPreset} properties={published} />}
        {tab === "valuation" && <Valuation />}
        {tab === "calc" && <RentCalculator />}
        {tab === "vision" && <VisionTab />}
        {tab === "add" && <AddProperty onAdd={addProperty} bankAccounts={bankAccounts} onDone={() => setTab("search")} />}
        {tab === "admin" && (
          isAdmin ? (
            <AdminPanel properties={properties} setStatus={setStatus}
              toggleFeatured={toggleFeatured} removeProperty={removeProperty}
              onLogout={logout} />
          ) : (
            <AdminLogin />
          )
        )}
      </main>

      <footer style={styles.footer}>
        <div style={styles.footerInner}>
          <Wordmark size={34} tagline={false} />
          <div>نسخة تجريبية · التقديرات استرشادية وليست ضمانًا استثماريًا</div>
        </div>
      </footer>
    </div>
  );
}

// ============================================================
// 1) المستشار الذكي
// ============================================================
function Advisor({ properties = [] }) {
  const [msgs, setMsgs] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);

  const propsContext = properties.map((p) => {
    const d = DISTRICTS[p.district] || {};
    const yld = p.rentYearly ? ((p.rentYearly / p.price) * 100).toFixed(1) : null;
    return `#${p.id} ${p.type} في ${p.district} (${p.city}) — السعر ${fmt(p.price)} ر.س، المساحة ${p.area}م²، العمر ${p.age} سنة${yld ? `، عائد إيجاري ~${yld}%` : ""}، فئة الحي: ${d.tier || "غير مصنّف"}${d.growth ? `، نمو متوقع ~${d.growth}% سنويًا` : ""}`;
  }).join("\n");

  const tiersGuide = Object.entries(TIER_STYLE)
    .map(([t, s]) => `- ${t}: ${s.note}`).join("\n");

  const SYS = `أنت "عقار AI"، مستشار استثمار عقاري سعودي خبير. تتحدث بالعربية بإيجاز واحترافية.
لديك قائمة العقارات المتاحة التالية فقط، ولا تخترع عقارات غير موجودة:
${propsContext}

تصنيف الأحياء حسب الدور الاستثماري:
${tiersGuide}

عند رد المستخدم:
- افهم ميزانيته وهدفه (سكن أم استثمار) ومدينته.
- اقترح من القائمة أعلاه أنسب عقار أو عقارين بأرقامها (#).
- وازِن بين الهدف وفئة الحي: للدخل الشهري رشّح "متوازن"، للنمو طويل المدى رشّح "ناشئ"، للسكن الراقي وحفظ القيمة رشّح "راقٍ".
- اذكر باختصار: سبب الترشيح، العائد التقريبي إن وُجد، فئة الحي ونموّه، وملاحظة مخاطرة واحدة.
- إن نقصت معلومة مهمة اسأل سؤالًا واحدًا فقط.
- ذكّر بإيجاز أن التقديرات استرشادية. لا تتجاوز 160 كلمة.`;

  const examples = [
    "لدي 800 ألف وأريد شقة استثمارية في الخبر بأعلى عائد",
    "ميزانيتي 1.5 مليون للسكن في الدمام، وش تنصح؟",
    "أبغى أرض للاستثمار طويل المدى",
  ];

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [msgs, loading]);

  async function send(text) {
    const q = (text ?? input).trim();
    if (!q || loading) return;
    const next = [...msgs, { role: "user", content: q }];
    setMsgs(next);
    setInput("");
    setLoading(true);
    try {
      const reply = await callClaude(next, SYS);
      setMsgs([...next, { role: "assistant", content: reply }]);
    } catch {
      setMsgs([...next, { role: "assistant", content: "تعذّر الاتصال بالمحرك الذكي الآن. حاول مرة أخرى." }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={styles.advisorWrap}>
      <div ref={scrollRef} style={styles.chatScroll}>
        {msgs.length === 0 && (
          <div style={styles.emptyChat}>
            <div style={styles.emptyIcon}><MessageSquare size={28} color="#ecd08f" /></div>
            <h2 style={styles.emptyTitle}>اكتب طلبك بالعربية الطبيعية</h2>
            <p style={styles.emptySub}>صف ميزانيتك ومدينتك وهدفك، ودع الذكاء الاصطناعي يجد لك أفضل عقار.</p>
            <div style={styles.chips}>
              {examples.map((e, i) => (
                <button key={i} style={styles.chip} onClick={() => send(e)}>{e}</button>
              ))}
            </div>
          </div>
        )}
        {msgs.map((m, i) => (
          <div key={i} style={{ ...styles.bubbleRow, justifyContent: m.role === "user" ? "flex-start" : "flex-end" }}>
            <div style={{ ...styles.bubble, ...(m.role === "user" ? styles.bubbleUser : styles.bubbleAI) }}>
              {m.content}
            </div>
          </div>
        ))}
        {loading && (
          <div style={{ ...styles.bubbleRow, justifyContent: "flex-end" }}>
            <div style={{ ...styles.bubble, ...styles.bubbleAI, display: "flex", gap: 8, alignItems: "center" }}>
              <Loader2 size={15} className="spin" color="#a8792c" /> يحلل الخيارات…
            </div>
          </div>
        )}
      </div>
      <div style={styles.inputBar}>
        <input
          style={styles.input}
          value={input}
          placeholder="مثال: لدي مليون ريال وأريد استثمارًا آمنًا في الدمام…"
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
        />
        <button style={styles.sendBtn} onClick={() => send()} disabled={loading}>
          <Send size={17} />
        </button>
      </div>
    </div>
  );
}

// ============================================================
// 2) البحث
// ============================================================
function SearchTab({ properties = [], preset = {} }) {
  const [region, setRegion] = useState(preset.region || "الكل");
  const [city, setCity] = useState(preset.city || "الكل");
  const [district, setDistrict] = useState("الكل");
  const [type, setType] = useState(preset.type || "الكل");
  const [tier, setTier] = useState("الكل");
  const [maxPrice, setMaxPrice] = useState(MAX_PRICE);

  const types = ["الكل", ...TYPE_GALLERY];
  const tiers = ["الكل", "راقٍ", "متوازن", "ناشئ"];

  // قوائم متتالية معتمدة على النظام الجغرافي
  const cityOptions = region === "الكل" ? [] : citiesOf(region);
  const districtOptions = (region === "الكل" || city === "الكل") ? [] : districtsOf(region, city);

  function changeRegion(v) { setRegion(v); setCity("الكل"); setDistrict("الكل"); }
  function changeCity(v) { setCity(v); setDistrict("الكل"); }

  const results = properties.filter(
    (p) => (region === "الكل" || p.region === region) &&
      (city === "الكل" || p.city === city) &&
      (district === "الكل" || p.district === district) &&
      (type === "الكل" || p.type === type) &&
      (tier === "الكل" || (DISTRICTS[p.district]?.tier === tier)) &&
      (maxPrice >= MAX_PRICE || p.price <= maxPrice)
  );

  // العقارات المميّزة أولًا
  const sorted = [...results].sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));

  return (
    <div style={styles.pad}>
      <div style={styles.pageHead}>
        <h2 style={styles.pageTitle}>تصفّح العقارات</h2>
        <p style={styles.pageSub}>فلتر حسب المنطقة والنوع والميزانية، والعقارات المميّزة تظهر أولًا.</p>
      </div>
      <div style={{ ...styles.formCard, ...styles.filters }}>
        {/* المنطقة → المدينة → الحي عبر قوائم منسدلة */}
        <div style={styles.selectRow}>
          <div style={styles.selectCol}>
            <label style={styles.flabel}>المنطقة</label>
            <select value={region} onChange={(e) => changeRegion(e.target.value)} style={styles.select}>
              <option value="الكل">كل المناطق</option>
              {REGION_LIST.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
          <div style={styles.selectCol}>
            <label style={styles.flabel}>المدينة</label>
            <select value={city} onChange={(e) => changeCity(e.target.value)} style={styles.select} disabled={region === "الكل"}>
              <option value="الكل">{region === "الكل" ? "اختر منطقة أولًا" : "كل المدن"}</option>
              {cityOptions.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div style={styles.selectCol}>
            <label style={styles.flabel}>الحي</label>
            <select value={district} onChange={(e) => setDistrict(e.target.value)} style={styles.select} disabled={city === "الكل"}>
              <option value="الكل">{city === "الكل" ? "اختر مدينة أولًا" : "كل الأحياء"}</option>
              {districtOptions.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
        </div>

        <div style={styles.filterGroup}>
          <label style={styles.flabel}>النوع</label>
          <div style={styles.pills}>
            {types.map((t) => (
              <button key={t} onClick={() => setType(t)} style={{ ...styles.pill, ...(type === t ? styles.pillOn : {}) }}>{t}</button>
            ))}
          </div>
        </div>
        <div style={styles.filterGroup}>
          <label style={styles.flabel}>الفئة الاستثمارية (الشرقية)</label>
          <div style={styles.pills}>
            {tiers.map((t) => (
              <button key={t} onClick={() => setTier(t)} style={{ ...styles.pill, ...(tier === t ? styles.pillOn : {}) }}>
                {t !== "الكل" && TIER_STYLE[t] && <span style={{ ...styles.dot, background: TIER_STYLE[t].color }} />}{t}
              </button>
            ))}
          </div>
        </div>
        <div style={styles.filterGroup}>
          <label style={styles.flabel}>أقصى سعر: {maxPrice >= MAX_PRICE ? "بدون حد" : `${fmt(maxPrice)} ر.س`}</label>
          <input type="range" min={200000} max={MAX_PRICE} step={100000} value={maxPrice}
            onChange={(e) => setMaxPrice(+e.target.value)} style={styles.range} />
        </div>
      </div>

      <div style={styles.count}>{sorted.length} عقار مطابق</div>
      <div style={styles.grid}>
        {sorted.map((p) => <PropCard key={p.id} p={p} />)}
      </div>
      {sorted.length === 0 && (
        <div style={styles.noResults}>لا عقارات تطابق هذه الفلاتر. جرّب توسيع السعر أو تغيير المنطقة.</div>
      )}
    </div>
  );
}

function PropCard({ p }) {
  const yield_ = p.rentYearly ? (p.rentYearly / p.price) * 100 : 0;
  const d = DISTRICTS[p.district];
  const ts = d ? TIER_STYLE[d.tier] : null;
  return (
    <div className="prop-card" style={{ ...styles.card, ...(p.featured ? styles.cardFeatured : {}) }}>
      <div style={styles.cardImg}>
        <img src={typeImage(p.type, "thumb", p.id)} alt={p.type} loading="lazy" style={styles.cardPhoto} />
        <div style={styles.cardShade} />
        {ts && (
          <span style={styles.tierBadge}>
            <span style={{ ...styles.dot, background: ts.color }} /> {d.tier}
          </span>
        )}
        {p.featured && (
          <span style={styles.featBadge}><Star size={11} fill="#ffffff" color="#ffffff" /> مميّز</span>
        )}
        <div style={styles.cardImgPrice}>{fmt(p.price)} <span style={{ fontSize: 12, fontWeight: 500 }}>ر.س</span></div>
      </div>
      <div style={styles.cardBody}>
        <div style={styles.cardTop}>
          <span style={styles.cardType}>{p.type}{p.listing ? ` · ${p.listing}` : ""}</span>
          {yield_ > 0 && <span style={styles.yieldBadge}>عائد {yield_.toFixed(1)}%</span>}
        </div>
        <div style={styles.cardLoc}><MapPin size={14} color="#0f4c43" /> {p.district}، {p.city}</div>
        <div style={styles.cardRegion}>{p.region}</div>
        <div style={styles.cardMeta}>
          <span style={styles.metaItem}><Maximize2 size={13} /> {p.area} م²</span>
          {p.beds > 0 && <span style={styles.metaItem}><BedDouble size={13} /> {p.beds}</span>}
          <span style={styles.metaItem}><CalendarDays size={13} /> {p.age === 0 ? "جديد" : `${p.age} س`}</span>
          {d && <span style={{ ...styles.metaItem, color: ts.color, fontWeight: 700 }}>↑{d.growth}%</span>}
        </div>
      </div>
    </div>
  );
}

const MAX_PRICE = 5000000;

// ============================================================
// 0) الصفحة الرئيسية
// ============================================================
function HomeTab({ properties = [], onSearch, go }) {
  const [region, setRegion] = useState("الكل");
  const [type, setType] = useState("الكل");
  const featured = [...properties].sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0)).slice(0, 6);
  const cities = new Set(properties.map((p) => p.city)).size;

  const tools = [
    { id: "advisor", icon: MessageSquare, title: "المستشار الذكي", text: "اكتب ميزانيتك وهدفك بالعربي، ويرشّح لك أنسب العقارات المتاحة." },
    { id: "valuation", icon: TrendingUp, title: "تقييم السعر", text: "اعرف هل السعر المعروض عادل مقارنة بمتوسط الحي والمدينة." },
    { id: "calc", icon: Calculator, title: "حاسبة العائد", text: "احسب العائد الإيجاري الصافي ومدة استرداد رأس المال." },
    { id: "vision", icon: ScanLine, title: "تحليل الصور", text: "ارفع صورة العقار ليحلل الذكاء الاصطناعي التشطيبات والملاحظات." },
  ];

  return (
    <div style={{ animation: "fadeUp .4s ease" }}>
      {/* Hero */}
      <section style={styles.hero}>
        <img src={HERO_IMG} alt="" style={styles.heroImg} />
        <div style={styles.heroShade} />
        <div style={styles.heroContent}>
          <span style={styles.heroEyebrow}><Sparkles size={14} /> منصة عقارية بالذكاء الاصطناعي</span>
          <h1 style={styles.heroTitle}>اعثر على عقارك القادم<br />بقرار أذكى</h1>
          <p style={styles.heroSub}>ابحث في عقارات المملكة، قيّم السعر الحقيقي، واحسب العائد قبل أن تشتري.</p>

          <div style={styles.heroSearch}>
            <div style={styles.heroField}>
              <label style={styles.heroLabel}>المنطقة</label>
              <select value={region} onChange={(e) => setRegion(e.target.value)} style={styles.heroSelect}>
                <option value="الكل">كل المناطق</option>
                {REGION_LIST.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
            <div style={styles.heroDivider} className="hide-sm" />
            <div style={styles.heroField}>
              <label style={styles.heroLabel}>نوع العقار</label>
              <select value={type} onChange={(e) => setType(e.target.value)} style={styles.heroSelect}>
                <option value="الكل">كل الأنواع</option>
                {TYPE_GALLERY.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <button style={styles.heroBtn} onClick={() => onSearch({ region, type })}>
              <Search size={18} /> ابحث
            </button>
          </div>
        </div>
      </section>

      {/* Stats */}
      <div style={styles.statsBar}>
        <div style={styles.statsItem}><b style={styles.statsNum}>{fmt(properties.length)}</b><span>عقار منشور</span></div>
        <div style={styles.statsItem}><b style={styles.statsNum}>{fmt(cities || 0)}</b><span>مدينة</span></div>
        <div style={styles.statsItem}><b style={styles.statsNum}>١٣</b><span>منطقة مغطاة</span></div>
        <div style={styles.statsItem}><b style={styles.statsNum}>٠٫٧٥٪</b><span>عمولة بعد البيع فقط</span></div>
      </div>

      <div style={styles.section}>
        {/* Featured */}
        <div style={styles.sectionHead}>
          <div>
            <h2 style={styles.sectionTitle}>عقارات مختارة</h2>
            <p style={styles.sectionSub}>أحدث الإعلانات المعتمدة على المنصة</p>
          </div>
          <button style={styles.linkBtn} onClick={() => onSearch({})}>عرض الكل <ArrowLeft size={16} /></button>
        </div>
        <div style={styles.grid}>
          {featured.map((p) => <PropCard key={p.id} p={p} />)}
        </div>
        {featured.length === 0 && <div style={styles.noResults}>لا توجد عقارات منشورة حاليًا.</div>}

        {/* Browse by type */}
        <div style={{ ...styles.sectionHead, marginTop: 48 }}>
          <div>
            <h2 style={styles.sectionTitle}>تصفّح حسب النوع</h2>
            <p style={styles.sectionSub}>من الشقق والفلل إلى الأراضي والمستودعات</p>
          </div>
        </div>
        <div style={styles.typeGrid} className="type-grid">
          {TYPE_GALLERY.map((t) => (
            <button key={t} className="type-tile" style={styles.typeTile} onClick={() => onSearch({ type: t })}>
              <img src={typeImage(t)} alt={t} loading="lazy" style={styles.typeImg} />
              <div style={styles.typeShade} />
              <span style={styles.typeLabel}>{t}</span>
            </button>
          ))}
        </div>

        {/* Tools */}
        <div style={{ ...styles.sectionHead, marginTop: 48 }}>
          <div>
            <h2 style={styles.sectionTitle}>أدوات ذكية لقرار أوضح</h2>
            <p style={styles.sectionSub}>مدعومة بنموذج Claude من Anthropic</p>
          </div>
        </div>
        <div style={styles.toolGrid}>
          {tools.map((t) => {
            const Icon = t.icon;
            return (
              <button key={t.id} className="tool-card" style={styles.toolCard} onClick={() => go(t.id)}>
                <span style={styles.toolIcon}><Icon size={22} /></span>
                <span style={styles.toolTitle}>{t.title}</span>
                <span style={styles.toolText}>{t.text}</span>
                <span style={styles.toolLink}>جرّبها <ArrowLeft size={14} /></span>
              </button>
            );
          })}
        </div>

        {/* CTA */}
        <div style={styles.cta}>
          <img src={typeImage("فيلا", "full")} alt="" style={styles.ctaImg} />
          <div style={styles.ctaShade} />
          <div style={styles.ctaContent}>
            <h2 style={styles.ctaTitle}>عندك عقار للبيع أو الإيجار؟</h2>
            <p style={styles.ctaText}>أضف إعلانك مجانًا خلال دقائق، ودع الذكاء الاصطناعي يكتب وصفه. لا عمولة إلا بعد إتمام البيع.</p>
            <button style={styles.ctaBtn} onClick={() => go("add")}><PlusCircle size={18} /> أضف عقارك الآن</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// 3) تقييم السعر
// ============================================================
function Valuation() {
  const [region, setRegion] = useState("المنطقة الشرقية");
  const [city, setCity] = useState("الخبر");
  const [district, setDistrict] = useState("العقربية");
  const [area, setArea] = useState(165);
  const [price, setPrice] = useState(890000);
  const [age, setAge] = useState(4);
  const [result, setResult] = useState(null);

  const cityOptions = region ? citiesOf(region) : [];
  const districtOptions = (region && city) ? districtsOf(region, city) : [];

  function changeRegion(v) { setRegion(v); const cs = citiesOf(v); setCity(cs[0] || ""); const ds = districtsOf(v, cs[0]); setDistrict(ds[0] || ""); setResult(null); }
  function changeCity(v) { setCity(v); const ds = districtsOf(region, v); setDistrict(ds[0] || ""); setResult(null); }

  function evaluate() {
    const info = DISTRICTS[district] || {};
    const base = estimateSqm(district, city);
    const ageFactor = Math.max(0.8, 1 - age * 0.012);
    const fairSqm = base * ageFactor;
    const fair = fairSqm * area;
    const diffPct = ((price - fair) / fair) * 100;
    // المؤشر الاستثماري — يستخدم بيانات الحي المصنّف إن وُجدت، وإلا قيمًا محايدة
    const demand = info.demand || 70;
    const growthScore = Math.min(100, (info.growth || 5) * 11);
    const priceScore = diffPct <= 0 ? 95 : Math.max(40, 95 - diffPct * 2.5);
    const ageScore = Math.max(50, 100 - age * 4);
    const invScore = Math.round(
      demand * 0.3 + priceScore * 0.35 + growthScore * 0.2 + ageScore * 0.15
    );
    setResult({ fair, diffPct, invScore, tier: info.tier, growth: info.growth, classified: !!DISTRICTS[district] });
  }

  return (
    <div style={styles.pad}>
      <PageBanner img={PLAN_IMG} title="تقييم السعر الحقيقي" sub="قارن السعر المعروض بمتوسط الحي والمدينة، واحصل على مؤشر استثماري من 100." />
      <div style={styles.formCard}>
        

        <div style={styles.selectRow}>
          <div style={styles.selectCol}>
            <label style={styles.flabel}>المنطقة</label>
            <select value={region} onChange={(e) => changeRegion(e.target.value)} style={styles.select}>
              {REGION_LIST.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
          <div style={styles.selectCol}>
            <label style={styles.flabel}>المدينة</label>
            <select value={city} onChange={(e) => changeCity(e.target.value)} style={styles.select}>
              {cityOptions.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>
        <Field label="الحي">
          <select value={district} onChange={(e) => { setDistrict(e.target.value); setResult(null); }} style={styles.select}>
            {districtOptions.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
        </Field>
        <Field label="المساحة (م²)"><input type="number" value={area} onChange={(e) => setArea(+e.target.value)} style={styles.numInput} /></Field>
        <Field label="السعر المعروض (ر.س)"><input type="number" value={price} onChange={(e) => setPrice(+e.target.value)} style={styles.numInput} /></Field>
        <Field label="عمر العقار (سنوات)"><input type="number" value={age} onChange={(e) => setAge(+e.target.value)} style={styles.numInput} /></Field>
        <button style={styles.primaryBtn} onClick={evaluate}>احسب القيمة الحقيقية</button>
      </div>

      {result && (
        <div style={styles.resultCard}>
          <div style={styles.resRow}>
            <span style={styles.resLabel}>القيمة السوقية المقدّرة</span>
            <span style={styles.resBig}>{fmt(result.fair)} ر.س</span>
          </div>
          <div style={styles.resRow}>
            <span style={styles.resLabel}>السعر المعروض</span>
            <span style={styles.resMid}>{fmt(price)} ر.س</span>
          </div>
          <div style={{ ...styles.verdict, background: result.diffPct > 5 ? "rgba(220,38,38,.12)" : result.diffPct < -5 ? "rgba(22,163,74,.12)" : "rgba(212,164,55,.12)" }}>
            {result.diffPct > 5 ? <ArrowUpRight size={18} color="#dc2626" /> : <ArrowDownRight size={18} color="#16a34a" />}
            <span style={{ color: result.diffPct > 5 ? "#dc2626" : result.diffPct < -5 ? "#16a34a" : "#a8792c", fontWeight: 700 }}>
              {result.diffPct > 5 ? `أعلى من السوق بـ ${result.diffPct.toFixed(0)}%` :
                result.diffPct < -5 ? `أقل من السوق بـ ${Math.abs(result.diffPct).toFixed(0)}% — فرصة` :
                  "قريب من القيمة العادلة"}
            </span>
          </div>
          <div style={styles.scoreWrap}>
            <div style={styles.scoreLabel}>المؤشر الاستثماري</div>
            <div style={styles.scoreBarBg}>
              <div style={{ ...styles.scoreBarFill, width: `${result.invScore}%` }} />
            </div>
            <div style={styles.scoreNum}>{result.invScore}<span style={{ fontSize: 14, color: "#6b6658" }}>/100</span></div>
          </div>
          {result.classified && result.tier && TIER_STYLE[result.tier] && (
            <div style={styles.tierRow}>
              <span style={{ ...styles.tierTag, color: TIER_STYLE[result.tier].color, borderColor: TIER_STYLE[result.tier].color + "55" }}>
                <span style={{ ...styles.dot, background: TIER_STYLE[result.tier].color }} /> حي {result.tier}
              </span>
              <span style={{ fontSize: 12.5, color: "#6b6658" }}>نمو متوقع ~{result.growth}% سنويًا · {TIER_STYLE[result.tier].note}</span>
            </div>
          )}
          {!result.classified && (
            <div style={styles.estNote}>التقدير مبني على متوسط أسعار {city}. الأحياء المصنّفة (الشرقية) تعطي دقة أعلى.</div>
          )}
        </div>
      )}
    </div>
  );
}

// ============================================================
// 4) حاسبة العائد
// ============================================================
function RentCalculator() {
  const [price, setPrice] = useState(720000);
  const [rentMonthly, setRentMonthly] = useState(4300);
  const [expenses, setExpenses] = useState(8);

  const grossYearly = rentMonthly * 12;
  const netYearly = grossYearly * (1 - expenses / 100);
  const grossYield = (grossYearly / price) * 100;
  const netYield = (netYearly / price) * 100;
  const payback = price / netYearly;

  return (
    <div style={styles.pad}>
      <PageBanner img={KEY_IMG} title="حاسبة العائد الإيجاري" sub="احسب الدخل الصافي ونسبة العائد ومدة استرداد رأس المال في ثوانٍ." />
      <div style={styles.formCard}>
        
        <Field label="سعر العقار (ر.س)"><input type="number" value={price} onChange={(e) => setPrice(+e.target.value)} style={styles.numInput} /></Field>
        <Field label="الإيجار الشهري المتوقع (ر.س)"><input type="number" value={rentMonthly} onChange={(e) => setRentMonthly(+e.target.value)} style={styles.numInput} /></Field>
        <Field label={`مصاريف وصيانة سنوية: ${expenses}%`}>
          <input type="range" min={0} max={25} value={expenses} onChange={(e) => setExpenses(+e.target.value)} style={styles.range} />
        </Field>
      </div>

      <div style={styles.statGrid}>
        <Stat label="الإيجار السنوي" value={`${fmt(grossYearly)} ر.س`} />
        <Stat label="صافي الدخل السنوي" value={`${fmt(netYearly)} ر.س`} />
        <Stat label="العائد الإجمالي" value={`${grossYield.toFixed(1)}%`} accent />
        <Stat label="العائد الصافي" value={`${netYield.toFixed(1)}%`} accent />
        <Stat label="استرداد رأس المال" value={`${payback.toFixed(1)} سنة`} />
      </div>
    </div>
  );
}

// ============================================================
// 5) تحليل الصور (Claude Vision)
// ============================================================
function VisionTab() {
  const [img, setImg] = useState(null); // {data, media_type, url}
  const [analysis, setAnalysis] = useState("");
  const [loading, setLoading] = useState(false);
  const fileRef = useRef(null);

  function onFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const url = reader.result;
      setImg({ data: url.split(",")[1], media_type: file.type, url });
      setAnalysis("");
    };
    reader.readAsDataURL(file);
  }

  async function analyze() {
    if (!img || loading) return;
    setLoading(true);
    setAnalysis("");
    try {
      const res = await fetch("/api/claude", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-6",
          max_tokens: 900,
          messages: [{
            role: "user",
            content: [
              { type: "image", source: { type: "base64", media_type: img.media_type, data: img.data } },
              { type: "text", text: "حلّل صورة هذا العقار بالعربية بإيجاز. اذكر تحت عناوين قصيرة: التشطيبات، جودة البناء الظاهرة، المميزات، الملاحظات/العيوب الظاهرة. كن واقعيًا ولا تخمّن ما لا تراه." },
            ],
          }],
        }),
      });
      const data = await res.json();
      setAnalysis(data.content.filter((b) => b.type === "text").map((b) => b.text).join("\n"));
    } catch {
      setAnalysis("تعذّر تحليل الصورة الآن. حاول مرة أخرى.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={styles.pad}>
      <PageBanner img={PLAN_IMG} title="تحليل صورة العقار" sub="ارفع صورة وسيحلل الذكاء الاصطناعي التشطيبات وجودة البناء والملاحظات الظاهرة." />
      <div style={styles.formCard}>
        
        {!img ? (
          <button style={styles.uploadBox} onClick={() => fileRef.current?.click()}>
            <Upload size={28} color="#a8792c" />
            <span>ارفع صورة العقار</span>
            <small style={{ color: "#8a8475" }}>الواجهة، المجلس، المطبخ… أي صورة</small>
          </button>
        ) : (
          <div style={styles.imgPreviewWrap}>
            <img src={img.url} alt="preview" style={styles.imgPreview} />
            <button style={styles.removeImg} onClick={() => { setImg(null); setAnalysis(""); }}><X size={16} /></button>
          </div>
        )}
        <input ref={fileRef} type="file" accept="image/*" onChange={onFile} style={{ display: "none" }} />
        {img && (
          <button style={styles.primaryBtn} onClick={analyze} disabled={loading}>
            {loading ? <><Loader2 size={16} className="spin" /> يحلل الصورة…</> : <><ScanLine size={16} /> حلّل العقار</>}
          </button>
        )}
      </div>

      {analysis && (
        <div style={styles.resultCard}>
          <div style={{ ...styles.cardTop, marginBottom: 10 }}>
            <span style={{ display: "flex", alignItems: "center", gap: 6, color: "#a8792c", fontWeight: 700 }}>
              <BarChart3 size={16} /> نتيجة التحليل
            </span>
          </div>
          <div style={styles.analysisText}>{analysis}</div>
        </div>
      )}
    </div>
  );
}

// ============================================================
// 6) أضف عقارك — نموذج العميل (يدخل معلّقًا بانتظار الأدمن)
// ============================================================
const PROP_TYPES = ["شقة", "فيلا", "أرض", "دور", "عمارة", "استراحة", "محل تجاري", "مكتب", "مستودع"];
const LISTING_KINDS = ["بيع", "إيجار"];
const FEATURES = ["مصعد", "مسبح", "حديقة", "مدخلين", "غرفة خادمة", "غرفة سائق", "مجلس", "دور أرضي", "تكييف مركزي", "مطبخ راكب", "موقف خاص", "قريب من مسجد", "قريب من مدرسة", "واجهة بحرية", "نظام ذكي"];
const TYPE_EMOJI = { "شقة": "🏢", "فيلا": "🏡", "أرض": "🏞️", "دور": "🏠", "عمارة": "🏬", "استراحة": "🏕️", "محل تجاري": "🏪", "مكتب": "🏢", "مستودع": "🏭" };
const PAY_METHODS = [
  { id: "تحويل بنكي", label: "تحويل بنكي", icon: "🏦" },
  { id: "مدى", label: "مدى", icon: "💳" },
  { id: "Apple Pay", label: "Apple Pay", icon: "" },
  { id: "STC Pay", label: "STC Pay", icon: "📱" },
  { id: "فيزا/ماستر", label: "فيزا / ماستركارد", icon: "💳" },
];

// الحسابات البنكية لاستلام العمولة تُقرأ من جدول bank_accounts في Supabase

function AddProperty({ onAdd, onDone, bankAccounts = [] }) {
  const [region, setRegion] = useState("");
  const [city, setCity] = useState("");
  const [district, setDistrict] = useState("");
  const [districtCustom, setDistrictCustom] = useState("");
  const [type, setType] = useState("شقة");
  const [listing, setListing] = useState("بيع");
  const [price, setPrice] = useState("");
  const [area, setArea] = useState("");
  const [age, setAge] = useState("");
  const [beds, setBeds] = useState("");
  const [baths, setBaths] = useState("");
  const [rentYearly, setRentYearly] = useState("");
  const [features, setFeatures] = useState([]);
  const [phone, setPhone] = useState("");
  const [desc, setDesc] = useState("");
  const [genLoading, setGenLoading] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [payMethod, setPayMethod] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");

  const cityOptions = region ? citiesOf(region) : [];
  const districtOptions = (region && city) ? districtsOf(region, city) : [];
  const finalDistrict = district === "__other__" ? districtCustom.trim() : district;

  // عمولة عقار AI: 0.75% تُستحق بعد إتمام البيع
  const COMMISSION_RATE = 0.0075;
  const commission = price ? Math.round(+price * COMMISSION_RATE) : 0;

  function toggleFeature(f) {
    setFeatures((prev) => prev.includes(f) ? prev.filter((x) => x !== f) : [...prev, f]);
  }

  const valid = region && city && finalDistrict && type && price && area && phone.trim().length >= 9 && agreed;

  // توليد الوصف تلقائيًا بالذكاء الاصطناعي
  async function generateDesc() {
    if (!type || !finalDistrict || genLoading) return;
    setGenLoading(true);
    try {
      const spec = `النوع: ${type}، الغرض: ${listing}، المنطقة: ${region}، المدينة: ${city}، الحي: ${finalDistrict}، السعر: ${price} ر.س، المساحة: ${area} م²${age ? `، العمر: ${age} سنة` : ""}${beds ? `، غرف النوم: ${beds}` : ""}${baths ? `، دورات المياه: ${baths}` : ""}${features.length ? `، المميزات: ${features.join("، ")}` : ""}`;
      const sys = `أنت كاتب إعلانات عقارية محترف. اكتب وصفًا تسويقيًا جذابًا بالعربية لعقار، في 3-4 جمل قصيرة، واقعيًا دون مبالغة، يبرز أهم المميزات والموقع. لا تخترع معلومات غير معطاة.`;
      const text = await callClaude([{ role: "user", content: spec }], sys, 400);
      setDesc(text.trim());
    } catch {
      setDesc("تعذّر توليد الوصف الآن. اكتبه يدويًا أو حاول لاحقًا.");
    } finally {
      setGenLoading(false);
    }
  }

  async function submit() {
    if (!valid || sending) return;
    setSending(true); setSendError("");
    try {
    await onAdd({
      region, city, district: finalDistrict, type, listing,
      price: +price, area: +area,
      age: age ? +age : 0, beds: beds ? +beds : 0, baths: baths ? +baths : 0,
      rentYearly: rentYearly ? +rentYearly : 0,
      features, phone: phone.trim(), desc: desc.trim(),
      commission, payMethod: payMethod || "غير محدّد", agreed: true,
      img: TYPE_EMOJI[type] || "🏢",
    });
    setSubmitted(true);
    } catch {
      setSendError("تعذّر إرسال الإعلان الآن. تحقق من الاتصال وحاول مجددًا.");
    } finally {
      setSending(false);
    }
  }

  if (submitted) {
    return (
      <div style={styles.pad}>
        <div style={styles.successCard}>
          <div style={styles.successIcon}><Check size={30} color="#ffffff" /></div>
          <h3 style={styles.successTitle}>تم استلام إعلانك</h3>
          <p style={styles.successText}>
            عقارك الآن قيد المراجعة من فريق الإدارة. سيظهر في نتائج البحث بمجرد الموافقة عليه.
          </p>
          <button style={styles.primaryBtn} onClick={onDone}>تصفّح العقارات</button>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.pad}>
      <PageBanner img={KEY_IMG} title="أضف عقارك" sub="انشر إعلانك مجانًا. يُراجع كل إعلان قبل نشره، ولا عمولة إلا بعد إتمام البيع." />
      <div style={styles.formCard}>
        
        <p style={styles.formHint}>يُراجَع كل إعلان قبل نشره. الحقول المعلّمة بـ * مطلوبة.</p>

        {/* الموقع */}
        <div style={styles.sectionLabel}>الموقع</div>
        <div style={styles.selectRow}>
          <div style={styles.selectCol}>
            <label style={styles.flabel}>المنطقة *</label>
            <select value={region} onChange={(e) => { setRegion(e.target.value); setCity(""); setDistrict(""); }} style={styles.select}>
              <option value="">اختر</option>
              {REGION_LIST.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
          <div style={styles.selectCol}>
            <label style={styles.flabel}>المدينة *</label>
            <select value={city} onChange={(e) => { setCity(e.target.value); setDistrict(""); }} style={styles.select} disabled={!region}>
              <option value="">اختر</option>
              {cityOptions.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>
        <Field label="الحي *">
          <select value={district} onChange={(e) => setDistrict(e.target.value)} style={styles.select} disabled={!city}>
            <option value="">اختر</option>
            {districtOptions.map((d) => <option key={d} value={d}>{d}</option>)}
            <option value="__other__">+ حي آخر غير مدرج</option>
          </select>
        </Field>
        {district === "__other__" && (
          <Field label="اسم الحي الجديد *">
            <input value={districtCustom} onChange={(e) => setDistrictCustom(e.target.value)} style={styles.numInput} placeholder="اكتب اسم الحي" />
          </Field>
        )}

        {/* الأساسيات */}
        <div style={styles.sectionLabel}>تفاصيل العقار</div>
        <Field label="نوع العقار *">
          <div style={styles.pills}>
            {PROP_TYPES.map((t) => (
              <button key={t} onClick={() => setType(t)} style={{ ...styles.pill, ...(type === t ? styles.pillOn : {}) }}>{t}</button>
            ))}
          </div>
        </Field>
        <Field label="الغرض *">
          <div style={styles.pills}>
            {LISTING_KINDS.map((k) => (
              <button key={k} onClick={() => setListing(k)} style={{ ...styles.pill, ...(listing === k ? styles.pillOn : {}) }}>{k}</button>
            ))}
          </div>
        </Field>
        <div style={styles.selectRow}>
          <div style={styles.selectCol}><Field label="السعر (ر.س) *"><input type="number" value={price} onChange={(e) => setPrice(e.target.value)} style={styles.numInput} placeholder="مثال: 750000" /></Field></div>
          <div style={styles.selectCol}><Field label="المساحة (م²) *"><input type="number" value={area} onChange={(e) => setArea(e.target.value)} style={styles.numInput} placeholder="مثال: 165" /></Field></div>
        </div>
        <div style={styles.selectRow}>
          <div style={styles.selectCol}><Field label="عمر العقار (سنوات)"><input type="number" value={age} onChange={(e) => setAge(e.target.value)} style={styles.numInput} placeholder="0 = جديد" /></Field></div>
          <div style={styles.selectCol}><Field label="الإيجار السنوي المتوقع (ر.س)"><input type="number" value={rentYearly} onChange={(e) => setRentYearly(e.target.value)} style={styles.numInput} placeholder="اختياري" /></Field></div>
        </div>
        {type !== "أرض" && (
          <div style={styles.selectRow}>
            <div style={styles.selectCol}><Field label="غرف النوم"><input type="number" value={beds} onChange={(e) => setBeds(e.target.value)} style={styles.numInput} /></Field></div>
            <div style={styles.selectCol}><Field label="دورات المياه"><input type="number" value={baths} onChange={(e) => setBaths(e.target.value)} style={styles.numInput} /></Field></div>
          </div>
        )}

        {/* المميزات */}
        <div style={styles.sectionLabel}>المميزات</div>
        <div style={styles.pills}>
          {FEATURES.map((f) => (
            <button key={f} onClick={() => toggleFeature(f)} style={{ ...styles.pill, ...(features.includes(f) ? styles.pillOn : {}) }}>
              {features.includes(f) ? "✓ " : ""}{f}
            </button>
          ))}
        </div>

        {/* الوصف */}
        <div style={{ ...styles.sectionLabel, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span>وصف الإعلان</span>
          <button style={styles.genBtn} onClick={generateDesc} disabled={genLoading}>
            {genLoading ? <><Loader2 size={13} className="spin" /> يكتب…</> : <><Sparkles size={13} /> اكتبه بالذكاء الاصطناعي</>}
          </button>
        </div>
        <textarea value={desc} onChange={(e) => setDesc(e.target.value)} style={styles.textarea} rows={4} placeholder="صف العقار، أو دع الذكاء الاصطناعي يكتبه لك…" />

        {/* التواصل */}
        <div style={styles.sectionLabel}>التواصل</div>
        <Field label="رقم الجوال *">
          <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} style={styles.numInput} placeholder="05xxxxxxxx" dir="ltr" />
        </Field>

        {/* إقرار عمولة عقار AI */}
        <div style={styles.pledgeBox}>
          <div style={styles.pledgeHead}>
            <ShieldCheck size={17} color="#a8792c" />
            <span>إقرار وتعهّد عمولة عقار AI</span>
          </div>
          <div style={styles.pledgeBody}>
            أقرّ بأنني المالك أو المفوّض بعرض هذا العقار، وأن جميع البيانات صحيحة.
            وأتعهّد بسداد عمولة منصة عقار AI البالغة <strong style={{ color: "#a8792c" }}>0.75%</strong> من قيمة البيع،
            وتُستحق <strong>بعد إتمام عملية البيع فعليًا</strong> — لا قبل ذلك، ولا عند نشر الإعلان.
          </div>
          {price ? (
            <div style={styles.pledgeCalc}>
              <span style={styles.pledgeCalcLabel}>العمولة المتوقعة عند البيع بهذا السعر</span>
              <span style={styles.pledgeCalcVal}>{fmt(commission)} ر.س</span>
            </div>
          ) : (
            <div style={styles.pledgeCalcMuted}>أدخل سعر العقار لعرض قيمة العمولة المتوقعة</div>
          )}
          <label style={styles.agreeRow}>
            <button type="button" onClick={() => setAgreed(!agreed)}
              style={{ ...styles.checkbox, ...(agreed ? styles.checkboxOn : {}) }}>
              {agreed && <Check size={14} color="#ffffff" strokeWidth={3} />}
            </button>
            <span>قرأت الإقرار وأوافق على التعهّد بسداد العمولة بعد إتمام البيع.</span>
          </label>
        </div>

        {/* وسائل الدفع */}
        <div style={styles.sectionLabel}>وسيلة سداد العمولة (بعد البيع)</div>
        <div style={styles.payGrid}>
          {PAY_METHODS.map((m) => (
            <button key={m.id} onClick={() => setPayMethod(m.id)} type="button"
              style={{ ...styles.payOption, ...(payMethod === m.id ? styles.payOptionOn : {}) }}>
              <span style={styles.payIcon}>{m.icon}</span>
              <span>{m.label}</span>
            </button>
          ))}
        </div>

        {payMethod === "تحويل بنكي" && (
          <div style={styles.banksWrap}>
            <div style={styles.banksTitle}>حسابات استلام العمولة — مؤسسة جادي الخليج العالمية القابضة</div>
            {bankAccounts.map((b) => <BankCard key={b.iban} acc={b} />)}
            <div style={styles.banksNote}>تُحوّل العمولة على أحد الحسابات أعلاه بعد إتمام البيع، مع إرسال صورة الإيصال للإدارة.</div>
          </div>
        )}

        <button style={{ ...styles.primaryBtn, opacity: valid ? 1 : 0.5, cursor: valid ? "pointer" : "not-allowed" }} onClick={submit} disabled={!valid || sending}>
          {sending ? <Loader2 size={17} className="spin" /> : <PlusCircle size={17} />} أرسل الإعلان للمراجعة
        </button>
        {sendError && <div style={styles.validHint}>{sendError}</div>}
        {!agreed && (price || area) && (
          <div style={styles.validHint}>يلزم الموافقة على إقرار العمولة قبل الإرسال.</div>
        )}
      </div>
    </div>
  );
}

// بطاقة حساب بنكي مع زر نسخ الآيبان
function BankCard({ acc }) {
  const [copied, setCopied] = useState(false);
  function copyIban() {
    const done = () => { setCopied(true); setTimeout(() => setCopied(false), 1800); };
    try {
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(acc.iban).then(done).catch(fallback);
      } else { fallback(); }
    } catch { fallback(); }
    function fallback() {
      const ta = document.createElement("textarea");
      ta.value = acc.iban; document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); } catch {}
      document.body.removeChild(ta); done();
    }
  }
  return (
    <div style={styles.bankCard}>
      <div style={styles.bankName}>{acc.bank}</div>
      <div style={styles.bankHolder}>{acc.holder}</div>
      <div style={styles.bankIbanRow}>
        <span style={styles.bankIban} dir="ltr">{acc.iban}</span>
        <button type="button" onClick={copyIban} style={{ ...styles.copyBtn, ...(copied ? styles.copyBtnOn : {}) }}>
          {copied ? <><Check size={13} /> نُسخ</> : "نسخ"}
        </button>
      </div>
    </div>
  );
}

// ============================================================
// 7) بوابة دخول الأدمن
// ============================================================
function AdminLogin() {
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // تسجيل دخول حقيقي عبر Supabase Auth — الصلاحية تُمنح فقط لمن في جدول admins
  async function tryLogin() {
    if (busy) return;
    setBusy(true); setError("");
    const { data, error: authErr } = await supabase.auth.signInWithPassword({ email: email.trim(), password: pass });
    if (authErr) { setError("البريد أو كلمة المرور غير صحيحة"); setBusy(false); return; }
    const { data: adm } = await supabase.from("admins").select("user_id").eq("user_id", data.user.id).maybeSingle();
    if (!adm) { await supabase.auth.signOut(); setError("هذا الحساب ليس له صلاحية الإدارة"); }
    setBusy(false);
  }

  return (
    <div style={styles.pad}>
      <div style={styles.loginCard}>
        <div style={styles.loginIcon}><ShieldCheck size={30} color="#a8792c" /></div>
        <h3 style={styles.loginTitle}>دخول لوحة الإدارة</h3>
        <p style={styles.loginSub}>هذه المنطقة مخصّصة لإدارة عقار AI فقط.</p>
        <input
          type="email"
          value={email}
          onChange={(e) => { setEmail(e.target.value); setError(""); }}
          placeholder="البريد الإلكتروني"
          style={{ ...styles.numInput, textAlign: "center", marginBottom: 8 }}
          dir="ltr"
          autoComplete="username"
        />
        <input
          type="password"
          value={pass}
          onChange={(e) => { setPass(e.target.value); setError(""); }}
          onKeyDown={(e) => e.key === "Enter" && tryLogin()}
          placeholder="كلمة المرور"
          style={{ ...styles.numInput, textAlign: "center", marginBottom: 6 }}
          dir="ltr"
        />
        {error && <div style={styles.loginError}>{error}</div>}
        <button style={{ ...styles.primaryBtn, marginTop: 10 }} onClick={tryLogin} disabled={busy}>{busy ? "جارٍ الدخول…" : "دخول"}</button>
      </div>
    </div>
  );
}

// ============================================================
// 8) لوحة الإدارة — مراجعة وإدارة الإعلانات
// ============================================================
function AdminPanel({ properties, setStatus, toggleFeatured, removeProperty, onLogout }) {
  const [filter, setFilter] = useState("معلّق");
  const statuses = ["معلّق", "منشور", "مرفوض"];
  const counts = {
    "معلّق": properties.filter((p) => p.status === "معلّق").length,
    "منشور": properties.filter((p) => p.status === "منشور").length,
    "مرفوض": properties.filter((p) => p.status === "مرفوض").length,
  };
  const list = properties.filter((p) => p.status === filter);

  return (
    <div style={styles.pad}>
      <div style={styles.adminHead}>
        <ShieldCheck size={20} color="#a8792c" />
        <h3 style={{ ...styles.formTitle, margin: 0, flex: 1 }}>إدارة الإعلانات</h3>
        <button style={styles.logoutBtn} onClick={onLogout}>خروج</button>
      </div>

      <div style={styles.adminStats}>
        {statuses.map((s) => (
          <button key={s} onClick={() => setFilter(s)}
            style={{ ...styles.adminStat, ...(filter === s ? styles.adminStatOn : {}) }}>
            <div style={styles.adminStatNum}>{counts[s]}</div>
            <div style={styles.adminStatLabel}>
              {s === "معلّق" && <Clock size={12} />}
              {s === "منشور" && <Check size={12} />}
              {s === "مرفوض" && <X size={12} />} {s}
            </div>
          </button>
        ))}
      </div>

      {list.length === 0 && <div style={styles.noResults}>لا إعلانات في هذه الحالة.</div>}

      <div style={styles.adminList}>
        {list.map((p) => (
          <div key={p.id} style={styles.adminRow}>
            <img src={typeImage(p.type, "thumb", p.id)} alt={p.type} style={styles.adminRowImg} />
            <div style={styles.adminRowBody}>
              <div style={styles.adminRowTop}>
                <span style={styles.adminRowTitle}>{p.type} · {p.listing || "بيع"} · {p.district}</span>
                {p.featured && <Star size={13} fill="#a8792c" color="#a8792c" />}
              </div>
              <div style={styles.adminRowMeta}>{p.region} — {p.city} · {fmt(p.price)} ر.س · {p.area}م²{p.phone ? ` · ${p.phone}` : ""}</div>
              {p.commission > 0 && (
                <div style={styles.adminRowCommission}>
                  عمولة متوقعة (0.75%): {fmt(p.commission)} ر.س{p.payMethod && p.payMethod !== "غير محدّد" ? ` · عبر ${p.payMethod}` : ""}
                  {p.agreed && <span style={styles.adminAgreedTag}>✓ موافق على الإقرار</span>}
                </div>
              )}
              {p.desc && <div style={styles.adminRowDesc}>{p.desc}</div>}
              {p.features?.length > 0 && <div style={styles.adminRowFeat}>{p.features.join(" · ")}</div>}
            </div>
            <div style={styles.adminActions}>
              {p.status !== "منشور" && (
                <button style={{ ...styles.actBtn, ...styles.actApprove }} onClick={() => setStatus(p.id, "منشور")} title="نشر">
                  <Check size={16} />
                </button>
              )}
              {p.status !== "مرفوض" && (
                <button style={{ ...styles.actBtn, ...styles.actReject }} onClick={() => setStatus(p.id, "مرفوض")} title="رفض">
                  <X size={16} />
                </button>
              )}
              <button style={{ ...styles.actBtn, ...(p.featured ? styles.actStarOn : styles.actStar) }} onClick={() => toggleFeatured(p.id)} title="تمييز">
                <Star size={16} fill={p.featured ? "#ffffff" : "none"} />
              </button>
              <button style={{ ...styles.actBtn, ...styles.actDelete }} onClick={() => removeProperty(p.id)} title="حذف">
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}


// --- مكوّنات صغيرة ---
function PageBanner({ img, title, sub }) {
  return (
    <div style={styles.banner}>
      <img src={img} alt="" style={styles.bannerImg} />
      <div style={styles.bannerShade} />
      <div style={styles.bannerText}>
        <h2 style={styles.bannerTitle}>{title}</h2>
        {sub && <p style={styles.bannerSub}>{sub}</p>}
      </div>
    </div>
  );
}
function Field({ label, children }) {
  return (
    <div style={styles.field}>
      <label style={styles.flabel}>{label}</label>
      {children}
    </div>
  );
}
function Stat({ label, value, accent }) {
  return (
    <div style={{ ...styles.stat, ...(accent ? styles.statAccent : {}) }}>
      <div style={styles.statLabel}>{label}</div>
      <div style={{ ...styles.statValue, ...(accent ? { color: "#a8792c" } : {}) }}>{value}</div>
    </div>
  );
}

// ============================================================
// التصميم
// ============================================================
// ألوان الهوية: رمل فاتح + أخضر زمردي عميق + ذهبي
const C = {
  bg: "#f6f2ea", surface: "#ffffff", surface2: "#fbf8f2", border: "#e8e0d1", borderStrong: "#d9cdb6",
  ink: "#13201d", text: "#2b3532", muted: "#6b6658", subtle: "#8a8475",
  primary: "#0f4c43", primaryDark: "#0b3a33", primarySoft: "#e6f0ec",
  gold: "#a8792c", goldLight: "#d9b26a", goldSoft: "#f6ecd8",
  success: "#15803d", successSoft: "#e7f5ec", danger: "#b91c1c", dangerSoft: "#fdecec",
};
const SHADOW = "0 1px 2px rgba(19,32,29,.05), 0 8px 24px -12px rgba(19,32,29,.18)";
const SHADOW_LG = "0 2px 4px rgba(19,32,29,.06), 0 24px 48px -20px rgba(19,32,29,.30)";

const globalCSS = `
  @import url('https://fonts.googleapis.com/css2?family=Almarai:wght@300;400;700;800&family=Noto+Kufi+Arabic:wght@500;600;700;800&display=swap');
  * { box-sizing: border-box; }
  html { scroll-behavior: smooth; }
  body { background: ${C.bg}; -webkit-font-smoothing: antialiased; }
  body, input, select, textarea, button { font-family: 'Almarai', 'Segoe UI', system-ui, sans-serif; }
  h1, h2, h3, .display { font-family: 'Noto Kufi Arabic', 'Almarai', sans-serif; letter-spacing: 0; }
  @keyframes spin { to { transform: rotate(360deg); } }
  @keyframes fadeUp { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
  .spin { animation: spin 1s linear infinite; }
  ::-webkit-scrollbar { width: 8px; height: 8px; }
  ::-webkit-scrollbar-thumb { background: ${C.borderStrong}; border-radius: 8px; }
  ::-webkit-scrollbar-track { background: transparent; }
  .no-scrollbar::-webkit-scrollbar { display: none; }
  .no-scrollbar { scrollbar-width: none; }
  input[type=range]{ accent-color: ${C.primary}; }
  button { font-family: inherit; cursor: pointer; transition: all .18s ease; }
  button:disabled { cursor: not-allowed; }
  input, select, textarea { font-family: inherit; transition: border-color .15s, box-shadow .15s; }
  input:focus, select:focus, textarea:focus { border-color: ${C.primary} !important; box-shadow: 0 0 0 3px ${C.primarySoft}; }
  select:disabled { opacity: .55; }
  ::selection { background: ${C.goldSoft}; }
  ::placeholder { color: ${C.subtle}; }
  .tab-btn:hover { color: ${C.ink} !important; background: ${C.surface2}; }
  .prop-card:hover { transform: translateY(-3px); box-shadow: ${SHADOW_LG} !important; }
  .prop-card:hover img { transform: scale(1.04); }
  .type-tile:hover img { transform: scale(1.07); }
  .tool-card:hover { border-color: ${C.primary} !important; transform: translateY(-2px); box-shadow: ${SHADOW_LG} !important; }
  .type-grid { grid-template-columns: repeat(4, 1fr) !important; grid-auto-rows: 150px; }
  .type-grid > :first-child { grid-column: span 2; grid-row: span 2; }
  .type-grid > :first-child span { font-size: 22px !important; }
  @media (max-width: 640px) {
    .hide-sm { display: none !important; }
    .type-grid { grid-template-columns: repeat(2, 1fr) !important; grid-auto-rows: 120px; }
  }
`;

const styles = {
  app: {
    fontFamily: "'Almarai', 'Segoe UI', system-ui, sans-serif",
    background: C.bg, minHeight: "100vh", color: C.text, display: "flex", flexDirection: "column",
  },
  header: {
    position: "sticky", top: 0, zIndex: 30, background: "rgba(255,255,255,.88)",
    backdropFilter: "saturate(180%) blur(14px)", WebkitBackdropFilter: "saturate(180%) blur(14px)",
    borderBottom: `1px solid ${C.border}`,
  },
  headerInner: { maxWidth: 1180, margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 20px 6px" },
  brand: { display: "flex", alignItems: "center", gap: 12, background: "none", border: "none", padding: 0, textAlign: "right", color: C.ink },
  aiBadge: { fontFamily: "'Segoe UI', system-ui, sans-serif", fontSize: 12, fontWeight: 800, letterSpacing: ".06em", color: "#fff", background: "linear-gradient(135deg, #d8ad5a, #a8792c)", borderRadius: 7, padding: "4px 7px 3px", lineHeight: 1 },
  brandName: { fontFamily: "'Noto Kufi Arabic', sans-serif", fontSize: 21, fontWeight: 700, lineHeight: 1, color: C.ink },
  brandTag: { fontSize: 12, color: C.muted, marginTop: 5 },
  headerCta: {
    display: "flex", alignItems: "center", gap: 7, background: C.primary, color: "#fff", border: "none",
    borderRadius: 12, padding: "10px 16px", fontSize: 14, fontWeight: 600, boxShadow: SHADOW,
  },
  headerBadge: { display: "none" },
  tabs: { display: "flex", gap: 2, padding: "4px 14px 0", overflowX: "auto", maxWidth: 1180, margin: "0 auto" },
  tab: {
    display: "flex", alignItems: "center", gap: 7, padding: "11px 14px 12px",
    background: "transparent", border: "none", borderBottom: "2.5px solid transparent", color: C.muted,
    fontSize: 14, fontWeight: 500, whiteSpace: "nowrap", borderRadius: "10px 10px 0 0",
  },
  tabActive: { color: C.primary, borderBottom: `2.5px solid ${C.primary}`, fontWeight: 700 },
  main: { flex: 1, display: "flex", flexDirection: "column" },
  pad: { padding: "28px 20px 40px", maxWidth: 760, margin: "0 auto", width: "100%", animation: "fadeUp .35s ease" },
  footer: { marginTop: 40, borderTop: `1px solid ${C.border}`, background: C.surface, fontSize: 12.5, color: C.muted },
  footerInner: { maxWidth: 1180, margin: "0 auto", padding: "20px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" },

  // بانر الصفحات
  banner: { position: "relative", height: 170, borderRadius: 22, overflow: "hidden", marginBottom: 18, display: "flex", alignItems: "flex-end", boxShadow: SHADOW_LG },
  bannerImg: { position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" },
  bannerShade: { position: "absolute", inset: 0, background: "linear-gradient(270deg, rgba(10,48,42,.94) 0%, rgba(10,48,42,.78) 50%, rgba(10,48,42,.25) 100%)" },
  bannerText: { position: "relative", padding: "20px 24px", maxWidth: 520 },
  bannerTitle: { fontFamily: "'Noto Kufi Arabic', sans-serif", fontSize: 23, fontWeight: 800, color: "#fff", margin: "0 0 6px" },
  bannerSub: { fontSize: 14, lineHeight: 1.8, color: "rgba(255,255,255,.85)", margin: 0 },

  // Page heads
  pageHead: { marginBottom: 18 },
  pageTitle: { fontFamily: "'Noto Kufi Arabic', sans-serif", fontSize: 24, fontWeight: 800, color: C.ink, margin: "0 0 6px" },
  pageSub: { fontSize: 14.5, color: C.muted, margin: 0, lineHeight: 1.7 },

  // Home / Hero
  hero: { position: "relative", minHeight: 560, display: "flex", alignItems: "flex-end", overflow: "hidden" },
  heroImg: { position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" },
  heroShade: { position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(8,28,24,.15) 0%, rgba(8,28,24,.35) 40%, rgba(8,28,24,.88) 100%)" },
  heroContent: { position: "relative", width: "100%", maxWidth: 1180, margin: "0 auto", padding: "120px 20px 48px", color: "#fff" },
  heroEyebrow: { display: "inline-flex", alignItems: "center", gap: 7, fontSize: 13, fontWeight: 600, background: "rgba(255,255,255,.14)", border: "1px solid rgba(255,255,255,.25)", backdropFilter: "blur(8px)", padding: "7px 13px", borderRadius: 30, marginBottom: 18, color: "#f6ecd8" },
  heroTitle: { fontFamily: "'Noto Kufi Arabic', sans-serif", fontSize: "clamp(30px, 5.2vw, 52px)", fontWeight: 800, lineHeight: 1.45, margin: "0 0 14px", color: "#fff", textShadow: "0 2px 24px rgba(0,0,0,.25)" },
  heroSub: { fontSize: "clamp(15px, 2vw, 18px)", lineHeight: 1.9, fontWeight: 300, color: "rgba(255,255,255,.88)", margin: "0 0 28px", maxWidth: 560 },
  heroSearch: { display: "flex", alignItems: "stretch", gap: 10, background: "#fff", borderRadius: 18, padding: 10, boxShadow: "0 30px 60px -20px rgba(0,0,0,.45)", maxWidth: 760, flexWrap: "wrap" },
  heroField: { flex: "1 1 180px", display: "flex", flexDirection: "column", gap: 2, padding: "6px 12px" },
  heroLabel: { fontSize: 12, fontWeight: 600, color: C.muted },
  heroSelect: { border: "none", background: "transparent", fontSize: 16, fontWeight: 600, color: C.ink, padding: "4px 0", outline: "none", boxShadow: "none" },
  heroDivider: { width: 1, background: C.border, margin: "8px 0" },
  heroBtn: { flex: "0 0 auto", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, background: C.primary, color: "#fff", border: "none", borderRadius: 13, padding: "14px 28px", fontSize: 16, fontWeight: 700, minWidth: 130 },

  statsBar: { maxWidth: 1180, margin: "-1px auto 0", display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))", background: C.surface, borderBottom: `1px solid ${C.border}`, width: "100%" },
  statsItem: { display: "flex", flexDirection: "column", alignItems: "center", gap: 4, padding: "22px 10px", fontSize: 13, color: C.muted, borderInlineStart: `1px solid ${C.border}` },
  statsNum: { fontFamily: "'Noto Kufi Arabic', sans-serif", fontSize: 26, fontWeight: 700, color: C.primary },

  section: { maxWidth: 1180, margin: "0 auto", padding: "48px 20px 20px", width: "100%" },
  sectionHead: { display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 12, marginBottom: 20 },
  sectionTitle: { fontFamily: "'Noto Kufi Arabic', sans-serif", fontSize: 24, fontWeight: 800, color: C.ink, margin: "0 0 6px" },
  sectionSub: { fontSize: 14.5, color: C.muted, margin: 0 },
  linkBtn: { display: "flex", alignItems: "center", gap: 6, background: "none", border: "none", color: C.primary, fontWeight: 700, fontSize: 14.5, padding: 6, whiteSpace: "nowrap" },

  typeGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(150px,1fr))", gap: 12 },
  typeTile: { position: "relative", minHeight: 120, borderRadius: 16, overflow: "hidden", border: "none", padding: 0, background: C.border, boxShadow: SHADOW },
  typeImg: { position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", transition: "transform .5s ease" },
  typeShade: { position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(8,28,24,0) 35%, rgba(8,28,24,.8) 100%)" },
  typeLabel: { position: "absolute", bottom: 12, right: 14, color: "#fff", fontSize: 16, fontWeight: 700, fontFamily: "'Noto Kufi Arabic', sans-serif" },

  toolGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(240px,1fr))", gap: 14 },
  toolCard: { display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 8, textAlign: "right", background: C.surface, border: `1px solid ${C.border}`, borderRadius: 18, padding: 22, boxShadow: SHADOW, color: C.text },
  toolIcon: { width: 48, height: 48, borderRadius: 14, background: C.primarySoft, color: C.primary, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 6 },
  toolTitle: { fontFamily: "'Noto Kufi Arabic', sans-serif", fontSize: 17.5, fontWeight: 700, color: C.ink },
  toolText: { fontSize: 14, lineHeight: 1.75, color: C.muted, flex: 1 },
  toolLink: { display: "flex", alignItems: "center", gap: 5, fontSize: 13.5, fontWeight: 700, color: C.primary, marginTop: 6 },

  cta: { position: "relative", marginTop: 52, borderRadius: 24, overflow: "hidden", minHeight: 280, display: "flex", alignItems: "center", boxShadow: SHADOW_LG },
  ctaImg: { position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" },
  ctaShade: { position: "absolute", inset: 0, background: "linear-gradient(270deg, rgba(11,58,51,.96) 0%, rgba(11,58,51,.85) 45%, rgba(11,58,51,.25) 100%)" },
  ctaContent: { position: "relative", padding: "40px 32px", maxWidth: 520, color: "#fff" },
  ctaTitle: { fontFamily: "'Noto Kufi Arabic', sans-serif", fontSize: 28, fontWeight: 700, margin: "0 0 10px", color: "#fff" },
  ctaText: { fontSize: 15, lineHeight: 1.8, color: "rgba(255,255,255,.85)", margin: "0 0 22px" },
  ctaBtn: { display: "inline-flex", alignItems: "center", gap: 8, background: `linear-gradient(135deg, ${C.goldLight}, ${C.gold})`, color: "#1b1405", border: "none", borderRadius: 13, padding: "13px 24px", fontSize: 15.5, fontWeight: 700 },

  // Advisor
  advisorWrap: { display: "flex", flexDirection: "column", flex: 1, maxWidth: 820, margin: "0 auto", width: "100%", minHeight: "calc(100vh - 140px)", padding: "0 0 10px" },
  chatScroll: { flex: 1, overflowY: "auto", padding: "26px 20px", display: "flex", flexDirection: "column", gap: 14 },
  emptyChat: { margin: "auto", textAlign: "center", maxWidth: 520 },
  emptyIcon: { width: 68, height: 68, borderRadius: 20, background: C.primary, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 18px", boxShadow: SHADOW_LG },
  emptyTitle: { fontFamily: "'Noto Kufi Arabic', sans-serif", fontSize: 25, fontWeight: 700, margin: "0 0 10px", color: C.ink },
  emptySub: { fontSize: 15, color: C.muted, margin: "0 0 24px", lineHeight: 1.8 },
  chips: { display: "flex", flexDirection: "column", gap: 9 },
  chip: { textAlign: "right", padding: "14px 16px", background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, color: C.text, fontSize: 14.5, boxShadow: SHADOW },
  bubbleRow: { display: "flex" },
  bubble: { maxWidth: "84%", padding: "13px 17px", borderRadius: 18, fontSize: 15, lineHeight: 1.85, whiteSpace: "pre-wrap" },
  bubbleUser: { background: C.primary, color: "#fff", borderTopRightRadius: 6 },
  bubbleAI: { background: C.surface, border: `1px solid ${C.border}`, color: C.text, borderTopLeftRadius: 6, boxShadow: SHADOW },
  inputBar: { display: "flex", gap: 10, padding: 10, margin: "0 16px", background: C.surface, border: `1px solid ${C.border}`, borderRadius: 18, boxShadow: SHADOW_LG, position: "sticky", bottom: 12 },
  input: { flex: 1, background: "transparent", border: "none", borderRadius: 12, padding: "12px 10px", color: C.ink, fontSize: 15.5, outline: "none", boxShadow: "none" },
  sendBtn: { width: 50, background: C.primary, border: "none", borderRadius: 13, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center" },

  // Search
  filters: { display: "flex", flexDirection: "column", gap: 18, marginBottom: 20 },
  filterGroup: { display: "flex", flexDirection: "column", gap: 9 },
  flabel: { fontSize: 13, color: C.muted, fontWeight: 600 },
  pills: { display: "flex", gap: 8, flexWrap: "wrap" },
  pill: { display: "inline-flex", alignItems: "center", gap: 6, padding: "8px 15px", background: C.surface, border: `1px solid ${C.border}`, borderRadius: 30, color: C.text, fontSize: 13.5, fontWeight: 500 },
  pillOn: { background: C.primary, color: "#fff", border: `1px solid ${C.primary}`, fontWeight: 700 },
  dot: { display: "inline-block", width: 8, height: 8, borderRadius: "50%", flexShrink: 0 },
  range: { width: "100%" },
  count: { fontSize: 14, color: C.muted, marginBottom: 14, fontWeight: 600 },
  noResults: { textAlign: "center", color: C.muted, fontSize: 14.5, padding: "36px 16px", lineHeight: 1.8, background: C.surface, border: `1px dashed ${C.borderStrong}`, borderRadius: 16 },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(260px,1fr))", gap: 18 },
  card: { background: C.surface, border: `1px solid ${C.border}`, borderRadius: 18, overflow: "hidden", transition: "all .22s ease", boxShadow: SHADOW },
  cardImg: { position: "relative", height: 190, background: C.border, overflow: "hidden" },
  cardPhoto: { position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", transition: "transform .5s ease" },
  cardShade: { position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(8,28,24,0) 45%, rgba(8,28,24,.75) 100%)" },
  cardImgPrice: { position: "absolute", bottom: 12, right: 14, color: "#fff", fontSize: 21, fontWeight: 700, fontFamily: "'Noto Kufi Arabic', sans-serif", textShadow: "0 1px 10px rgba(0,0,0,.3)" },
  tierBadge: { position: "absolute", top: 12, right: 12, display: "flex", alignItems: "center", gap: 6, fontSize: 12, fontWeight: 700, background: "rgba(255,255,255,.94)", color: C.ink, borderRadius: 30, padding: "5px 11px" },
  cardBody: { padding: "14px 16px 16px" },
  cardTop: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  cardType: { fontSize: 12.5, background: C.primarySoft, color: C.primary, padding: "4px 10px", borderRadius: 8, fontWeight: 700 },
  yieldBadge: { fontSize: 12.5, background: C.successSoft, color: C.success, padding: "4px 10px", borderRadius: 8, fontWeight: 700 },
  cardLoc: { display: "flex", alignItems: "center", gap: 5, fontSize: 15, color: C.ink, fontWeight: 600, marginBottom: 3 },
  cardPrice: { fontSize: 19, fontWeight: 800, marginBottom: 8 },
  riyal: { fontSize: 12, color: C.muted, fontWeight: 400 },
  cardMeta: { display: "flex", gap: 14, fontSize: 12.5, color: C.muted, paddingTop: 12, borderTop: `1px solid ${C.border}`, flexWrap: "wrap" },
  metaItem: { display: "inline-flex", alignItems: "center", gap: 5 },

  // Forms
  formCard: { background: C.surface, border: `1px solid ${C.border}`, borderRadius: 20, padding: 24, marginBottom: 18, boxShadow: SHADOW },
  formTitle: { fontFamily: "'Noto Kufi Arabic', sans-serif", fontSize: 21, fontWeight: 700, margin: "0 0 20px", color: C.ink },
  field: { marginBottom: 15, display: "flex", flexDirection: "column", gap: 7 },
  numInput: { background: C.surface2, border: `1px solid ${C.border}`, borderRadius: 12, padding: "12px 14px", color: C.ink, fontSize: 15, outline: "none" },
  select: { background: C.surface2, border: `1px solid ${C.border}`, borderRadius: 12, padding: "12px 14px", color: C.ink, fontSize: 15, outline: "none" },
  primaryBtn: { width: "100%", marginTop: 8, padding: "14px", background: C.primary, border: "none", borderRadius: 13, color: "#fff", fontSize: 15.5, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, boxShadow: SHADOW },

  resultCard: { background: C.surface, border: `1px solid ${C.border}`, borderTop: `4px solid ${C.gold}`, borderRadius: 20, padding: 24, boxShadow: SHADOW_LG, animation: "fadeUp .35s ease" },
  resRow: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 },
  resLabel: { fontSize: 14, color: C.muted },
  resBig: { fontSize: 25, fontWeight: 800, color: C.primary, fontFamily: "'Noto Kufi Arabic', sans-serif" },
  resMid: { fontSize: 18, fontWeight: 700, color: C.ink },
  verdict: { display: "flex", alignItems: "center", gap: 8, padding: "12px 15px", borderRadius: 13, fontSize: 14.5, marginBottom: 18 },
  scoreWrap: { marginTop: 4 },
  scoreLabel: { fontSize: 13.5, color: C.muted, marginBottom: 9 },
  scoreBarBg: { height: 10, background: C.surface2, border: `1px solid ${C.border}`, borderRadius: 6, overflow: "hidden", marginBottom: 8 },
  scoreBarFill: { height: "100%", background: `linear-gradient(90deg, ${C.primary}, #1d7a6a)`, borderRadius: 6, transition: "width .6s" },
  scoreNum: { fontSize: 28, fontWeight: 800, textAlign: "left", color: C.ink, fontFamily: "'Noto Kufi Arabic', sans-serif" },
  tierRow: { marginTop: 16, paddingTop: 14, borderTop: `1px solid ${C.border}`, display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" },
  tierTag: { display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13, fontWeight: 700, background: C.surface2, border: "1px solid", borderRadius: 30, padding: "5px 12px", whiteSpace: "nowrap" },
  estNote: { marginTop: 14, paddingTop: 13, borderTop: `1px solid ${C.border}`, fontSize: 13, color: C.muted, lineHeight: 1.7 },

  // بوابة دخول الأدمن
  loginCard: { background: C.surface, border: `1px solid ${C.border}`, borderRadius: 22, padding: "40px 28px", textAlign: "center", maxWidth: 400, margin: "30px auto", boxShadow: SHADOW_LG },
  loginIcon: { width: 66, height: 66, borderRadius: 20, background: C.goldSoft, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 18px" },
  loginTitle: { fontFamily: "'Noto Kufi Arabic', sans-serif", fontSize: 22, fontWeight: 700, margin: "0 0 8px", color: C.ink },
  loginSub: { fontSize: 14, color: C.muted, margin: "0 0 22px", lineHeight: 1.7 },
  loginError: { fontSize: 13, color: C.danger, marginBottom: 4 },
  loginHint: { fontSize: 12, color: C.subtle, marginTop: 14 },
  logoutBtn: { fontSize: 13, fontWeight: 600, background: C.surface, border: `1px solid ${C.border}`, color: C.muted, borderRadius: 10, padding: "8px 16px" },

  // Calc
  statGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(160px,1fr))", gap: 12 },
  stat: { background: C.surface, border: `1px solid ${C.border}`, borderRadius: 16, padding: 18, boxShadow: SHADOW },
  statAccent: { border: `1px solid ${C.goldLight}`, background: `linear-gradient(135deg, #fffaf0, ${C.goldSoft})` },
  statLabel: { fontSize: 13, color: C.muted, marginBottom: 8 },
  statValue: { fontSize: 22, fontWeight: 800, color: C.ink, fontFamily: "'Noto Kufi Arabic', sans-serif" },

  // Vision
  uploadBox: { width: "100%", padding: "40px 32px", background: C.surface2, border: `2px dashed ${C.borderStrong}`, borderRadius: 18, display: "flex", flexDirection: "column", alignItems: "center", gap: 10, color: C.ink, fontSize: 15.5, fontWeight: 600 },
  imgPreviewWrap: { position: "relative", marginBottom: 14 },
  imgPreview: { width: "100%", borderRadius: 14, maxHeight: 300, objectFit: "cover" },
  removeImg: { position: "absolute", top: 10, left: 10, width: 34, height: 34, borderRadius: "50%", background: "rgba(255,255,255,.95)", border: `1px solid ${C.border}`, color: C.ink, display: "flex", alignItems: "center", justifyContent: "center" },
  analysisText: { fontSize: 15, lineHeight: 1.9, color: C.text, whiteSpace: "pre-wrap" },

  // تبويبات / شارات
  tabBadge: { background: C.danger, color: "#fff", fontSize: 11, fontWeight: 700, borderRadius: 10, padding: "1px 7px", marginRight: 2 },

  // قوائم منسدلة متتالية
  selectRow: { display: "flex", gap: 12, flexWrap: "wrap" },
  selectCol: { flex: 1, minWidth: 140, display: "flex", flexDirection: "column", gap: 7 },

  // بطاقة عقار: مميّز + منطقة
  cardFeatured: { border: `1px solid ${C.goldLight}`, boxShadow: `0 0 0 3px ${C.goldSoft}, ${SHADOW}` },
  featBadge: { position: "absolute", top: 12, left: 12, display: "flex", alignItems: "center", gap: 4, fontSize: 12, fontWeight: 700, background: `linear-gradient(135deg, ${C.goldLight}, ${C.gold})`, color: "#fff", borderRadius: 30, padding: "5px 11px" },
  cardRegion: { fontSize: 12.5, color: C.subtle, marginBottom: 12, paddingRight: 19 },

  // نموذج الإضافة
  formHint: { fontSize: 13.5, color: C.muted, margin: "0 0 6px", lineHeight: 1.7 },
  sectionLabel: { fontSize: 14, fontWeight: 700, color: C.primary, margin: "24px 0 12px", paddingBottom: 8, borderBottom: `1px solid ${C.border}` },
  textarea: { width: "100%", background: C.surface2, border: `1px solid ${C.border}`, borderRadius: 12, padding: "12px 14px", color: C.ink, fontSize: 14.5, outline: "none", resize: "vertical", lineHeight: 1.8 },
  genBtn: { display: "flex", alignItems: "center", gap: 5, fontSize: 12.5, fontWeight: 700, background: C.goldSoft, border: `1px solid ${C.goldLight}`, color: C.gold, borderRadius: 10, padding: "6px 12px" },

  // إقرار العمولة
  pledgeBox: { marginTop: 22, background: "#fffaf0", border: `1px solid ${C.goldLight}`, borderRadius: 16, padding: 18 },
  pledgeHead: { display: "flex", alignItems: "center", gap: 8, fontSize: 15, fontWeight: 700, marginBottom: 10, color: C.ink },
  pledgeBody: { fontSize: 13.5, color: C.text, lineHeight: 1.95 },
  pledgeCalc: { display: "flex", justifyContent: "space-between", alignItems: "center", background: C.surface, border: `1px solid ${C.border}`, borderRadius: 12, padding: "12px 14px", margin: "14px 0" },
  pledgeCalcLabel: { fontSize: 13, color: C.muted },
  pledgeCalcVal: { fontSize: 19, fontWeight: 800, color: C.gold },
  pledgeCalcMuted: { fontSize: 12.5, color: C.subtle, textAlign: "center", padding: "12px 0", margin: "14px 0", background: C.surface, borderRadius: 12, border: `1px dashed ${C.borderStrong}` },
  agreeRow: { display: "flex", alignItems: "flex-start", gap: 10, fontSize: 13.5, color: C.text, lineHeight: 1.7, cursor: "pointer" },
  checkbox: { width: 22, height: 22, flexShrink: 0, borderRadius: 7, border: `1.5px solid ${C.borderStrong}`, background: C.surface, display: "flex", alignItems: "center", justifyContent: "center", marginTop: 2, padding: 0 },
  checkboxOn: { background: C.primary, border: `1.5px solid ${C.primary}` },

  // وسائل الدفع
  payGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(130px,1fr))", gap: 10 },
  payOption: { display: "flex", alignItems: "center", gap: 8, background: C.surface2, border: `1px solid ${C.border}`, borderRadius: 12, padding: "12px 13px", color: C.text, fontSize: 13.5, fontWeight: 600 },
  payOptionOn: { border: `1.5px solid ${C.primary}`, background: C.primarySoft, color: C.primary },
  payIcon: { fontSize: 17 },

  // الحسابات البنكية
  banksWrap: { marginTop: 14, display: "flex", flexDirection: "column", gap: 10 },
  banksTitle: { fontSize: 13.5, fontWeight: 700, color: C.primary, lineHeight: 1.6 },
  bankCard: { background: C.surface2, border: `1px solid ${C.border}`, borderRadius: 14, padding: 15 },
  bankName: { fontSize: 14.5, fontWeight: 700, marginBottom: 4, color: C.ink },
  bankHolder: { fontSize: 12.5, color: C.muted, marginBottom: 10 },
  bankIbanRow: { display: "flex", alignItems: "center", gap: 8, background: C.surface, border: `1px solid ${C.border}`, borderRadius: 10, padding: "9px 11px" },
  bankIban: { flex: 1, fontSize: 13.5, fontWeight: 600, letterSpacing: ".5px", fontFamily: "monospace", color: C.ink, overflowWrap: "anywhere" },
  copyBtn: { flexShrink: 0, display: "flex", alignItems: "center", gap: 4, fontSize: 12.5, fontWeight: 700, background: C.primarySoft, border: "none", color: C.primary, borderRadius: 8, padding: "6px 12px" },
  copyBtnOn: { background: C.success, color: "#fff" },
  banksNote: { fontSize: 12.5, color: C.muted, lineHeight: 1.7, marginTop: 2 },
  validHint: { fontSize: 13, color: C.danger, textAlign: "center", marginTop: 10 },

  // عمولة في الأدمن
  adminRowCommission: { fontSize: 12.5, color: C.gold, marginBottom: 5, display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", fontWeight: 600 },
  adminAgreedTag: { fontSize: 11.5, color: C.success, background: C.successSoft, borderRadius: 6, padding: "2px 8px" },

  // شاشة النجاح
  successCard: { background: C.surface, border: `1px solid ${C.border}`, borderRadius: 22, padding: "40px 26px", textAlign: "center", maxWidth: 460, margin: "20px auto", boxShadow: SHADOW_LG },
  successIcon: { width: 66, height: 66, borderRadius: "50%", background: C.success, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 18px" },
  successTitle: { fontFamily: "'Noto Kufi Arabic', sans-serif", fontSize: 23, fontWeight: 700, margin: "0 0 10px", color: C.ink },
  successText: { fontSize: 14.5, color: C.muted, lineHeight: 1.8, margin: "0 0 22px" },

  // لوحة الأدمن
  adminHead: { display: "flex", alignItems: "center", gap: 10, marginBottom: 18 },
  adminStats: { display: "flex", gap: 10, marginBottom: 20 },
  adminStat: { flex: 1, background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: "15px 10px", textAlign: "center", color: C.ink, boxShadow: SHADOW },
  adminStatOn: { border: `1.5px solid ${C.primary}`, background: C.primarySoft },
  adminStatNum: { fontSize: 26, fontWeight: 800, marginBottom: 4, fontFamily: "'Noto Kufi Arabic', sans-serif" },
  adminStatLabel: { fontSize: 12.5, color: C.muted, display: "flex", alignItems: "center", justifyContent: "center", gap: 4 },
  adminList: { display: "flex", flexDirection: "column", gap: 12 },
  adminRow: { display: "flex", gap: 13, background: C.surface, border: `1px solid ${C.border}`, borderRadius: 16, padding: 14, boxShadow: SHADOW },
  adminRowImg: { width: 64, height: 64, borderRadius: 12, objectFit: "cover", flexShrink: 0, background: C.border },
  adminRowBody: { flex: 1, minWidth: 0 },
  adminRowTop: { display: "flex", alignItems: "center", gap: 6, marginBottom: 4 },
  adminRowTitle: { fontSize: 15, fontWeight: 700, color: C.ink },
  adminRowMeta: { fontSize: 13, color: C.muted, marginBottom: 5, lineHeight: 1.6 },
  adminRowDesc: { fontSize: 13, color: C.text, lineHeight: 1.7, marginBottom: 4 },
  adminRowFeat: { fontSize: 12, color: C.subtle },
  adminActions: { display: "flex", flexDirection: "column", gap: 6, flexShrink: 0 },
  actBtn: { width: 36, height: 36, borderRadius: 10, border: `1px solid ${C.border}`, background: C.surface, color: C.text, display: "flex", alignItems: "center", justifyContent: "center" },
  actApprove: { borderColor: "#86efac", color: C.success, background: C.successSoft },
  actReject: { borderColor: "#fca5a5", color: C.danger, background: C.dangerSoft },
  actStar: { color: C.subtle },
  actStarOn: { background: `linear-gradient(135deg, ${C.goldLight}, ${C.gold})`, color: "#fff", borderColor: C.gold },
  actDelete: { color: C.subtle },
};
