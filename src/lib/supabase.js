import { createClient } from "@supabase/supabase-js";

// مفاتيح Supabase العامة (publishable) — آمنة للواجهة، والحماية تتم عبر سياسات RLS في قاعدة البيانات.
const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

if (!url || !key) {
  console.error("VITE_SUPABASE_URL و VITE_SUPABASE_PUBLISHABLE_KEY غير مضبوطين. راجع ملف .env.example");
}

export const supabase = createClient(url, key);

// تحويل صف قاعدة البيانات (snake_case) إلى شكل الواجهة
export function fromRow(r) {
  return {
    id: r.id, region: r.region, city: r.city, district: r.district,
    type: r.type, listing: r.listing, price: Number(r.price),
    area: r.area != null ? Number(r.area) : 0, age: r.age ?? 0,
    beds: r.beds ?? 0, baths: r.baths ?? 0,
    rentYearly: r.rent_yearly != null ? Number(r.rent_yearly) : 0,
    features: r.features || [], phone: r.phone || "", desc: r.description || "",
    img: r.img || "🏢", status: r.status, featured: r.featured,
    commission: r.commission != null ? Number(r.commission) : 0,
    payMethod: r.pay_method || "", agreed: r.agreed, createdAt: r.created_at,
  };
}

// تحويل إعلان من الواجهة إلى صف قاعدة البيانات
export function toRow(p) {
  return {
    region: p.region, city: p.city, district: p.district, type: p.type,
    listing: p.listing, price: p.price, area: p.area, age: p.age,
    beds: p.beds, baths: p.baths, rent_yearly: p.rentYearly,
    features: p.features || [], phone: p.phone, description: p.desc,
    img: p.img, status: p.status, featured: p.featured,
    commission: p.commission, pay_method: p.payMethod, agreed: p.agreed,
  };
}
