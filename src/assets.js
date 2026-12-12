// صور عقار AI — مولّدة خصيصًا بـ Higgsfield (GPT Image 2.6)
const CDN = "https://d8j0ntlcm91z4.cloudfront.net/user_3LzQgPp29Zv3eOrMyj7YLNEvbUR/";
const full = (name) => `${CDN}${name}.jpeg`;
const thumb = (name) => `${CDN}${name}_min.webp`;

export const HERO_IMG = full("hf_20261212_013309_82f6223c-226b-4695-b065-c594e9fae61c");
export const PLAN_IMG = full("hf_20261212_120856_f1f0c963-0182-44e2-8283-0087ea13912d");
export const KEY_IMG = full("hf_20261212_120854_9497462b-892c-43f5-8eda-0643ca7ec0ba");
export const HERO_THUMB = thumb("hf_20261212_013309_82f6223c-226b-4695-b065-c594e9fae61c");

const TYPE_FILES = {
  "شقة": "hf_20261212_013311_9d631c8a-6923-4807-80f3-ceb5e36259e2",
  "فيلا": "hf_20261212_013310_34e20dbc-5850-498d-bcb5-e09929a2a015",
  "أرض": "hf_20261212_013313_c25bbe10-ec8e-45cc-aba7-d4d91f1175e7",
  "دور": "hf_20261212_013312_0ed2db48-7bad-4c74-a70d-ed5b74e21d7b",
  "عمارة": "hf_20261212_013313_da95ace3-c7fe-48d9-8197-c3598cd73c7e",
  "استراحة": "hf_20261212_013310_49056025-55c9-4295-b753-cea29b5f3e14",
  "محل تجاري": "hf_20261212_013311_73157f06-5b3a-4c3a-bc2c-356db5abb3d3",
  "مكتب": "hf_20261212_013312_12496efe-bcde-493d-8f45-274af9318325",
  "مستودع": "hf_20261212_013312_8b1db906-2817-42da-942a-c1e786e92e3e",
};

// صور إضافية لأكثر الأنواع شيوعًا حتى لا تتكرر نفس الصورة في البطاقات
const TYPE_VARIANTS = {
  "فيلا": ["hf_20261212_013951_fbe04374-7fe6-449c-81eb-4bea5c21ff32", "hf_20261212_013952_5f5230ec-4a21-4966-b1d4-a2b3bd40e9d6", "hf_20261212_013951_617ac558-b366-4293-825a-17e1c6abc0b8"],
  "شقة": ["hf_20261212_013950_bb05ba15-cf57-475d-ac83-c50a979b58a0", "hf_20261212_013952_2719c1e0-db64-42e8-bc2b-bf0ecb554177", "hf_20261212_013950_32c82c74-a325-4fcf-b3fe-1ebc156d67b4"],
  "أرض": ["hf_20261212_013952_30abe246-fa3d-42d4-bea4-72756bcf3a7c", "hf_20261212_013952_951daa48-da58-476a-8203-5f5cbb968d4e"],
  "دور": ["hf_20261212_013950_e44306dd-cdce-4ea0-872f-733f0bc24a58"],
};

function hash(v) {
  const str = String(v ?? "");
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
  return h;
}

// صورة نوع العقار. seed (مثل رقم الإعلان) يختار صورة ثابتة من البدائل
export function typeImage(type, size = "thumb", seed) {
  const main = TYPE_FILES[type] || TYPE_FILES["شقة"];
  const pool = [main, ...(TYPE_VARIANTS[type] || [])];
  const f = seed == null ? main : pool[hash(seed) % pool.length];
  return size === "full" ? full(f) : thumb(f);
}

export const TYPE_GALLERY = Object.keys(TYPE_FILES);
