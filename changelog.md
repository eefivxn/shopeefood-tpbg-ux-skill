# Changelog — ShopeeFood Transparent Pricing and Budget Guardrail (TPBG)

> Dokumentasi riwayat kronologis pengembangan prototipe **TPBG** berdasarkan riwayat Git (`git log --reverse --oneline`), catatan amandemen pada [`ERRATA-LOG.md`](./ERRATA-LOG.md), implementasi bertahap **Stage 0 s.d. Stage 6**, serta penyempurnaan antarmuka dan kesiapan deployment.

---

## Baseline Spesifikasi & Riwayat Git Awal (20 November 2026)

- **`57cdab5` — Initial commit:** Inisialisasi repositori proyek.
- **`fdeaaae` — Update README.md:** Penambahan dokumentasi awal proyek TPBG.
- **`6199993` — Initial commit: TPBG full specifications and contracts:** Penguncian 7 berkas spesifikasi otoritatif (`PRD.md`, `UX-SPEC.md`, `DESIGN-SYSTEM.md`, `INTERACTION-SPEC.md`, `ACCEPTANCE-CRITERIA.md`, `AGENTS.md`, `.gitignore`).
- **`32a7af8` — Merge branch 'main':** Penyelarasan spesifikasi penuh dan dokumentasi baseline di cabang utama.

---

## Stage 0: Amandemen Level 0 & Resolusi Errata (`F-01` s.d. `F-27`)

- **Errata Vektor Uji `P-11` (`F-01`):** Mengoreksi nilai pajak dasar `Rp45.000` menjadi `floorDiv(45000 * 10 + 50, 100) = Rp4.500` dan total akhir yang sah menjadi **`Rp62.500`** (merekonsiliasi catatan harga di `AGENTS.md §0.1` vs mock data resmi `PRD.md §9.3`).
- **Perubahan Alamat Zero-Delta (`F-09` / Vektor `A-10`):** Menetapkan bahwa perpindahan alamat dengan selisih total **`Rp0`** tidak memunculkan dialog `"Total pesananmu berubah"`, melainkan langsung memperbarui alamat dan mengumumkan `"Alamat pengiriman diperbarui."` via live region.
- **Pembulatan Status-Boundary `formatPercent` (`F-19`):** Menerapkan pembulatan proteksi batas status (`Math.floor` saat `projected < budget` agar `39.999 / 50.000 -> "79%"`, `Math.ceil` saat `projected > budget` agar `50.001 / 50.000 -> "101%"`, dan `"100%"` saat tepat setara).
- **Keputusan Otoritas & Toolchain (`F-02`–`F-27`):** Mengunci versi dependensi (`F-17`), pemisahan lapisan murni (`F-03`), izin `react-router-dom` v6 SPA (`F-04`), pemindaian pola terlarang (`F-25`), dan meta viewport `viewport-fit=cover` (`F-26`).

---

## Stage 1: Setup Proyek, Konfigurasi Ketat & Mock Data

- Menyiapkan proyek React 18 + Vite + TypeScript (`strict: true`, `noUncheckedIndexedAccess`, `noImplicitOverride`, `noFallthroughCasesInSwitch`) dan Tailwind CSS v3.4.14.
- Memasang `.eslintrc.cjs` dengan pagar larangan keras (`Intl`, `toLocaleString`, `toFixed`, `any`, `!`) serta `no-restricted-imports` / `no-restricted-globals` untuk melindungi kemurnian `src/lib/`, `src/state/`, dan `src/data/`.
- Mengimplementasikan tipe domain murni (`src/types/*`) dan seluruh client-side mock data (`src/data/*`: 6 restoran, 24 item menu, 5 voucher, 3 alamat pengiriman, profil Wira).
- Menambahkan uji integritas mock data dan `src/__tests__/static-rules.test.ts` (pemindaian larangan `Intl.`, `toLocaleString`, `toFixed`, `dark:`, font mikro ilegal, URL eksternal, dan kata merek).

---

## Stage 2: Domain Engine Murni (`src/lib/*`)

- Mengimplementasikan aritmetika bilangan bulat Rupiah (`intMath.ts`, `formatRupiah.ts`) dan mesin kalkulasi tunggal `calculateOrder` beserta estimasi all-in dan evaluasi voucher (`pricing.ts`, `cart.ts`, `budget.ts`, `discovery.ts`, `priceChange.ts`, `voucherCopy.ts`, `receiptId.ts`).
- Menempatkan `computeSubtotal` secara tunggal di `src/lib/pricing.ts` dan `createEmptyCart` di `src/lib/cart.ts` (`F-14`, `F-23`).
- Memverifikasi 100% vektor uji domain di Vitest (`P-01..P-13` termasuk `P-11` ter-errata, `BR-06`, `A-01..A-10`, `E-01..E-07`, `D-01..D-08`, serta batas `formatPercent`).

---

## Stage 3: State Reducer, Invarian & Persistensi (`src/state/*`)

- Mengimplementasikan state reducer murni (`reducer.ts`) untuk seluruh transisi `T1..T6` dan memverifikasi invarian state `I-1..I-10` dengan pengujian berbasis PRNG ber-seed.
- Membangun modul persistensi `localStorage["tpbg:v1"]` (`persistence.ts`) dengan injeksi `MinimalStorage`, sanitasi data rusak `S-1..S-17`, penyimpanan `previousAddressId` selagi dialog perubahan harga terbuka, serta reset demo atomik (`RESET_CONFIRM`).

---

## Stage 4: Design System, Utilitas Aksesibilitas & Komponen UI Atomik

