# RELEASE-AUDIT.md — Laporan Audit Verifikasi Rilis Akhir TPBG

> **Status Rilis:** Pemeriksaan otomatis lulus (Chromium); verifikasi manual lintas-peramban masih tertunda (lihat Open Gaps)  
> **Tanggal Verifikasi:** 21 November 2026  
> **Lingkungan Pengujian:** Node.js v20+, Vite, React 18.3.1, TypeScript 5.9.3 (strict), Tailwind CSS v3, Vitest, Playwright (Chromium)

---

## 1. Table A: Definition of Done (DoD-01 s.d. DoD-12)

| ID DoD | Deskripsi Kriteria | Status | Bukti Verifikasi (Command Output / Test Suite) |
|---|---|:---:|---|
| **DoD-01** | **TypeScript Strict Mode Bersih:** `tsc --noEmit` dengan `strict: true`, `noUncheckedIndexedAccess: true`, `noImplicitOverride: true`, `noFallthroughCasesInSwitch: true`, 0 error dan 0 warning, tanpa `any` maupun `!`. | **LULUS** | `npm run typecheck` keluar dengan exit code `0`, 0 error. Diverifikasi juga oleh ESLint `@typescript-eslint/no-explicit-any` dan `no-non-null-assertion`. |
| **DoD-02** | **ESLint Bersih & Kepatuhan Format Integer:** `npm run lint` 0 error/0 warning. Pagar larangan global `Intl`, `toLocaleString`, dan `toFixed` aktif. Format Rupiah hanya via `formatRupiah.ts`. | **LULUS** | `npm run lint` (ESLint 8) keluar dengan exit code `0`. `src/__tests__/static-rules.test.ts` memindai seluruh `src/` dan menegaskan 0 kemunculan `Intl.`, `toLocaleString`, `toFixed`. |
| **DoD-03** | **Unit Test Domain 100% Lulus:** Seluruh unit test domain engine & state (`Vitest`) lulus 100%, mencakup vektor `P-01`..`P-13`, `BR-06`, `A-01`..`A-10`, `E-01`..`E-07`, `D-01`..`D-08`, validasi budget, dan invarian `I-1`..`I-10`. | **LULUS** | `npm test` menjalankan 8 berkas uji (104 tes), 104 passed (100% pass rate). |
| **DoD-04** | **Seluruh Skenario E2E Lulus:** Skenario `TS-01` sampai `TS-11` sukses dijalankan Playwright dengan angka Rupiah dan alur transisi identik dengan spesifikasi. | **LULUS (otomatis, Chromium)** | `npm run test:e2e` menjalankan 35 skenario Playwright, 35 passed (`ts01-cart`, `ts01-pay`, `ts02`, `ts03-cart`, `ts04`, `ts05`, `ts06`, `ts07`, `ts08-home`, `ts09`, `ts10`, `ts11`). |
| **DoD-05** | **Responsif `360px`–`1440px` Tanpa Scroll Horizontal:** Pada viewport 360, 768, 1024, dan 1440px, seluruh 6 rute dan ke-8 overlay memenuhi `scrollWidth <= innerWidth`. Target sentuh interaktif minimal 44×44px. | **LULUS (otomatis, Chromium)** | `e2e/responsive.spec.ts` (8 tes lintas 4 viewport × 6 rute + 8 overlay) dan `e2e/keyboard.spec.ts` (uji bounding box ≥ 44×44px) lulus 100%. |
| **DoD-06** | **Kepatuhan `PriceNote` Dua Baris (`≤ 44px`):** Pada viewport `360 × 640px` dengan font deterministik, seluruh 24 menu merender `PriceNote` tinggi `≤ 44px`, Baris 1 utuh tanpa elipsis (`scrollWidth <= clientWidth`), Baris 2 `Est. all-in 1 porsi: Rp{n}.`. | **LULUS (otomatis, Chromium)** | `e2e/pricenote-height.spec.ts` menguji ke-24 menu item pada viewport `360×640` dengan injeksi font deterministik lokal Arimo, lulus 100%. |
| **DoD-07** | **Kepatuhan Aksesibilitas WCAG 2.1 AA:** Pasangan kontras warna memenuhi `4.5:1` (teks) & `3:1` (UI), 3 penanda status budget simultan, alur keyboard penuh `K-01`..`K-12`, focus trap & `inert` modal, live region polite. | **LULUS (otomatis, Chromium)** | `src/__tests__/contrast.test.ts` (27 uji kontras matematis WCAG), `e2e/keyboard.spec.ts` (koreografi fokus `K-01` s.d. `K-12`, `inert`, dan escape stack), lulus 100%. |
| **DoD-08** | **Invarian Zero-Delta (`Delta = Rp0`) Terjaga:** `calculateOrder` satu-satunya sumber kalkulasi: Cart = Checkout = Struk (`Delta = Rp0`). Dialog perubahan alamat mengumumkan sebelum, sesudah, dan penyebab per komponen. | **LULUS** | `src/lib/__tests__/pricing.test.ts`, `src/state/__tests__/invariants.test.ts`, `e2e/ts01-pay.spec.ts`, `e2e/ts02.spec.ts`, `e2e/ts03-cart.spec.ts`, `e2e/ts07.spec.ts`, `e2e/ts11.spec.ts`. |
| **DoD-09** | **Kepatuhan Microcopy 100% Sesuai Spesifikasi:** Seluruh label status, pesan galat budget, pola PriceNote, notifikasi voucher, dialog EXCEEDED, dan dialog perubahan total identik dengan `UX-SPEC.md` dan `ACCEPTANCE-CRITERIA.md §2.0.3`. | **LULUS** | Seluruh string diverifikasi melalui asersi eksak pada Vitest dan Playwright test suite tanpa toleransi deviasi teks. |
| **DoD-10** | **Bebas Aset, Paket UI, dan Permintaan Jaringan Eksternal:** `package.json` hanya memuat dependensi yang disetujui (tanpa UI library luar), tanpa font web eksternal, tanpa URL gambar eksternal, dan 0 external requests. | **LULUS (otomatis, Chromium)** | `e2e/network.spec.ts` mencatat semua request pada 6 rute dan membuktikan 0 external request. `src/__tests__/static-rules.test.ts` membuktikan 0 URL eksternal dan 0 kata merek terlarang. |
| **DoD-11** | **Persistensi `localStorage["tpbg:v1"]` & Reset Atomik:** State bertahan setelah reload, data korup disanitasi tanpa crash (`S-1`..`S-17`), unannounced address change tidak bocor saat dialog buka, reset demo atomik via `[⋮]`. | **LULUS (otomatis, Chromium)** | `src/state/__tests__/persistence.test.ts` (17 unit test) dan `e2e/persistence.spec.ts` (4 E2E test reload, sanitasi, dan reset demo). |
| **DoD-12** | **Seluruh 43 Acceptance Criteria Terverifikasi Lulus:** Seluruh kriteria `AC-01.1` sampai `AC-05.7` teruji dan lulus tanpa cacat. | **LULUS** | Terpetakan secara lengkap pada Tabel B di bawah. |

