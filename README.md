# عقار AI

منصة عقارية ذكية (React + Vite + Vercel + Supabase + Claude).

## التشغيل محليًا
```bash
cp .env.example .env   # ضع مفتاح ANTHROPIC_API_KEY
npm install
npm run dev
```

## النشر
مشروع Vercel باسم `aqar-ai` مربوط بهذا المستودع: كل دفع إلى `main` يُنشر تلقائيًا.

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
1. أضف البريد إلى قائمة المشرفين (SQL Editor):
```sql
insert into private.admin_emails values ('البريد@example.com');
```
2. Supabase ← Authentication ← Users ← Add user (نفس البريد + كلمة مرور، مع Auto Confirm).
   يُمنح الحساب صلاحية الإدارة تلقائيًا.