- Menyiapkan token kelas desain (`src/design/cx.ts`, `focus.ts`, `budgetStatus.ts`), `src/app/AppStateProvider.tsx`, serta utilitas aksesibilitas (`src/a11y/*`: `focusTrap`, `focusReturn`, `escapeStack`, `backgroundLock`, `useModalBehavior`).
- Membangun 17 komponen UI atomik (`src/components/*`), termasuk `PriceNote`, `PriceBreakdown`, `BudgetTracker` (dengan live region persisten `F-16`), `QuantityStepper`, `VoucherSlot`, `Thumbnail` (CSS gradient + emoji), dan varian visual `aria-disabled="true"` (`F-08`).

---

## Stage 5a: Router, Penjaga Rute & Halaman Discovery/Menu (`/`, `/cari`, `/restoran/:id`)

- Mengintegrasikan `react-router-dom` v6 dengan navigasi SPA, header responsif, skip link `"Lewati ke konten utama"`, serta halaman `HomePage`, `SearchPage`, dan `RestaurantPage`.
- Mengimplementasikan modal `BudgetSettingsModal` dan `InfoSheetModal`.
- Memverifikasi `TS-06`, `TS-08`, `TS-09`, serta uji tinggi `PriceNote <= 44px` untuk seluruh 24 item menu pada viewport `360×640` menggunakan fixture font deterministik lokal **Arimo (SIL OFL 1.1)** di Playwright (`e2e/pricenote-height.spec.ts`, `reuseExistingServer: false`).

---

## Stage 5b: Halaman Keranjang (`/keranjang`) & Overlay Voucher

- Mengimplementasikan `CartPage` lengkap dengan `CartLineRow`, kontrol multi-voucher (`VoucherPanelModal` / `VoucherPanel`), penggantian otomatis voucher makanan dengan banner `role="status"`, pelepasan otomatis saat subtotal di bawah minimum, serta `ConfirmDialog` penggantian restoran (`CONFIRM_REPLACE_CART`).
- Memverifikasi skenario E2E `TS-01` (Bagian A), `TS-03` (Bagian A), `TS-04`, `TS-05`, dan `TS-10`.

---

## Stage 5c & 5d: Checkout (`/checkout`), Struk (`/struk`), Guardrail & Audit Aksesibilitas/Responsif

- Mengimplementasikan `CheckoutPage` dan `ReceiptPage` lengkap dengan route guards (`replace: true`), header mode Checkout/Struk (`F-07`, mempertahankan indikator budget, ikon keranjang, dan menu `[⋮]`), daftar item collapsible, marker `Sama dengan Keranjang · Selisih Rp0`, dan idempotensi `receiptId` anti *double-submit*.
- Mengimplementasikan tiga overlay tersisa: `AddressPickerModal` (`ADDRESS_PICKER`), `PriceChangeNoticeModal` (`PRICE_CHANGE_NOTICE`, termasuk jalur zero-delta `A-10` via `#address-live-status`), dan `BudgetExceededModal` (`BUDGET_EXCEEDED` dengan fokus awal `[Ubah pesanan]`).
- Menambahkan dan meluluskan seluruh suite E2E tambahan (`ts01-pay`, `ts02`, `ts03-cart` Bagian B, `ts07`, `ts08-home` Step 4, `ts11`, `persistence`, `keyboard` `K-01..K-12` + target sentuh `>= 44×44px`, `responsive` 4 viewport × 6 rute × 8 overlay, `network` 0 external request) dan uji rasio kontras WCAG 2.1 AA (`src/__tests__/contrast.test.ts`).

---

## Stage 6: Verifikasi Rilis Akhir & Penegakan Kualitas Kode

- Menyusun laporan audit rilis akhir (`RELEASE-AUDIT.md`) beserta pemetaan `DoD-01..DoD-12`, 43 Acceptance Criteria (`AC-01.1..AC-05.7`), *Open Gaps*, dan *Accepted Risks*.
- Membersihkan seluruh komentar kode (`//`, `/* */`, `{/* ... */}`) di `src/`, `e2e/`, dan berkas konfigurasi menggunakan TypeScript Compiler API tanpa mengubah logika, string, atau glob, serta memperketat `static-rules.test.ts` untuk mencegah kemunculan komentar di `.ts`/`.tsx`.
- Memperketat asersi out-of-range budget pada `e2e/persistence.spec.ts` agar memastikan hasil sanitasi bernilai `null` (`Atur budget`).

---

## Perbaikan UI Pasca-Rilis & Persiapan Pengumpulan/Deployment

- **Perbaikan Indikator Checkbox `FilterSortBar` / `Toggle` ("Sesuai Budget Saya"):**
  - Menghapus konflik kelas dasar `bg-white` saat aktif agar kotak menampilkan latar `bg-orange-700 border-orange-700` dengan ikon `Check` (`lucide-react`) berwarna `text-white` ber-kontras tinggi ketika `checked === true`.
  - Mempertahankan tampilan `border-stone-500 bg-white` saat belum dicentang serta `aria-disabled:opacity-50` saat `budget === null`.
  - Menjamin pembungkus checkbox (`<label>`) memiliki area sentuh minimal `44×44px` (`min-h-[44px] min-w-[44px]`) dan menggunakan konstanta `FOCUS` dari `src/design/focus.ts`.
- **Persiapan Repository & Deployment:**
  - Memperbarui `README.md` dengan tautan demo di bagian paling atas, tabel indeks spesifikasi UX Skill, serta isi lengkap verbatim `PRD.md` (dengan tetap menjaga `PRD.md` utuh).
  - Menambahkan `agent.md` sebagai salinan persis `AGENTS.md` tanpa menghapus `AGENTS.md`.
  - Membuat `changelog.md` kronologis dan `vercel.json` untuk mendukung *client-side routing* SPA saat refresh di lingkungan produksi.