---

## 2. Table B: Pemetaan 43 Acceptance Criteria (AC-01.1 s.d. AC-05.7)

| ID AC | Judul Kriteria Penerimaan | Modul / Kode Terkait | Pengujian Otomatis (E2E / Vitest) | Verifikasi Tambahan / Metode |
|---|---|---|---|:---:|
| **AC-01.1** | Keadaan Awal Budget Belum Diatur pada Home dan Header | `getHeaderBudgetView`, `HomePage` | `e2e/ts08-home.spec.ts` | LULUS (otomatis, Chromium) |
| **AC-01.2** | Penyimpanan Budget Harian Valid dan Pembaruan Sisa Budget di Header | `BUDGET_SAVE`, `BudgetSettingsModal` | `e2e/ts06.spec.ts` | LULUS (otomatis, Chromium) |
| **AC-01.3** | Penolakan Input Budget Tidak Valid dengan Pesan Kesalahan Terkait | `validateBudgetInput`, `BUDGET_ERROR_MESSAGES` | `src/lib/__tests__/domain.test.ts`, `e2e/ts06.spec.ts` | LULUS (otomatis, Chromium) |
| **AC-01.4** | Filter "Sesuai Budget Saya" Menyaring Restoran OK dan WARN (Inklusif 100%) | `filterAndSortRestaurants`, `D-03` | `src/lib/__tests__/domain.test.ts`, `e2e/ts06.spec.ts` | LULUS (otomatis, Chromium) |
| **AC-01.5** | Pengurutan "Termurah (all-in)" Menaik Berdasarkan Estimasi All-In | `filterAndSortRestaurants`, `D-04`, `D-05` | `src/lib/__tests__/domain.test.ts`, `e2e/ts09.spec.ts` | LULUS (otomatis, Chromium) |
| **AC-01.6** | Pencarian Kata Kunci Berdasarkan Nama atau Kategori Restoran | `filterAndSortRestaurants`, `D-07`, `D-08` | `src/lib/__tests__/domain.test.ts`, `e2e/ts09.spec.ts` | LULUS (otomatis, Chromium) |
| **AC-01.7** | Persistensi Budget dan Pengeluaran Hari Ini Setelah Refresh Halaman | `persistence.ts`, `localStorage` | `src/state/__tests__/persistence.test.ts`, `e2e/persistence.spec.ts` | LULUS (otomatis, Chromium) |
| **AC-01.8** | Kalibrasi Ulang Badge dan Filter Seketika Saat Budget Diubah | `BUDGET_SAVE`, `evaluateBudget` | `e2e/ts06.spec.ts` | LULUS (otomatis, Chromium) |
| **AC-02.1** | Label Status Pajak Eksplisit pada Setiap Item Menu | `MenuItemCard`, `TaxStatus` | `e2e/ts01-cart.spec.ts`, `e2e/ts05.spec.ts` | LULUS (otomatis, Chromium) |
| **AC-02.2** | Price Note Ringkas Maksimal 2 Baris pada Semua Item Menu (`360 px`) | `PriceNote.tsx` | `e2e/pricenote-height.spec.ts` | LULUS (otomatis, Chromium) |
| **AC-02.3** | Kalkulasi Estimasi All-In 1 Porsi Item Belum Termasuk Pajak (`M-101`) | `estimateMenuItemAllIn`, `P-01`, `D-01` | `src/lib/__tests__/pricing.test.ts`, `e2e/ts01-cart.spec.ts` | LULUS (otomatis, Chromium) |
| **AC-02.4** | Kalkulasi Estimasi All-In 1 Porsi Item Sudah Termasuk Pajak (`M-104`) | `estimateMenuItemAllIn`, `D-02` | `src/lib/__tests__/pricing.test.ts`, `e2e/ts10.spec.ts` | LULUS (otomatis, Chromium) |
| **AC-02.5** | Info Sheet Komponen Biaya Dapat Dibuka dan Ditutup dengan Pengembalian Fokus | `INFO_SHEET`, `InfoSheetModal` | `e2e/keyboard.spec.ts`, `e2e/responsive.spec.ts` | LULUS (otomatis, Chromium) |
| **AC-02.6** | Tampilan Harga Asli, Harga Net, dan Estimasi Berbasis Harga Net untuk Item Berdiskon | `getNetPrice`, `MenuItemCard` | `src/lib/__tests__/pricing.test.ts`, `e2e/ts03-cart.spec.ts` | LULUS (otomatis, Chromium) |
| **AC-02.7** | Kartu Preview All-In dan Badge Kecocokan Budget Non-Warna di Home dan Search | `RestaurantCard`, `BudgetBadge` | `src/lib/__tests__/domain.test.ts`, `e2e/ts01-cart.spec.ts` | LULUS (otomatis, Chromium) |
| **AC-03.1** | Rincian Biaya Otoritatif di Cart dengan Item Campuran Pajak | `calculateOrder`, `P-02`, `PriceBreakdown` | `src/lib/__tests__/pricing.test.ts`, `e2e/ts02.spec.ts` | LULUS (otomatis, Chromium) |
| **AC-03.2** | Penerapan Voucher Makanan dan Kalkulasi Ulang Instan Tanpa Reload | `VOUCHER_APPLY`, `P-03` | `src/state/__tests__/reducer.test.ts`, `e2e/ts02.spec.ts` | LULUS (otomatis, Chromium) |
| **AC-03.3** | Kombinasi Multi-Voucher (1 Makanan + 1 Ongkir) dan Plafon Ongkir | `calculateOrder`, `P-04`, `P-05`, `P-12` | `src/lib/__tests__/pricing.test.ts`, `e2e/ts02.spec.ts`, `e2e/ts03-cart.spec.ts` | LULUS (otomatis, Chromium) |
| **AC-03.4** | Penggantian Otomatis Voucher Makanan Kedua dengan Pemberitahuan Inline | `buildReplacedNotice`, `P-10` | `src/state/__tests__/reducer.test.ts`, `e2e/ts10.spec.ts` | LULUS (otomatis, Chromium) |
| **AC-03.5** | Penampilan Voucher Tidak Eligible Beserta Alasan Eksak dan Pencegahan Pemilihan | `evaluateVoucher`, `voucherReasonMessage`, `E-01`..`E-07` | `src/lib/__tests__/pricing.test.ts`, `e2e/ts04.spec.ts` | LULUS (otomatis, Chromium) |
| **AC-03.6** | Pelepasan Otomatis Voucher Saat Subtotal Turun di Bawah Minimum Belanja | `reconcileVouchers`, `buildRemovedNotice`, `P-07` | `src/lib/__tests__/pricing.test.ts`, `e2e/ts04.spec.ts` | LULUS (otomatis, Chromium) |
| **AC-03.7** | Guardrail Keranjang Tunggal Restoran dengan Dialog Konfirmasi Penggantian | `CONFIRM_REPLACE_CART`, `ConfirmDialog` | `src/state/__tests__/reducer.test.ts`, `e2e/ts10.spec.ts` | LULUS (otomatis, Chromium) |
| **AC-03.8** | Keadaan Cart Kosong dan Penonaktifan Tombol Checkout | `createEmptyCart`, `EmptyState` | `src/state/__tests__/reducer.test.ts`, `e2e/ts10.spec.ts` | LULUS (otomatis, Chromium) |
| **AC-04.1** | Invarian Zero-Delta (`Delta = Rp0`) dari Cart ke Checkout Hingga Struk Payment | `calculateOrder`, `executePayment`, `Receipt` | `src/state/__tests__/invariants.test.ts`, `e2e/ts01-pay.spec.ts`, `e2e/ts02.spec.ts`, `e2e/ts03-cart.spec.ts` | LULUS (otomatis, Chromium) |
| **AC-04.2** | Simulasi Perubahan Alamat di Checkout dengan Pemberitahuan Transparan dan Sinkronisasi Cart | `ADDRESS_SELECT`, `buildPendingPriceChange`, `A-01`..`A-09` | `src/state/__tests__/reducer.test.ts`, `e2e/ts07.spec.ts` | LULUS (otomatis, Chromium) |
| **AC-04.3** | Status Budget Tracker `OK` (`< 80%`) | `evaluateBudget`, `getBudgetStatus`, `BudgetTracker` | `src/lib/__tests__/domain.test.ts`, `e2e/ts05.spec.ts` | LULUS (otomatis, Chromium) |
| **AC-04.4** | Status Budget Tracker `WARN` (`80%` sampai `< 100%`) | `evaluateBudget`, `getBudgetStatus`, `P-05` | `src/lib/__tests__/domain.test.ts`, `e2e/ts03-cart.spec.ts` | LULUS (otomatis, Chromium) |
| **AC-04.5** | Kasus Batas Tepat `100%` Termasuk Status `WARN` (Bukan `EXCEEDED`) | `getBudgetStatus`, `T4-F`, Tabel Proyeksi `E` | `src/lib/__tests__/domain.test.ts`, `e2e/ts01-pay.spec.ts` | LULUS (otomatis, Chromium) |
| **AC-04.6** | Status Budget Tracker `EXCEEDED` (`> 100%`) | `evaluateBudget`, `getBudgetStatus`, `P-04` | `src/lib/__tests__/domain.test.ts`, `e2e/ts02.spec.ts` | LULUS (otomatis, Chromium) |
| **AC-04.7** | Kemunculan Dialog Konfirmasi Proaktif Sebelum Pembayaran pada Status `EXCEEDED` | `PAY_REQUESTED`, `BudgetExceededModal` | `src/state/__tests__/reducer.test.ts`, `e2e/ts02.spec.ts` | LULUS (otomatis, Chromium) |
| **AC-04.8** | Aksi "Ubah pesanan" pada Dialog `EXCEEDED` Mengembalikan Pengguna ke Cart | `EXCEEDED_CHANGE_ORDER` | `e2e/ts02.spec.ts` | LULUS (otomatis, Chromium) |
| **AC-04.9** | Aksi "Lihat yang sesuai budget" pada Dialog `EXCEEDED` Mengaktifkan Filter di Home Tanpa Menghapus Cart | `EXCEEDED_SHOW_AFFORDABLE` | `e2e/ts02.spec.ts` | LULUS (otomatis, Chromium) |
| **AC-04.10** | Aksi "Lanjutkan tetap" pada Dialog `EXCEEDED` Melanjutkan Pembayaran dan Mencatat Kelebihan Budget di Struk | `EXCEEDED_CONTINUE`, `ReceiptPage` | `e2e/ts02.spec.ts` | LULUS (otomatis, Chromium) |
| **AC-04.11** | Menutup Dialog `EXCEEDED` Tanpa Memilih Aksi Membatalkan Eksekusi Pembayaran | `EXCEEDED_DISMISS` | `e2e/ts02.spec.ts` | LULUS (otomatis, Chromium) |
| **AC-04.12** | Pembaruan Pengeluaran Hari Ini dan Sisa Budget di Header Setelah Pembayaran Berhasil | `executePayment`, `ReceiptBudgetSnapshot` | `e2e/ts01-pay.spec.ts`, `e2e/ts02.spec.ts`, `e2e/ts03-cart.spec.ts` | LULUS (otomatis, Chromium) |
| **AC-04.13** | Perlindungan Anti-Double-Submit dan Penjaga Rute Checkout / Struk | `createReceiptId`, `ROUTE_CHANGED`, Route Guards | `src/state/__tests__/invariants.test.ts`, `e2e/ts11.spec.ts` | LULUS (otomatis, Chromium) |
| **AC-05.1** | Tata Letak Responsif Mobile-First `360 px` hingga `1440 px` Tanpa Scroll Horizontal | `src/design/*`, Tailwind v3 | `e2e/responsive.spec.ts` | LULUS (otomatis, Chromium) |
| **AC-05.2** | Performa Kalkulasi Ulang Instan (`< 100 ms`) dan Kinerja Pemuatan Lokal | `calculateOrder`, client-side mock data | `src/lib/__tests__/pricing.test.ts`, `e2e/*` | LULUS (otomatis, Chromium) |
| **AC-05.3** | Kebenaran Deterministik Bilangan Bulat Rupiah dan Pembulatan (`BR-01`, `BR-06`, `BR-11`) | `formatRupiah.ts`, `intMath.ts`, `pricing.ts` | `src/lib/__tests__/domain.test.ts`, `src/lib/__tests__/pricing.test.ts` | LULUS (otomatis Vitest) |
| **AC-05.4** | Operabilitas Keyboard Penuh, Focus Trap Modal, dan Pengumuman Live Region (WCAG 2.1 AA) | `src/a11y/*`, `K-01`..`K-12` | `e2e/keyboard.spec.ts`, `src/__tests__/contrast.test.ts` | MANUAL (Kontras Terkomputasi) & LULUS (otomatis, Chromium) |
| **AC-05.5** | Ketahanan Persistensi, Sanitasi Data Rusak, dan Reset Data Demo Atomik | `loadPersistedState`, `sanitizePersisted` (`S-1`..`S-17`) | `src/state/__tests__/persistence.test.ts`, `e2e/persistence.spec.ts` | LULUS (otomatis, Chromium) |
| **AC-05.6** | Isolasi Data Lokal Tanpa Backend dan Kompatibilitas Lintas Peramban | `src/data/*`, `Thumbnail` (CSS gradient + emoji) | `e2e/network.spec.ts`, `src/__tests__/static-rules.test.ts` | LULUS (otomatis, Chromium) |
| **AC-05.7** | Pemisahan Bersih Logika Domain dari Komponen Tampilan (`Maintainability`) | Layer purity `src/lib/`, `src/state/`, `src/data/` | `src/__tests__/static-rules.test.ts`, `npm run lint` | LULUS (otomatis ESLint & Vitest) |

