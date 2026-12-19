# Website Motion Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Menambahkan motion teks dan elemen yang elegan tanpa mengorbankan performa, keterbacaan, atau preferensi reduced-motion.

**Architecture:** Reusable client components di `motion-primitives.tsx` mengelola reveal, counting, spring, dan text morph. CSS global mengelola keyframes, delay, dan fallback reduced-motion. Komponen server menaruh wrapper motion pada area yang sudah ada tanpa mengubah alur data atau formulir.

**Tech Stack:** Next.js App Router, React 19, TypeScript, CSS global.

**Spec:** `docs/superpowers/specs/2026-12-19-website-motion.md`

## Global Constraints

- Tanpa dependensi animasi baru.
- Semua motion menghormati `prefers-reduced-motion`.
- Tidak mengubah copy atau logic bisnis.
- Durasi tetap ringkas dan jarang berulang.
- Hasil harus lolos typecheck dan build Next.js.

## Review Focus

- `prefers-reduced-motion: reduce`: semua motion harus langsung selesai; verifikasi CSS dan komponen.
- Mobile dengan layar sempit: mask dan letter wave tidak membuat overflow atau memotong judul.
- Server rendering: komponen motion tetap aman pada App Router.
- Status berubah: Text Morph tidak menyisakan teks acak atau stale state.
- Build dan typecheck: komponen client tidak membawa API browser sebelum mount.

---

### Task 1: Motion Components

**Files:**
- Modify: `src/components/motion-primitives.tsx`
- Modify: `src/app/globals.css`
- Test: `npm run typecheck`

- [ ] Step 1: Tambahkan komponen `LetterWave` yang membagi teks menjadi karakter dengan stagger CSS.
- [ ] Step 2: Tambahkan komponen `TextMorph` yang melakukan transisi aman dengan fallback reduced-motion.
- [ ] Step 3: Perluas `Reveal` agar mendukung mode `blur` dan `mask` tanpa mengubah API existing.
- [ ] Step 4: Tambahkan class CSS untuk tracking, highlighter wipe, blur-in, spring pop, mask reveal, dan letter wave.
- [ ] Step 5: Jalankan `npm run typecheck` dan pastikan tidak ada error.

### Task 2: Public Homepage

**Files:**
- Modify: `src/app/page.tsx`
- Modify: `src/app/globals.css`

- [ ] Step 1: Bungkus hero title dengan mode mask reveal dan beri `LetterWave` pada frasa accent.
- [ ] Step 2: Tambahkan highlighter wipe pada frasa accent hero.
- [ ] Step 3: Pastikan status badge memakai spring pop singkat saat dimuat.
- [ ] Step 4: Pertahankan `CountUp` pada statistik; beri spring pop final pada angka lewat CSS.
- [ ] Step 5: Terapkan tracking halus pada eyebrow dan fade/blur pada section headings.
- [ ] Step 6: Jalankan build dan pastikan `/` berhasil dirender.

### Task 3: Applicant and Admin Portal

**Files:**
- Modify: `src/app/akun/page.tsx`
- Modify: `src/components/applicant-status-sync.tsx`
- Modify: `src/app/admin/page.tsx`
- Modify: `src/app/globals.css`

- [ ] Step 1: Tambahkan TextMorph pada status pendaftar ketika label status berubah.
- [ ] Step 2: Terapkan blur-in ringan pada banner status dan ringkasan kelengkapan.
- [ ] Step 3: Pastikan KPI dashboard memakai CountUp atau angka existing yang tidak mengganti layout.
- [ ] Step 4: Terapkan spring pop ringan pada filter aktif dan badge status.
- [ ] Step 5: Batasi motion pada daftar panjang agar tidak memengaruhi performa.
- [ ] Step 6: Jalankan typecheck dan build.

### Task 4: Reduced Motion & Final Verification

**Files:**
- Modify: `src/app/globals.css`
- Verification only

- [ ] Step 1: Pastikan rule reduced-motion mematikan keyframe, parallax, dan delay visual.
- [ ] Step 2: Jalankan `npm run typecheck`.
- [ ] Step 3: Jalankan `npm run build`.
- [ ] Step 4: Jalankan server production atau development dan buka `/`, `/masuk`, `/akun`, dan `/admin`.
- [ ] Step 5: Konfirmasi tidak ada overflow horizontal, teks tetap terbaca, dan animasi selesai singkat.
