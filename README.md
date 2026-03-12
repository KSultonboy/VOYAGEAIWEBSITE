# Voyage AI Website (Next.js) + Admin Panel

Bu papka Next.js asosidagi professional marketing website va mobil ilova uchun qayta yig'ilgan admin panelni o'z ichiga oladi.

## Tuzilma

- `app/page.jsx` - landing page
- `app/admin/page.jsx` - admin panel route
- `components/landing-page.jsx` - landing UI
- `components/admin/admin-panel-client.jsx` - admin UI
- `app/api/admin/*` - admin auth + backend proxy API route'lari
- `lib/admin-*` - auth va backend proxy helperlar
- `public/*` - website rasm/iconlar

## O'rnatish

```powershell
cd "d:\ONGOINGPROJECTS\VOYAGEAI NEW\website"
npm install
```

## Sozlash

`.env.example` asosida `.env` yarating:

- `ADMIN_USERNAME`
- `ADMIN_PASSWORD` (plain yoki bcrypt hash)
- `SESSION_SECRET`
- `BACKEND_BASE_URL` - asosiy backend manzili (`http://localhost:4000`)
- `ADMIN_SERVICE_SECRET` - backend signed admin so'rovlari uchun umumiy secret (backend bilan bir xil bo'lishi shart)
- `ADMIN_API_TOKEN` - eski backend container ishlayotgan bo'lsa token-based admin auth uchun (default: `voyageai-admin-api-token`)

## Ishga tushirish

Development:

```powershell
npm run dev
```

Cache ni tozalab toza start qilish kerak bo'lsa:

```powershell
npm run dev:fresh
```

Production:

```powershell
npm run build
npm start
```

Default URL: `http://localhost:4173`

Admin panel: `http://localhost:4173/admin`

## Admin funksiyalar

- Login / Logout auth (cookie session)
- Overview: mobile app stats, monitoring va launch readiness
- Geography: country/region boshqaruvi
- Places management + coverage summary
- Services management + category health
- Users ro'yxati, status boshqaruvi va usage summary
- Barcha CRUD amallar backend orqali PostgreSQL ga yoziladi (single source of truth)