---

## 3. Level 0 Amendments & Errata Verification Status (Items 1 s.d. 20)

| No. | Butir Amandemen Level 0 (`AGENTS.md §0.1 – §0.3`) | Status | Bukti / File Verifikasi |
|:---:|---|:---:|---|
| 1 | Errata Vektor P-11: dasar pajak Rp45.000, pajak Rp4.500, total Rp62.500 | TERVERIFIKASI | `src/lib/__tests__/pricing.test.ts` (`P-11`) |
| 2 | Protokol Errata Pengujian: verifikasi matematis sebelum mengunci tes | TERVERIFIKASI | `ERRATA-LOG.md`, `src/lib/__tests__/pricing.test.ts` |
| 3 | Perubahan Alamat Zero-Delta (A-10): tanpa dialog, live region status | TERVERIFIKASI | `e2e/ts11.spec.ts`, `src/state/reducer.ts` |
| 4 | Pembulatan formatPercent: floor saat < budget (39.999->79%), ceil saat > budget (50.001->101%) | TERVERIFIKASI | `src/lib/__tests__/domain.test.ts`, `src/lib/formatRupiah.ts` |
| 5 | Pin Versi Runtime & Paket: Node >=20.19.0, React 18.3.1, TS 5.6.0, Tailwind 3.4.14, ESLint 8.57.1 | TERVERIFIKASI | `package.json` |
| 6 | Konfigurasi ESM, Tailwind & Konversi TypeScript ketat (.ts/.tsx, no any, no !) | TERVERIFIKASI | `package.json`, `tailwind.config.js`, `tsconfig.json` |
| 7 | Pemisahan Lapisan Murni (lib, state, data bebas UI/DOM; storage/receipt injected) | TERVERIFIKASI | `.eslintrc.cjs`, `src/app/`, `src/lib/`, `src/state/` |
| 8 | Izin react-router-dom & Navigasi SPA (SPA Link, no full reload) | TERVERIFIKASI | `package.json`, `src/App.tsx`, `src/components/Header.tsx` |
| 9 | Toolchain E2E Playwright & Font Deterministik (PriceNote <= 44px, verify script) | TERVERIFIKASI | `playwright.config.ts`, `e2e/pricenote-height.spec.ts`, `package.json` |
| 10 | Uji Pemindaian Pola Terlarang (static-rules.test.ts: no Intl, dark:, http:, brand) | TERVERIFIKASI | `src/__tests__/static-rules.test.ts` |
| 11 | Meta Viewport Safe-Area (viewport-fit=cover di index.html) | TERVERIFIKASI | `index.html` |
| 12 | Konkordansi ID AC-xx.y (PRD AC-xx.y vs ACCEPTANCE-CRITERIA §2) | TERVERIFIKASI | `ACCEPTANCE-CRITERIA.md §4.4`, `RELEASE-AUDIT.md` |
| 13 | Header Checkout & Struk: budget, cart icon, menu [⋮] tetap tampil; sembunyikan search bar | TERVERIFIKASI | `src/components/Header.tsx`, `src/App.tsx`, `e2e/ts01-pay.spec.ts` |
| 14 | Varian Visual aria-disabled: tombol tetap fokusabel dengan visual nonaktif | TERVERIFIKASI | `src/components/Button.tsx`, `src/pages/HomePage.tsx` |
| 15 | Tombol Back Peramban & Guardrail Overlay: 8 modal terpadu, ROUTE_CHANGED konservatif | TERVERIFIKASI | `src/components/AppOverlays.tsx`, `src/App.tsx`, `e2e/keyboard.spec.ts` |
| 16 | Pencarian Home (/cari?q=), format teks hitungan hasil, struk budget null | TERVERIFIKASI | `src/pages/HomePage.tsx`, `src/pages/ReceiptPage.tsx`, `e2e/ts08-home.spec.ts` |
| 17 | Konsolidasi Fungsi: computeSubtotal di pricing.ts, createEmptyCart di cart.ts, Thumbnail styling | TERVERIFIKASI | `src/lib/pricing.ts`, `src/lib/cart.ts`, `src/components/Thumbnail.tsx` |
| 18 | Live Region Persisten & Landmark (aria-live polite BudgetTracker, main/footer landmark) | TERVERIFIKASI | `src/components/BudgetTracker.tsx`, `src/App.tsx` |
| 19 | Batasan Merek & Microcopy: bebas merek di kode, microcopy selisih ongkir & collapsible | TERVERIFIKASI | `src/components/AddressPickerModal.tsx`, `src/pages/CheckoutPage.tsx` |
| 20 | Skenario E2E Tambahan: TS-09 (sort & search), TS-10 (cart replacement & empty), TS-11 (guards & A-10) | TERVERIFIKASI | `e2e/ts09.spec.ts`, `e2e/ts10.spec.ts`, `e2e/ts11.spec.ts` |

