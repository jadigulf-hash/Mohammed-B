import React, { useState, useRef, useEffect } from "react";
import { Search, MessageSquare, Calculator, ScanLine, TrendingUp, MapPin, Send, Loader2, ArrowUpRight, ArrowDownRight, Sparkles, Upload, X, BarChart3, PlusCircle, ShieldCheck, Check, Trash2, Star, Clock } from "lucide-react";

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
      "الدمام": ["الشاطئ", "الحمراء", "الفيصلية", "الجلوية", "الفرسان", "ضاحية الملك فهد", "طيبة", "النورس", "الأمانة", "الحمراء", "النزهة", "الروضة", "العدامة", "الزهور", "بدر", "المنار", "الفاخرية"],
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
  "راقٍ":   { color: "#d4a437", dot: "🟡", note: "سعر دخول مرتفع، نمو قيمة أقوى" },
  "متوازن": { color: "#4ade80", dot: "🟢", note: "أفضل توازن بين السعر والعائد" },
  "ناشئ":   { color: "#60a5fa", dot: "🔵", note: "دخول رخيص، رهان طويل المدى" },
};

// حالات العقار: "منشور" يظهر للجميع | "معلّق" بانتظار الأدمن | "مرفوض"
const SEED_PROPERTIES = [
  { id: 1, region: "المنطقة الشرقية", city: "الخبر", district: "العقربية", type: "شقة", price: 720000, area: 165, age: 4, beds: 3, rentYearly: 52000, img: "🏢", status: "منشور", featured: true, listing: "بيع" },
  { id: 2, region: "المنطقة الشرقية", city: "الدمام", district: "الشاطئ", type: "فيلا", price: 1850000, area: 420, age: 2, beds: 6, rentYearly: 110000, img: "🏡", status: "منشور", featured: true, listing: "بيع" },
  { id: 3, region: "المنطقة الشرقية", city: "الخبر", district: "الراكة", type: "شقة", price: 580000, area: 140, age: 7, beds: 2, rentYearly: 44000, img: "🏢", status: "منشور", featured: false, listing: "بيع" },
  { id: 4, region: "المنطقة الشرقية", city: "الدمام", district: "الفيصلية", type: "أرض", price: 950000, area: 600, age: 0, beds: 0, rentYearly: 0, img: "🏞️", status: "منشور", featured: false, listing: "بيع" },
  { id: 5, region: "المنطقة الشرقية", city: "الخبر", district: "اليرموك", type: "فيلا", price: 1450000, area: 350, age: 5, beds: 5, rentYearly: 88000, img: "🏡", status: "منشور", featured: false, listing: "بيع" },
  { id: 6, region: "المنطقة الشرقية", city: "الدمام", district: "الجلوية", type: "شقة", price: 495000, area: 130, age: 9, beds: 2, rentYearly: 39000, img: "🏢", status: "منشور", featured: false, listing: "بيع" },
  { id: 7, region: "المنطقة الشرقية", city: "الخبر", district: "العقربية", type: "شقة", price: 890000, area: 180, age: 1, beds: 3, rentYearly: 60000, img: "🏢", status: "منشور", featured: false, listing: "بيع" },
  { id: 8, region: "المنطقة الشرقية", city: "الجبيل", district: "الفناتير", type: "فيلا", price: 1650000, area: 400, age: 3, beds: 5, rentYearly: 95000, img: "🏡", status: "منشور", featured: true, listing: "بيع" },
  { id: 9, region: "المنطقة الشرقية", city: "الدمام", district: "الفيصلية", type: "شقة", price: 620000, area: 155, age: 3, beds: 3, rentYearly: 47000, img: "🏢", status: "منشور", featured: false, listing: "بيع" },
  { id: 10, region: "المنطقة الشرقية", city: "الدمام", district: "الفرسان", type: "فيلا", price: 980000, area: 300, age: 1, beds: 4, rentYearly: 62000, img: "🏡", status: "منشور", featured: false, listing: "بيع" },
  { id: 11, region: "المنطقة الشرقية", city: "الدمام", district: "ضاحية الملك فهد", type: "شقة", price: 430000, area: 145, age: 2, beds: 3, rentYearly: 34000, img: "🏢", status: "منشور", featured: false, listing: "بيع" },
  { id: 12, region: "المنطقة الشرقية", city: "الخبر", district: "الحمراء", type: "فيلا", price: 1720000, area: 380, age: 4, beds: 5, rentYearly: 96000, img: "🏡", status: "منشور", featured: false, listing: "بيع" },
  // عقارات من مناطق أخرى (تغطية وطنية)
  { id: 13, region: "الرياض", city: "الرياض", district: "الملقا", type: "فيلا", price: 2650000, area: 450, age: 2, beds: 6, rentYearly: 140000, img: "🏡", status: "منشور", featured: true, listing: "بيع" },
  { id: 14, region: "الرياض", city: "الرياض", district: "النرجس", type: "شقة", price: 920000, area: 175, age: 1, beds: 3, rentYearly: 58000, img: "🏢", status: "منشور", featured: false, listing: "بيع" },
  { id: 15, region: "مكة المكرمة", city: "جدة", district: "الشاطئ", type: "شقة", price: 1150000, area: 190, age: 3, beds: 4, rentYearly: 72000, img: "🏢", status: "منشور", featured: true, listing: "بيع" },
  { id: 16, region: "مكة المكرمة", city: "جدة", district: "الروضة", type: "فيلا", price: 1980000, area: 400, age: 5, beds: 5, rentYearly: 105000, img: "🏡", status: "منشور", featured: false, listing: "بيع" },
  { id: 17, region: "المدينة المنورة", city: "المدينة المنورة", district: "قباء", type: "شقة", price: 680000, area: 160, age: 4, beds: 3, rentYearly: 44000, img: "🏢", status: "منشور", featured: false, listing: "بيع" },
  { id: 18, region: "القصيم", city: "بريدة", district: "الريان", type: "فيلا", price: 1050000, area: 360, age: 2, beds: 5, rentYearly: 60000, img: "🏡", status: "منشور", featured: false, listing: "بيع" },
  { id: 19, region: "عسير", city: "أبها", district: "المنسك", type: "شقة", price: 560000, area: 150, age: 6, beds: 3, rentYearly: 36000, img: "🏢", status: "منشور", featured: false, listing: "بيع" },
];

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
        <linearGradient id="aqarGold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#e9c46a" />
          <stop offset="1" stopColor="#d4a437" />
        </linearGradient>
      </defs>
      <circle cx="40" cy="40" r="37" fill="#1c1917" stroke="url(#aqarGold)" strokeWidth="3" />
      <path d="M40 20 L20 62 L60 62 Z" fill="url(#aqarGold)" />
      <rect x="34" y="46" width="12" height="16" fill="#1c1917" />
    </svg>
  );
}

