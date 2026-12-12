// صور عقار AI — مولّدة خصيصًا بـ Higgsfield (GPT Image 2.6)
const CDN = "https://d8j0ntlcm91z4.cloudfront.net/user_3LzQgPp29Zv3eOrMyj7YLNEvbUR/";
const full = (name) => `${CDN}${name}.jpeg`;
const thumb = (name) => `${CDN}${name}_min.webp`;

export const HERO_IMG = full("hf_20261212_013309_82f6223c-226b-4695-b065-c594e9fae61c");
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

// صورة مصغّرة خفيفة لكل نوع عقار (للبطاقات)
export function typeImage(type, size = "thumb") {
  const f = TYPE_FILES[type] || TYPE_FILES["شقة"];
  return size === "full" ? full(f) : thumb(f);
}

export const TYPE_GALLERY = Object.keys(TYPE_FILES);