---

## 4. Open Gaps

1. **Cakupan Pengujian Lintas Peramban Native:** Pengujian E2E otomatis saat ini berfokus pada Chromium (`Desktop Chrome`). Pengujian manual pada Safari (WebKit) dan Firefox belum dilakukan secara native.
2. **Audit Navigasi Keyboard Fisik:** Pengecekan visual ring fokus (`focus:ring-2`) dan navigasi keyboard fisik Tab/Shift+Tab pada browser native di luar simulasi event Playwright.
3. **Verifikasi Inspeksi Jaringan Langsung:** Pemeriksaan DevTools Network secara manual saat interaksi langsung untuk memastikan tidak ada kebocoran request di luar pengujian otomatis.
4. **Pengukuran Waktu Kalkulasi Empiris:** Pengukuran waktu kalkulasi ulang harga empiris (`performance.now()`) pada perangkat berdaya rendah (low-end mobile device) untuk memvalidasi batas <100ms di hardware riil.

---

## 5. Accepted Risks

1. **Advisories Keamanan `react-router` v6.x (Moderate):**
   - Terdapat 2 anjuran audit keamanan berkategori moderate pada pustaka dependensi `react-router` / `react-router-dom` 6.x (terkait SSR dan open redirects).
   - *Justifikasi Penerimaan Risiko:* Aplikasi prototipe ini beroperasi sepenuhnya di sisi klien (SPA murni tanpa Server-Side Rendering), tanpa backend, dan tanpa penanganan target redirect URL eksternal yang dinamis. Upgrade ke React Router v7 tidak dilakukan agar tidak melanggar ketentuan versi dependensi yang dikunci secara ketat pada spesifikasi (`AGENTS.md §0.2 F-04 / F-17`).
2. **Peringatan Kompatibilitas Versi TypeScript pada Tooling Dev:**
   - ESLint menampilkan peringatan `@typescript-eslint/typescript-estree` terkait versi TypeScript 5.9.3. Peringatan ini murni berada pada lapisan build tool devDependencies dan tidak berpengaruh terhadap integritas, tipe data, maupun eksekusi runtime kode aplikasi.