export default function AqarAI() {
  const [tab, setTab] = useState("advisor");
  // مصدر الحقيقة الوحيد للعقارات — يتشاركه البحث والإضافة والأدمن
  const [properties, setProperties] = useState(SEED_PROPERTIES);
  // مصادقة الأدمن (تجريبية — في الإنتاج تُستبدل بمصادقة خادم آمنة)
  const [isAdmin, setIsAdmin] = useState(false);

  const published = properties.filter((p) => p.status === "منشور");
  const pendingCount = properties.filter((p) => p.status === "معلّق").length;

  // إضافة عقار جديد (يدخل معلّقًا بانتظار الأدمن)
  function addProperty(prop) {
    const id = Math.max(0, ...properties.map((p) => p.id)) + 1;
    setProperties((prev) => [{ ...prop, id, status: "معلّق", featured: false }, ...prev]);
  }
  // تغيير حالة عقار (موافقة/رفض)
  function setStatus(id, status) {
    setProperties((prev) => prev.map((p) => (p.id === id ? { ...p, status } : p)));
  }
  // تبديل التمييز
  function toggleFeatured(id) {
    setProperties((prev) => prev.map((p) => (p.id === id ? { ...p, featured: !p.featured } : p)));
  }
  // حذف عقار
  function removeProperty(id) {
    setProperties((prev) => prev.filter((p) => p.id !== id));
  }

  return (
    <div dir="rtl" style={styles.app}>
      <style>{globalCSS}</style>

      {/* Header */}
      <header style={styles.header}>
        <div style={styles.brand}>
          <Logo size={42} />
          <div>
            <div style={styles.brandName}>عقار <span style={{ color: "#d4a437" }}>AI</span></div>
            <div style={styles.brandTag}>عقارك بذكاء</div>
          </div>
        </div>
        <div style={styles.headerBadge}>
          <Sparkles size={13} color="#d4a437" />
          <span>مدعوم بـ Claude</span>
        </div>
      </header>

      {/* Tabs */}
      <nav style={styles.tabs}>
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button key={t.id} onClick={() => setTab(t.id)}
              style={{ ...styles.tab, ...(active ? styles.tabActive : {}) }}>
              <Icon size={16} strokeWidth={active ? 2.5 : 2} />
              <span>{t.label}</span>
              {t.id === "admin" && pendingCount > 0 && (
                <span style={styles.tabBadge}>{pendingCount}</span>
              )}
            </button>
          );
        })}
      </nav>

      <main style={styles.main}>
        {tab === "advisor" && <Advisor properties={published} />}
        {tab === "search" && <SearchTab properties={published} />}
        {tab === "valuation" && <Valuation />}
        {tab === "calc" && <RentCalculator />}
        {tab === "vision" && <VisionTab />}
        {tab === "add" && <AddProperty onAdd={addProperty} onDone={() => setTab("search")} />}
        {tab === "admin" && (
          isAdmin ? (
            <AdminPanel properties={properties} setStatus={setStatus}
              toggleFeatured={toggleFeatured} removeProperty={removeProperty}
              onLogout={() => setIsAdmin(false)} />
          ) : (
            <AdminLogin onLogin={() => setIsAdmin(true)} />
          )
        )}
      </main>

      <footer style={styles.footer}>
        عقار AI · نسخة تجريبية · التقديرات استرشادية وليست ضمانًا استثماريًا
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
            <div style={styles.emptyIcon}><MessageSquare size={26} color="#d4a437" /></div>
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
              <Loader2 size={15} className="spin" color="#d4a437" /> يحلل الخيارات…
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
function SearchTab({ properties = [] }) {
  const [region, setRegion] = useState("الكل");
  const [city, setCity] = useState("الكل");
  const [district, setDistrict] = useState("الكل");
  const [type, setType] = useState("الكل");
  const [tier, setTier] = useState("الكل");
  const [maxPrice, setMaxPrice] = useState(3000000);

  const types = ["الكل", "شقة", "فيلا", "أرض"];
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
      p.price <= maxPrice
  );

  // العقارات المميّزة أولًا
  const sorted = [...results].sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));

  return (
    <div style={styles.pad}>
      <div style={styles.filters}>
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
                {t !== "الكل" && TIER_STYLE[t] ? `${TIER_STYLE[t].dot} ` : ""}{t}
              </button>
            ))}
          </div>
        </div>
        <div style={styles.filterGroup}>
          <label style={styles.flabel}>أقصى سعر: {fmt(maxPrice)} ر.س</label>
          <input type="range" min={400000} max={3000000} step={50000} value={maxPrice}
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
    <div style={{ ...styles.card, ...(p.featured ? styles.cardFeatured : {}) }}>
      <div style={styles.cardImg}>
        {p.img}
        {ts && (
          <span style={{ ...styles.tierBadge, color: ts.color, borderColor: ts.color + "55" }}>
            {ts.dot} {d.tier}
          </span>
        )}
        {p.featured && (
          <span style={styles.featBadge}><Star size={11} fill="#0c0a09" color="#0c0a09" /> مميّز</span>
        )}
      </div>
      <div style={styles.cardBody}>
        <div style={styles.cardTop}>
          <span style={styles.cardType}>{p.type}</span>
          {yield_ > 0 && <span style={styles.yieldBadge}>عائد {yield_.toFixed(1)}%</span>}
        </div>
        <div style={styles.cardLoc}><MapPin size={13} color="#a8a29e" /> {p.district}، {p.city}</div>
        <div style={styles.cardRegion}>{p.region}</div>
        <div style={styles.cardPrice}>{fmt(p.price)} <span style={styles.riyal}>ر.س</span></div>
        <div style={styles.cardMeta}>
          <span>{p.area} م²</span>
          {p.beds > 0 && <span>{p.beds} غرف</span>}
          <span>{p.age === 0 ? "جديد" : `${p.age} سنوات`}</span>
          {d && <span style={{ color: ts.color }}>↑{d.growth}%</span>}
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
      <div style={styles.formCard}>
        <h3 style={styles.formTitle}>تقييم السعر الحقيقي</h3>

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
            <span style={{ color: result.diffPct > 5 ? "#dc2626" : result.diffPct < -5 ? "#16a34a" : "#d4a437", fontWeight: 700 }}>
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
            <div style={styles.scoreNum}>{result.invScore}<span style={{ fontSize: 14, color: "#a8a29e" }}>/100</span></div>
          </div>
          {result.classified && result.tier && TIER_STYLE[result.tier] && (
            <div style={styles.tierRow}>
              <span style={{ ...styles.tierTag, color: TIER_STYLE[result.tier].color, borderColor: TIER_STYLE[result.tier].color + "55" }}>
                {TIER_STYLE[result.tier].dot} حي {result.tier}
              </span>
              <span style={{ fontSize: 12.5, color: "#a8a29e" }}>نمو متوقع ~{result.growth}% سنويًا · {TIER_STYLE[result.tier].note}</span>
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
      <div style={styles.formCard}>
        <h3 style={styles.formTitle}>حاسبة العائد الإيجاري</h3>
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
      <div style={styles.formCard}>
        <h3 style={styles.formTitle}>تحليل صورة العقار بالذكاء الاصطناعي</h3>
        {!img ? (
          <button style={styles.uploadBox} onClick={() => fileRef.current?.click()}>
            <Upload size={28} color="#d4a437" />
            <span>ارفع صورة العقار</span>
            <small style={{ color: "#78716c" }}>الواجهة، المجلس، المطبخ… أي صورة</small>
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
            <span style={{ display: "flex", alignItems: "center", gap: 6, color: "#d4a437", fontWeight: 700 }}>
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

// الحسابات البنكية لاستلام العمولة — مؤسسة جادي الخليج العالمية القابضة
const BANK_ACCOUNTS = [
  { bank: "البنك العربي الوطني (ANB)", holder: "مؤسسة جادي الخليج العالمية القابضة", iban: "SA4030400108095692280015" },
  { bank: "بنك البلاد (Bank Albilad)", holder: "مؤسسة جادي الخليج العالمية القابضة", iban: "SA5615000866127745150003" },
  { bank: "مصرف الإنماء (Alinma Bank)", holder: "مؤسسة جادي الخليج العالمية القابضة", iban: "SA8005000068203308396001" },
];

function AddProperty({ onAdd, onDone }) {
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

  function submit() {
    if (!valid) return;
    onAdd({
      region, city, district: finalDistrict, type, listing,
      price: +price, area: +area,
      age: age ? +age : 0, beds: beds ? +beds : 0, baths: baths ? +baths : 0,
      rentYearly: rentYearly ? +rentYearly : 0,
      features, phone: phone.trim(), desc: desc.trim(),
      commission, payMethod: payMethod || "غير محدّد", agreed: true,
      img: TYPE_EMOJI[type] || "🏢",
    });
    setSubmitted(true);
  }

  if (submitted) {
    return (
      <div style={styles.pad}>
        <div style={styles.successCard}>
          <div style={styles.successIcon}><Check size={30} color="#0c0a09" /></div>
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
      <div style={styles.formCard}>
        <h3 style={styles.formTitle}>أضف عقارك</h3>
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
            <ShieldCheck size={17} color="#d4a437" />
            <span>إقرار وتعهّد عمولة عقار AI</span>
          </div>
          <div style={styles.pledgeBody}>
            أقرّ بأنني المالك أو المفوّض بعرض هذا العقار، وأن جميع البيانات صحيحة.
            وأتعهّد بسداد عمولة منصة عقار AI البالغة <strong style={{ color: "#d4a437" }}>0.75%</strong> من قيمة البيع،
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
              {agreed && <Check size={14} color="#0c0a09" strokeWidth={3} />}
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
            {BANK_ACCOUNTS.map((b) => <BankCard key={b.iban} acc={b} />)}
            <div style={styles.banksNote}>تُحوّل العمولة على أحد الحسابات أعلاه بعد إتمام البيع، مع إرسال صورة الإيصال للإدارة.</div>
          </div>
        )}

        <button style={{ ...styles.primaryBtn, opacity: valid ? 1 : 0.5, cursor: valid ? "pointer" : "not-allowed" }} onClick={submit} disabled={!valid}>
          <PlusCircle size={17} /> أرسل الإعلان للمراجعة
        </button>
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
function AdminLogin({ onLogin }) {
  const [pass, setPass] = useState("");
  const [error, setError] = useState(false);
  // كلمة المرور التجريبية — في الإنتاج تُستبدل بمصادقة خادم آمنة
  const ADMIN_PASS = "admin1234";

  function tryLogin() {
    if (pass === ADMIN_PASS) { onLogin(); }
    else { setError(true); }
  }

  return (
    <div style={styles.pad}>
      <div style={styles.loginCard}>
        <div style={styles.loginIcon}><ShieldCheck size={30} color="#d4a437" /></div>
        <h3 style={styles.loginTitle}>دخول لوحة الإدارة</h3>
        <p style={styles.loginSub}>هذه المنطقة مخصّصة لإدارة عقار AI فقط.</p>
        <input
          type="password"
          value={pass}
          onChange={(e) => { setPass(e.target.value); setError(false); }}
          onKeyDown={(e) => e.key === "Enter" && tryLogin()}
          placeholder="كلمة المرور"
          style={{ ...styles.numInput, textAlign: "center", marginBottom: 6 }}
          dir="ltr"
        />
        {error && <div style={styles.loginError}>كلمة المرور غير صحيحة</div>}
        <button style={{ ...styles.primaryBtn, marginTop: 10 }} onClick={tryLogin}>دخول</button>
        <div style={styles.loginHint}>للتجربة: admin1234</div>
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
        <ShieldCheck size={20} color="#d4a437" />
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
            <div style={styles.adminRowImg}>{p.img}</div>
            <div style={styles.adminRowBody}>
              <div style={styles.adminRowTop}>
                <span style={styles.adminRowTitle}>{p.type} · {p.listing || "بيع"} · {p.district}</span>
                {p.featured && <Star size={13} fill="#d4a437" color="#d4a437" />}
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
                <Star size={16} fill={p.featured ? "#0c0a09" : "none"} />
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
      <div style={{ ...styles.statValue, ...(accent ? { color: "#d4a437" } : {}) }}>{value}</div>
    </div>
  );
}

// ============================================================
// التصميم
// ============================================================
const globalCSS = `
  @import url('https://fonts.googleapis.com/css2?family=Tajawal:wght@400;500;700;800&family=Cairo:wght@600;700;800;900&display=swap');
  * { box-sizing: border-box; }
  body, input, select, textarea, button { font-family: 'Tajawal', 'Segoe UI', system-ui, sans-serif; }
  h1, h2, h3, .display { font-family: 'Cairo', 'Tajawal', sans-serif; letter-spacing: -0.02em; }
  @keyframes spin { to { transform: rotate(360deg); } }
  @keyframes fadeUp { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
  .spin { animation: spin 1s linear infinite; }
  ::-webkit-scrollbar { width: 8px; height: 8px; }
  ::-webkit-scrollbar-thumb { background: #44403c; border-radius: 8px; }
  ::-webkit-scrollbar-track { background: transparent; }
  input[type=range]{ accent-color:#d4a437; }
  button { font-family: inherit; cursor: pointer; transition: all .15s ease; }
  input, select, textarea { font-family: inherit; }
  input:focus, select:focus, textarea:focus { border-color: #d4a437 !important; }
  ::selection { background: #d4a43744; }
  ::placeholder { color: #57534e; }
  @media (max-width: 560px) {
    .tablabel { display:none; }
  }
`;

const styles = {
  app: {
    fontFamily: "'Tajawal', 'Segoe UI', system-ui, sans-serif",
    background: "radial-gradient(circle at 80% -10%, #1c1917 0%, #0c0a09 55%)",
    minHeight: "100vh", color: "#f5f5f4", display: "flex", flexDirection: "column",
  },
  header: {
    display: "flex", justifyContent: "space-between", alignItems: "center",
    padding: "16px 20px", borderBottom: "1px solid #292524",
  },
  brand: { display: "flex", alignItems: "center", gap: 13 },
  brandName: { fontFamily: "'Cairo', sans-serif", fontSize: 22, fontWeight: 800, lineHeight: 1, letterSpacing: "-0.02em" },
  brandTag: { fontSize: 11.5, color: "#a8a29e", marginTop: 4, letterSpacing: "0.01em" },
  headerBadge: {
    display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "#d6d3d1",
    background: "#1c1917", border: "1px solid #292524", padding: "6px 11px", borderRadius: 20,
  },
  tabs: {
    display: "flex", gap: 4, padding: "10px 14px", borderBottom: "1px solid #292524",
    overflowX: "auto", background: "rgba(12,10,9,.6)",
  },
  tab: {
    display: "flex", alignItems: "center", gap: 7, padding: "9px 14px",
    background: "transparent", border: "none", color: "#a8a29e",
    fontSize: 13.5, fontWeight: 600, borderRadius: 9, whiteSpace: "nowrap",
    transition: "all .15s",
  },
  tabActive: { background: "#1c1917", color: "#f5f5f4", border: "1px solid #d4a437" },
  main: { flex: 1, overflowY: "auto", display: "flex", flexDirection: "column" },
  pad: { padding: 20, maxWidth: 720, margin: "0 auto", width: "100%", animation: "fadeUp .35s ease" },
  footer: { padding: "12px 18px", fontSize: 11, color: "#57534e", textAlign: "center", borderTop: "1px solid #1c1917" },

  // Advisor
  advisorWrap: { display: "flex", flexDirection: "column", flex: 1, maxWidth: 720, margin: "0 auto", width: "100%", minHeight: 0 },
  chatScroll: { flex: 1, overflowY: "auto", padding: 18, display: "flex", flexDirection: "column", gap: 12 },
  emptyChat: { margin: "auto", textAlign: "center", maxWidth: 440 },
  emptyIcon: { width: 60, height: 60, borderRadius: 16, background: "#1c1917", border: "1px solid #292524", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" },
  emptyTitle: { fontFamily: "'Cairo', sans-serif", fontSize: 22, fontWeight: 800, margin: "0 0 8px", letterSpacing: "-0.02em" },
  emptySub: { fontSize: 14, color: "#a8a29e", margin: "0 0 20px", lineHeight: 1.6 },
  chips: { display: "flex", flexDirection: "column", gap: 8 },
  chip: { textAlign: "right", padding: "12px 14px", background: "#1c1917", border: "1px solid #292524", borderRadius: 11, color: "#d6d3d1", fontSize: 13.5, transition: "all .15s" },
  bubbleRow: { display: "flex" },
  bubble: { maxWidth: "82%", padding: "11px 15px", borderRadius: 15, fontSize: 14.5, lineHeight: 1.7, whiteSpace: "pre-wrap" },
  bubbleUser: { background: "#292524", color: "#f5f5f4", borderTopRightRadius: 4 },
  bubbleAI: { background: "linear-gradient(135deg,#1c1917,#231f1c)", border: "1px solid #d4a43733", color: "#f5f5f4", borderTopLeftRadius: 4 },
  inputBar: { display: "flex", gap: 9, padding: 14, borderTop: "1px solid #292524" },
  input: { flex: 1, background: "#1c1917", border: "1px solid #292524", borderRadius: 12, padding: "13px 15px", color: "#f5f5f4", fontSize: 14.5, outline: "none" },
  sendBtn: { width: 48, background: "linear-gradient(135deg,#e9c46a,#d4a437)", border: "none", borderRadius: 12, color: "#0c0a09", display: "flex", alignItems: "center", justifyContent: "center" },

  // Search
  filters: { display: "flex", flexDirection: "column", gap: 16, marginBottom: 18 },
  filterGroup: { display: "flex", flexDirection: "column", gap: 8 },
  flabel: { fontSize: 12.5, color: "#a8a29e", fontWeight: 600 },
  pills: { display: "flex", gap: 7, flexWrap: "wrap" },
  pill: { padding: "7px 14px", background: "#1c1917", border: "1px solid #292524", borderRadius: 20, color: "#d6d3d1", fontSize: 13 },
  pillOn: { background: "#d4a437", color: "#0c0a09", border: "1px solid #d4a437", fontWeight: 700 },
  range: { width: "100%" },
  count: { fontSize: 13, color: "#a8a29e", marginBottom: 12 },
  noResults: { textAlign: "center", color: "#78716c", fontSize: 14, padding: "28px 0", lineHeight: 1.7 },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(220px,1fr))", gap: 13 },
  card: { background: "#1c1917", border: "1px solid #292524", borderRadius: 14, overflow: "hidden", transition: "all .15s" },
  cardImg: { position: "relative", height: 96, background: "linear-gradient(135deg,#231f1c,#1c1917)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 42 },
  tierBadge: { position: "absolute", top: 8, right: 8, fontSize: 10.5, fontWeight: 700, background: "rgba(12,10,9,.78)", border: "1px solid", borderRadius: 6, padding: "3px 7px" },
  cardBody: { padding: 13 },
  cardTop: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  cardType: { fontSize: 11.5, background: "#292524", padding: "3px 9px", borderRadius: 6, color: "#d6d3d1" },
  yieldBadge: { fontSize: 11.5, background: "rgba(22,163,74,.15)", color: "#4ade80", padding: "3px 9px", borderRadius: 6, fontWeight: 700 },
  cardLoc: { display: "flex", alignItems: "center", gap: 4, fontSize: 12.5, color: "#a8a29e", marginBottom: 8 },
  cardPrice: { fontSize: 19, fontWeight: 800, marginBottom: 8 },
  riyal: { fontSize: 12, color: "#a8a29e", fontWeight: 400 },
  cardMeta: { display: "flex", gap: 12, fontSize: 12, color: "#78716c" },

  // Forms
  formCard: { background: "#1c1917", border: "1px solid #292524", borderRadius: 16, padding: 20, marginBottom: 16 },
  formTitle: { fontFamily: "'Cairo', sans-serif", fontSize: 18, fontWeight: 800, margin: "0 0 18px", letterSpacing: "-0.01em" },
  field: { marginBottom: 14, display: "flex", flexDirection: "column", gap: 7 },
  numInput: { background: "#0c0a09", border: "1px solid #292524", borderRadius: 10, padding: "11px 13px", color: "#f5f5f4", fontSize: 15, outline: "none" },
  select: { background: "#0c0a09", border: "1px solid #292524", borderRadius: 10, padding: "11px 13px", color: "#f5f5f4", fontSize: 15, outline: "none" },
  primaryBtn: { width: "100%", marginTop: 6, padding: "13px", background: "linear-gradient(135deg,#e9c46a,#d4a437)", border: "none", borderRadius: 11, color: "#0c0a09", fontSize: 15, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 },

  resultCard: { background: "linear-gradient(135deg,#1c1917,#231f1c)", border: "1px solid #d4a43733", borderRadius: 16, padding: 20 },
  resRow: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 13 },
  resLabel: { fontSize: 13.5, color: "#a8a29e" },
  resBig: { fontSize: 22, fontWeight: 800, color: "#d4a437" },
  resMid: { fontSize: 17, fontWeight: 700 },
  verdict: { display: "flex", alignItems: "center", gap: 8, padding: "11px 14px", borderRadius: 11, fontSize: 14, marginBottom: 16 },
  scoreWrap: { marginTop: 4 },
  scoreLabel: { fontSize: 13, color: "#a8a29e", marginBottom: 8 },
  scoreBarBg: { height: 10, background: "#0c0a09", borderRadius: 6, overflow: "hidden", marginBottom: 8 },
  scoreBarFill: { height: "100%", background: "linear-gradient(90deg,#d4a437,#e9c46a)", borderRadius: 6, transition: "width .6s" },
  scoreNum: { fontSize: 24, fontWeight: 800, textAlign: "left" },
  tierRow: { marginTop: 16, paddingTop: 14, borderTop: "1px solid #292524", display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" },
  tierTag: { fontSize: 12.5, fontWeight: 700, background: "rgba(12,10,9,.5)", border: "1px solid", borderRadius: 7, padding: "5px 10px", whiteSpace: "nowrap" },
  estNote: { marginTop: 14, paddingTop: 13, borderTop: "1px solid #292524", fontSize: 12.5, color: "#a8a29e", lineHeight: 1.6 },

  // بوابة دخول الأدمن
  loginCard: { background: "linear-gradient(135deg,#1c1917,#231f1c)", border: "1px solid #d4a43733", borderRadius: 16, padding: "36px 26px", textAlign: "center", maxWidth: 380, margin: "30px auto" },
  loginIcon: { width: 62, height: 62, borderRadius: "50%", background: "#1c1917", border: "1px solid #d4a43755", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 18px" },
  loginTitle: { fontFamily: "'Cairo', sans-serif", fontSize: 20, fontWeight: 800, margin: "0 0 8px" },
  loginSub: { fontSize: 13, color: "#a8a29e", margin: "0 0 22px", lineHeight: 1.6 },
  loginError: { fontSize: 12.5, color: "#f87171", marginBottom: 4 },
  loginHint: { fontSize: 11.5, color: "#57534e", marginTop: 14 },
  logoutBtn: { fontSize: 12.5, fontWeight: 600, background: "#1c1917", border: "1px solid #292524", color: "#a8a29e", borderRadius: 8, padding: "7px 14px" },

  // Calc
  statGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(150px,1fr))", gap: 12 },
  stat: { background: "#1c1917", border: "1px solid #292524", borderRadius: 13, padding: 16 },
  statAccent: { border: "1px solid #d4a43755", background: "linear-gradient(135deg,#1c1917,#231f1c)" },
  statLabel: { fontSize: 12.5, color: "#a8a29e", marginBottom: 8 },
  statValue: { fontSize: 21, fontWeight: 800 },

  // Vision
  uploadBox: { width: "100%", padding: "32px", background: "#0c0a09", border: "2px dashed #44403c", borderRadius: 14, display: "flex", flexDirection: "column", alignItems: "center", gap: 8, color: "#d6d3d1", fontSize: 14.5, fontWeight: 600 },
  imgPreviewWrap: { position: "relative", marginBottom: 14 },
  imgPreview: { width: "100%", borderRadius: 12, maxHeight: 260, objectFit: "cover" },
  removeImg: { position: "absolute", top: 10, left: 10, width: 32, height: 32, borderRadius: "50%", background: "rgba(12,10,9,.8)", border: "1px solid #44403c", color: "#f5f5f4", display: "flex", alignItems: "center", justifyContent: "center" },
  analysisText: { fontSize: 14.5, lineHeight: 1.8, color: "#e7e5e4", whiteSpace: "pre-wrap" },

  // تبويبات / شارات
  tabBadge: { background: "#dc2626", color: "#fff", fontSize: 11, fontWeight: 700, borderRadius: 10, padding: "1px 7px", marginRight: 2 },

  // قوائم منسدلة متتالية
  selectRow: { display: "flex", gap: 10, flexWrap: "wrap" },
  selectCol: { flex: 1, minWidth: 130, display: "flex", flexDirection: "column", gap: 7 },

  // بطاقة عقار: مميّز + منطقة
  cardFeatured: { border: "1px solid #d4a43788", boxShadow: "0 0 0 1px #d4a43733" },
  featBadge: { position: "absolute", top: 8, left: 8, display: "flex", alignItems: "center", gap: 3, fontSize: 10.5, fontWeight: 700, background: "linear-gradient(135deg,#e9c46a,#d4a437)", color: "#0c0a09", borderRadius: 6, padding: "3px 7px" },
  cardRegion: { fontSize: 11, color: "#78716c", marginBottom: 6 },

  // نموذج الإضافة
  formHint: { fontSize: 12.5, color: "#a8a29e", margin: "-10px 0 16px", lineHeight: 1.6 },
  sectionLabel: { fontSize: 13, fontWeight: 700, color: "#d4a437", margin: "18px 0 10px", paddingBottom: 6, borderBottom: "1px solid #292524" },
  textarea: { width: "100%", background: "#0c0a09", border: "1px solid #292524", borderRadius: 10, padding: "11px 13px", color: "#f5f5f4", fontSize: 14, outline: "none", resize: "vertical", lineHeight: 1.7 },
  genBtn: { display: "flex", alignItems: "center", gap: 5, fontSize: 12, fontWeight: 600, background: "#1c1917", border: "1px solid #d4a43755", color: "#d4a437", borderRadius: 8, padding: "6px 10px" },

  // إقرار العمولة
  pledgeBox: { marginTop: 18, background: "linear-gradient(135deg,#1c1917,#231f1c)", border: "1px solid #d4a43744", borderRadius: 14, padding: 16 },
  pledgeHead: { display: "flex", alignItems: "center", gap: 8, fontSize: 14.5, fontWeight: 800, marginBottom: 10 },
  pledgeBody: { fontSize: 13, color: "#d6d3d1", lineHeight: 1.9 },
  pledgeCalc: { display: "flex", justifyContent: "space-between", alignItems: "center", background: "#0c0a09", border: "1px solid #292524", borderRadius: 10, padding: "11px 13px", margin: "13px 0" },
  pledgeCalcLabel: { fontSize: 12.5, color: "#a8a29e" },
  pledgeCalcVal: { fontSize: 18, fontWeight: 800, color: "#d4a437" },
  pledgeCalcMuted: { fontSize: 12, color: "#78716c", textAlign: "center", padding: "11px 0", margin: "13px 0", background: "#0c0a09", borderRadius: 10, border: "1px dashed #44403c" },
  agreeRow: { display: "flex", alignItems: "flex-start", gap: 10, fontSize: 13, color: "#e7e5e4", lineHeight: 1.6, cursor: "pointer" },
  checkbox: { width: 22, height: 22, flexShrink: 0, borderRadius: 6, border: "1.5px solid #57534e", background: "#0c0a09", display: "flex", alignItems: "center", justifyContent: "center", marginTop: 1 },
  checkboxOn: { background: "linear-gradient(135deg,#e9c46a,#d4a437)", border: "1.5px solid #d4a437" },

  // وسائل الدفع
  payGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(120px,1fr))", gap: 9 },
  payOption: { display: "flex", alignItems: "center", gap: 8, background: "#0c0a09", border: "1px solid #292524", borderRadius: 10, padding: "11px 12px", color: "#d6d3d1", fontSize: 13, fontWeight: 600 },
  payOptionOn: { border: "1px solid #d4a437", background: "linear-gradient(135deg,#1c1917,#231f1c)", color: "#f5f5f4" },
  payIcon: { fontSize: 17 },

  // الحسابات البنكية
  banksWrap: { marginTop: 14, display: "flex", flexDirection: "column", gap: 10 },
  banksTitle: { fontSize: 13, fontWeight: 700, color: "#d4a437", lineHeight: 1.6 },
  bankCard: { background: "#0c0a09", border: "1px solid #292524", borderRadius: 12, padding: 14 },
  bankName: { fontSize: 14, fontWeight: 700, marginBottom: 4 },
  bankHolder: { fontSize: 12, color: "#a8a29e", marginBottom: 10 },
  bankIbanRow: { display: "flex", alignItems: "center", gap: 8, background: "#1c1917", border: "1px solid #292524", borderRadius: 9, padding: "9px 11px" },
  bankIban: { flex: 1, fontSize: 13.5, fontWeight: 600, letterSpacing: ".5px", fontFamily: "monospace", color: "#f5f5f4", overflowWrap: "anywhere" },
  copyBtn: { flexShrink: 0, display: "flex", alignItems: "center", gap: 4, fontSize: 12.5, fontWeight: 700, background: "#292524", border: "1px solid #44403c", color: "#d6d3d1", borderRadius: 7, padding: "6px 12px" },
  copyBtnOn: { background: "linear-gradient(135deg,#4ade80,#16a34a)", color: "#0c0a09", border: "1px solid #16a34a" },
  banksNote: { fontSize: 12, color: "#78716c", lineHeight: 1.7, marginTop: 2 },
  validHint: { fontSize: 12.5, color: "#f87171", textAlign: "center", marginTop: 10 },

  // عمولة في الأدمن
  adminRowCommission: { fontSize: 12, color: "#d4a437", marginBottom: 5, display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" },
  adminAgreedTag: { fontSize: 11, color: "#4ade80", background: "rgba(22,163,74,.12)", borderRadius: 5, padding: "2px 7px" },

  // شاشة النجاح
  successCard: { background: "linear-gradient(135deg,#1c1917,#231f1c)", border: "1px solid #d4a43733", borderRadius: 16, padding: "36px 24px", textAlign: "center", maxWidth: 440, margin: "20px auto" },
  successIcon: { width: 60, height: 60, borderRadius: "50%", background: "linear-gradient(135deg,#4ade80,#16a34a)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 18px" },
  successTitle: { fontFamily: "'Cairo', sans-serif", fontSize: 21, fontWeight: 800, margin: "0 0 10px" },
  successText: { fontSize: 14, color: "#a8a29e", lineHeight: 1.7, margin: "0 0 22px" },

  // لوحة الأدمن
  adminHead: { display: "flex", alignItems: "center", gap: 10, marginBottom: 16 },
  adminStats: { display: "flex", gap: 10, marginBottom: 20 },
  adminStat: { flex: 1, background: "#1c1917", border: "1px solid #292524", borderRadius: 12, padding: "14px 10px", textAlign: "center" },
  adminStatOn: { border: "1px solid #d4a437", background: "linear-gradient(135deg,#1c1917,#231f1c)" },
  adminStatNum: { fontSize: 24, fontWeight: 800, marginBottom: 4 },
  adminStatLabel: { fontSize: 12, color: "#a8a29e", display: "flex", alignItems: "center", justifyContent: "center", gap: 4 },
  adminList: { display: "flex", flexDirection: "column", gap: 11 },
  adminRow: { display: "flex", gap: 12, background: "#1c1917", border: "1px solid #292524", borderRadius: 13, padding: 13 },
  adminRowImg: { width: 48, height: 48, borderRadius: 9, background: "#231f1c", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, flexShrink: 0 },
  adminRowBody: { flex: 1, minWidth: 0 },
  adminRowTop: { display: "flex", alignItems: "center", gap: 6, marginBottom: 4 },
  adminRowTitle: { fontSize: 14.5, fontWeight: 700 },
  adminRowMeta: { fontSize: 12.5, color: "#a8a29e", marginBottom: 5, lineHeight: 1.5 },
  adminRowDesc: { fontSize: 12.5, color: "#d6d3d1", lineHeight: 1.6, marginBottom: 4 },
  adminRowFeat: { fontSize: 11.5, color: "#78716c" },
  adminActions: { display: "flex", flexDirection: "column", gap: 6, flexShrink: 0 },
  actBtn: { width: 34, height: 34, borderRadius: 8, border: "1px solid #292524", background: "#0c0a09", color: "#d6d3d1", display: "flex", alignItems: "center", justifyContent: "center" },
  actApprove: { borderColor: "#16a34a55", color: "#4ade80" },
  actReject: { borderColor: "#dc262655", color: "#f87171" },
  actStar: { borderColor: "#44403c", color: "#a8a29e" },
  actStarOn: { background: "linear-gradient(135deg,#e9c46a,#d4a437)", color: "#0c0a09", borderColor: "#d4a437" },
  actDelete: { borderColor: "#44403c", color: "#78716c" },
};
