# Kamus Samawa — Indonesia

Aplikasi kamus digital bahasa Samawa (Sumbawa)–Indonesia berbasis Next.js App Router (static export) yang aktif di [kamussumbawa.waliyulardy.id](https://kamussumbawa.waliyulardy.id/).

## Fitur Utama

- **Leksikon dua arah** (`Samawa ↔ Indonesia`) untuk 3.105 lema + 942 sublema, pencarian tidak peka aksen/apostrof (`balé` = `bale`, `do'` = `do`), tombol sisip karakter khusus (`é`, `ě`, `ó`, `'`), filter huruf & kelas kata, serta sinkronisasi state ke URL (`?q=`, `?mode=`, `?huruf=`, `?pos=`, `?kata=`, `?tab=`).
- **Halaman statis per kata** (`/kata/[slug]`) yang di-prerender via `generateStaticParams` lengkap dengan metadata Open Graph, canonical URL, dan JSON-LD (`DefinedTerm` & `BreadcrumbList`).
- **Flashcard Kuis** interaktif dua arah (`Samawa → ID` dan `ID → Samawa`) dengan pelacakan skor dan rentetan.
- **Tersimpan** berbasis `localStorage` dengan kunci `slug` (aman terhadap perubahan urutan/koreksi data).
- **Tata Fonologi & Dialek** dan **Tentang** dengan tautan sumber resmi PDF Kemendikdasmen.
- **PWA offline-ready** dengan precache aset build otomatis (`scripts/generate-sw.mjs`) dan tema terang/gelap berornamen tenun Sumbawa (*Kemang Setange*, *Lonto Engal*, *Pusuk Rebong*).

## Struktur Penting

- `data/kamus_samawa_lengkap.json` — korpus 3.105 lema dari *Kamus Samawa–Indonesia* (Kantor Bahasa).
- `lib/dictionary.ts` — pengindeksan data, `slugify`, pencarian berbobot, highlight, dan statistik korpus.
- `app/page.tsx` & `components/KamusApp.tsx` — antarmuka utama (Leksikon, Kuis, Tersimpan, Fonologi, Tentang).
- `app/kata/[slug]/page.tsx` — halaman detail statis per lema.
- `scripts/generate-seo.mjs` — generator `public/sitemap.xml` & `public/robots.txt` (`prebuild`).
- `scripts/generate-sw.mjs` — generator precache aset & hash cache untuk `out/sw.js` (`postbuild`).
- `tests/dictionary.test.mjs` — unit test fungsi murni & validasi integritas data kamus.

## Pengembangan Lokal

Project ini menggunakan **Yarn** (`yarn.lock` di-commit) dan Node.js `>=20`.

```bash
yarn install
yarn dev       # http://localhost:3000 (menggunakan .next-dev/)
yarn test      # unit test & validasi data
yarn build     # static export ke out/ + sitemap + service worker precache
```
