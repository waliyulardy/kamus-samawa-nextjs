# Kamus Samawa — Next.js (starter)

Struktur awal Kamus Samawa di Next.js (App Router, static export).
Situs live yang sekarang di https://kamussumbawa.waliyulardy.id/ **tetap jalan**
dari file HTML statis — project ini dibangun terpisah, dan baru ditukar
kalau sudah dites.

## Isi

- `data/kamus_samawa_lengkap.json` — data asli, 3.105 lema dari
  Kamus Samawa–Indonesia terbitan Kantor Bahasa. Ini sumber data
  satu-satunya; jangan ganti dengan data contoh.
- `lib/dictionary.ts` — pemuatan data, slug per kata, pencarian
  tidak peka aksen/apostrof (`balé` = `bale`, `do` / `do'` / `do’` ketemu).
- `app/page.tsx` — halaman utama: pencarian dua arah Samawa ↔ Indonesia
  + filter kelas kata.
- `app/kata/[slug]/page.tsx` — satu halaman statis per kata
  (`/kata/do`), lengkap dengan metadata Open Graph per kata.
  Dibangun lewat `generateStaticParams` dari 3.105 lema.
- `app/layout.tsx` — metadata situs, termasuk `og:image`
  `kamus-samawa-share.jpg`.
- `public/kamus-samawa-share.jpg` — gambar meta/share.
- `next.config.mjs` — `output: 'export'`, jadi hasil build adalah
  HTML statis, bisa di-deploy ke Vercel seperti sekarang.

## Yang belum dipindah dari versi HTML

Tab Flashcard Kuis, Tersimpan, dan Tata Fonologi & Dialek belum
dipindah — itu fase berikutnya, setelah struktur ini jalan.
Tersimpan di versi baru sebaiknya memakai `localStorage` supaya
tetap tersimpan setelah reload (di versi HTML sekarang hanya
tersimpan selama halaman dibuka).

## Jalankan lokal

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # hasil di folder out/
```

## Deploy ke Vercel

Buat project Vercel baru dari repo ini (atau `vercel deploy` dari
folder ini), lalu tambah domain `kamussumbawa.waliyulardy.id` di
project baru itu — Vercel akan menampilkan CNAME persis untuk
project tersebut, lalu ubah CNAME `kamussumbawa` di Hostinger
ke nilai itu. Jangan ubah DNS sebelum project baru siap dites
di URL `.vercel.app`-nya.
