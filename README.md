# عقار AI

منصة عقارية ذكية (React + Vite + Vercel + Supabase + Claude).

## التشغيل محليًا
```bash
cp .env.example .env   # ضع مفتاح ANTHROPIC_API_KEY
npm install
npm run dev
```

## متغيرات البيئة على Vercel
| الاسم | أين يُستخدم |
|---|---|
| `ANTHROPIC_API_KEY` | الخادم فقط (`api/claude.js`) |
| `VITE_SUPABASE_URL` | الواجهة |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | الواجهة (مفتاح عام آمن، الحماية عبر RLS) |

## قاعدة البيانات
- `supabase/migrations/` — الجداول وسياسات الأمان.
- `supabase/seed.sql` — العقارات التجريبية والحسابات البنكية. **احذف العقارات التجريبية قبل الإطلاق.**

## إضافة مشرف
1. Supabase ← Authentication ← Add user (بريد وكلمة مرور).
2. في SQL Editor:
```sql
insert into public.admins (user_id) select id from auth.users where email = 'البريد@example.com';
```
