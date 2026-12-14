# Perbandingan Pendekatan Pengembangan: PRD Only vs. PRD + UX Skill

> **Proyek:** ShopeeFood Transparent Pricing and Budget Guardrail (TPBG) — Prototype Akademik Rekayasa Interaksi  
> **Pembanding 1 (PRD Only):** [`eefivxn/shopeefood-hidden-costs-prd`](https://github.com/eefivxn/shopeefood-hidden-costs-prd) · [Live Demo](https://shopeefood-hidden-costs-prd.vercel.app)  
> **Pembanding 2 (PRD + UX Skill):** [`eefivxn/shopeefood-tpbg-ux-skill`](https://github.com/eefivxn/shopeefood-tpbg-ux-skill) · [Live Demo](https://shopeefood-tpbg-ux-skill.vercel.app)

---

## Ringkasan Eksekutif

Dokumentasi ini membandingkan secara objektif dan teknis dua iterasi prototipe aplikasi web **ShopeeFood Transparent Pricing and Budget Guardrail (TPBG)** yang dibangun dari kebutuhan produk dasar yang sama (`PRD.md`), namun dengan tingkat kedalaman spesifikasi rekayasa pengalaman pengguna (*UX engineering*) yang berbeda:

1. **Versi 1 — PRD Only (`shopeefood-hidden-costs-prd`):** Dibangun semata-mata mengacu pada kebutuhan fungsional tingkat tinggi (`PRD.md` dan `README.md`) tanpa dukungan artifak spesifikasi UX, kontrak interaksi, sistem desain, maupun gerbang pengujian terstruktur. Akibatnya, implementasi berjalan secara *ad-hoc*: pola *hidden costs* dan friksi anggaran masih muncul dalam bentuk informasi biaya menu yang pasif, baris rincian diskon yang hilang saat bernilai nol, kalkulasi perubahan ongkos kirim alamat yang keliru saat voucher aktif, absennya dialog penghalang saat total berubah atau melebihi anggaran, hierarki tombol yang justru mendorong pengguna melewati batas anggaran, serta absennya standar aksesibilitas WCAG 2.1 AA.
2. **Versi 2 — PRD + UX Skill (`shopeefood-tpbg-ux-skill`):** Dibangun dengan mengintegrasikan enam dokumen spesifikasi otoritatif (`PRD.md`, `UX-SPEC.md`, `DESIGN-SYSTEM.md`, `INTERACTION-SPEC.md`, `ACCEPTANCE-CRITERIA.md`, dan `AGENTS.md`) disertai audit rilis dan suite pengujian otomatis (*Vitest* + *Playwright*). Pendekatan ini mengunci transparansi harga di muka (*upfront all-in estimation*), satu sumber kalkulasi tunggal (*Zero-Delta* `Delta = Rp0`), *Soft Budget Guardrail* yang informatif dan etis, serta aksesibilitas *mobile-first* yang tervalidasi empiris.

---

## 1. Perbandingan Artifak Input & Arsitektur Spesifikasi

| Dimensi Perbandingan | Versi 1 — PRD Only (`shopeefood-hidden-costs-prd`) | Versi 2 — PRD + UX Skill (`shopeefood-tpbg-ux-skill`) |
|---|---|---|
| **Link Repository** | [`https://github.com/eefivxn/shopeefood-hidden-costs-prd`](https://github.com/eefivxn/shopeefood-hidden-costs-prd) | [`https://github.com/eefivxn/shopeefood-tpbg-ux-skill`](https://github.com/eefivxn/shopeefood-tpbg-ux-skill) |
| **Link Live Website** | [`https://shopeefood-hidden-costs-prd.vercel.app`](https://shopeefood-hidden-costs-prd.vercel.app) | [`https://shopeefood-tpbg-ux-skill.vercel.app`](https://shopeefood-tpbg-ux-skill.vercel.app) |
| **Dokumen Spesifikasi Acuan** | Hanya `PRD.md` dan `README.md` (interpretasi bebas ke kode UI). | Lengkap 6 dokumen kontrak: `PRD.md`, `UX-SPEC.md`, `DESIGN-SYSTEM.md`, `INTERACTION-SPEC.md`, `ACCEPTANCE-CRITERIA.md`, `AGENTS.md` (+ `agent.md`), ditambah `ERRATA-LOG.md` & `RELEASE-AUDIT.md`. |
| **Arsitektur & Pemisahan Lapisan** | Struktur datar (`src/screens/`, `src/components/`, `src/lib/pricing.ts`, `src/lib/store.ts`). Logika harga, state, dan UI saling bercampur; menggunakan `Math.round`/`.toFixed()`. | Pemisahan lapisan murni yang dikunci ESLint (`no-restricted-imports`): `src/types/`, `src/data/`, `src/lib/` (aritmetika integer murni `floorDiv` & `formatRupiah.ts`), `src/state/` (`reducer.ts`, sanitasi `persistence.ts`), `src/app/`, `src/design/`, `src/a11y/`, `src/components/`, `src/pages/`. |
| **Routing & Deployment SPA** | Hash routing (`window.location.hash` di `src/App.tsx`); tanpa `react-router-dom`. | `react-router-dom` v6 (`/` Home, `/cari`, `/restoran/:id`, `/keranjang`, `/checkout`, `/struk`) dengan route guards (`replace: true`) serta konfigurasi `vercel.json` untuk *rewrites* SPA. |
| **Ketentuan Brand & Aset** | Memakai merek `"ShopeeFood TPBG"`, palet `#ee4d2d` (`brand-500`), dan `<img src={restaurant.image}>` ke URL eksternal. | Bebas merek dagang pihak ketiga (`TPBG`), 0 permintaan jaringan eksternal (`e2e/network.spec.ts`), ilustrasi lokal `Thumbnail` berbasis gradien Tailwind + emoji (`src/data/artwork.ts`). |
| **Verifikasi & Pengujian Otomatis** | Tidak ada unit test, tidak ada E2E test, tidak ada audit kontras atau static rules. | **104 unit test Vitest** (`pricing`, `domain`, `reducer`, `persistence`, `invariants`, `contrast`, `static-rules`) + **35 tes E2E Playwright** (`TS-01`–`TS-11`, `K-01`–`K-12`, tinggi `PriceNote <= 44px`, responsif 4 viewport). |
| **Fokus Perancangan** | Pemenuhan daftar fitur fungsional secara cepat tanpa spesifikasi alur mikro, kontras, atau penjaminan *edge cases*. | *Contract-driven UX engineering*: pencegahan *hidden costs* dan *price shock*, konsistensi mutlak `Delta = Rp0`, aksesibilitas WCAG 2.1 AA, dan pengendalian perilaku *guardrail*. |

---

## 2. Perbandingan Fitur & Perilaku Interaksi (Head-to-Head)

Tabel berikut membandingkan implementasi aktual pada kode sumber di `src/` dan spesifikasi pada `UX-SPEC.md` antara kedua versi:

| Aspek Interaksi | Versi 1 — PRD Only (`shopeefood-hidden-costs-prd/src/`) | Versi 2 — PRD + UX Skill (`shopeefood-tpbg-ux-skill/src/` & `UX-SPEC.md`) |
|---|---|---|
| **Visibilitas Harga di Halaman Restoran & Menu** | Di `Menu.tsx`, status pajak item tidak ditampilkan sebagai chip label tersendiri di luar blok teks abu-abu. `PriceNote` adalah `<div>` pasif (`line-clamp-2`) yang tidak dapat diklik; penjelasan biaya terpisah di tombol atas. Tidak ada penjagaan tinggi elemen di layar 360px sehingga teks berisiko terpotong atau meluber. | `RestaurantCard.tsx` menampilkan kalimat baku `"Est. Rp{n}, sudah termasuk ongkir dan biaya"`. Di `MenuItemCard.tsx`, setiap item menampilkan harga asli dicoret (`sr-only` `"Harga asli"`) + harga net, chip status pajak eksplisit (`"Belum termasuk pajak"` / `"Sudah termasuk pajak"`), dan komponen `PriceNote.tsx` (`<button type="button" aria-haspopup="dialog">`, `min-h-[44px]`) tepat 2 baris yang terverifikasi `<= 44px` di viewport `360×640` (`e2e/pricenote-height.spec.ts`) dan membuka `InfoSheetModal`. |
| **Pemantauan Sisa Anggaran Harian** | Di `App.tsx`, header menampilkan `"Sisa budget: Rp..."`, namun saat melewati batas berubah menjadi angka minus merah (`-Rp...`). Jika status `EXCEEDED`, muncul pill merah melayang yang menutup area atas layar. Di `Cart.tsx` & `Checkout.tsx`, `BudgetTracker` menghilang ketika `budget === null`, tidak memiliki garis batas `80%`, tidak ada kalimat penjelas status, dan tidak memakai `aria-live="polite"`. | `Header.tsx` (`getHeaderBudgetView`) menampilkan 3 state persisten tanpa angka minus: `"Atur budget"`, `"Sisa budget: Rp{n}"`, atau `"Budget terlampaui Rp{n}"`. `BudgetTracker.tsx` di Cart & Checkout selalu merender live region `role="status"` (`aria-live="polite"`), ajakan `"Atur budget harianmu"` bila `null`, bilah progres `role="progressbar"` lengkap dengan garis & label ambang `80%`, `formatPercent` proteksi batas status, serta kalimat kondisi (`OK`, `WARN` inklusif tepat `100%`, `EXCEEDED`). |
| **Transparansi Rincian Komponen Biaya di Keranjang & Checkout** | Rincian biaya ditulis ulang terpisah di `Cart.tsx`, `Checkout.tsx`, dan `Receipt.tsx`. Label pajak hanya `"Pajak restoran"` (tanpa `10%`), baris diskon (`Diskon voucher makanan` / `Diskon voucher ongkir`) disembunyikan ketika bernilai `0` sehingga struktur tabel berubah-ubah. Modal voucher memakai `disabled` tanpa pratinjau total dan tanpa pemberitahuan `role="status"` saat voucher diganti. | Satu komponen tunggal `PriceBreakdown.tsx` dipakai identik di `CartPage.tsx`, `CheckoutPage.tsx`, dan `ReceiptPage.tsx` (urutan baris tetap: `Subtotal item`, `Pajak restoran (10%)`, `Biaya kemasan`, `Ongkos kirim`, `Biaya layanan`, `Diskon voucher makanan`, `Diskon voucher ongkir`, `TOTAL`), selalu menampilkan `−Rp0` saat diskon nol agar struktur stabil (`UX-SPEC C-2`). Dilengkapi penanda `"Sama dengan Keranjang · Selisih Rp0"` (Checkout) dan `"Selisih dari Keranjang: Rp0"` (Struk), keterangan `"Semua item sudah termasuk pajak"` saat pajak `Rp0`, pratinjau `"Total menjadi Rp{n}"` pada `VoucherPanelModal.tsx`, serta banner `role="status"` untuk voucher diganti/dilepas otomatis. |
| **Umpan Balik Perubahan Alamat Pengantaran** | Di `Checkout.tsx`, 3 alamat tampil sebagai radio inline. Alamat default tidak menampilkan `+Rp0`. Perhitungan total baru memakai aritmetika naif (`breakdown.total - feeBefore + feeAfter`), yang **menghasilkan angka salah jika voucher ongkir aktif** (karena diskon ongkir ikut berubah). Umpan balik hanya berupa `<Notice>` inline tanpa memblokir tombol bayar atau menjelaskan komponen yang berubah. | `AddressPickerModal.tsx` menampilkan selisih ongkir eksplisit untuk semua opsi (`+Rp0 · Ongkir sama`, `+Rp3.000 · Ongkir lebih mahal Rp3.000`, `+Rp5.000 · Ongkir lebih mahal Rp5.000`). Perubahan alamat memanggil ulang `calculateOrder` via `buildPendingPriceChange` (`src/lib/priceChange.ts`). Jika total berubah, `PriceChangeNoticeModal.tsx` (`"Total pesananmu berubah"`) muncul dengan rincian `Sebelum`, `Sesudah`, `Selisih`, daftar `Penyebab` per komponen (`Ongkos kirim` & `Diskon voucher ongkir`), perubahan status budget bila terjadi, serta opsi `[Mengerti]` dan `[Kembalikan alamat sebelumnya]` sambil menonaktifkan tombol `[Bayar]`. Untuk perpindahan *zero-delta* (`A-10`), dialog tidak mengganggu dan status diumumkan via `#address-live-status`. |
| **Mekanisme Kontrol Pengeluaran (*Budget Guardrail*)** | Di `Checkout.tsx`, dialog `"Pesanan melebihi budget"` memiliki tombol `"Ubah pesanan"` yang justru mengarahkan pengguna ke halaman **Menu** (bukan Cart untuk mengubah kuantitas/voucher). Fokus awal dialog jatuh ke tombol tutup (`X`), sedangkan tombol `"Lanjutkan tetap"` justru memakai gaya utama `variant="primary"` (*dark pattern* yang mendorong pelanggaran budget). | `BudgetExceededModal.tsx` (`role="alertdialog"`) berfungsi sebagai *Soft Guardrail* proaktif **sebelum** pembayaran saat status `EXCEEDED`. Menampilkan rincian `Budget harian`, `Pengeluaran hari ini`, `Pesanan ini`, `Proyeksi`, dan sorotan `Melebihi budget`. Urutan dan hierarki tombol terkunci (`UX-SPEC P-7`): (1) `[Ubah pesanan]` (`variant="primary"`, menerima `data-initial-focus`, kembali ke `/keranjang`), (2) `[Lihat yang sesuai budget]` (`variant="secondary"`, ke `/` dengan filter aktif tanpa menghapus Cart), (3) `[Lanjutkan tetap]` (`variant="danger-outline"` di posisi terbawah). Menutup dialog (`Esc`/klik luar/`X`) tidak mengeksekusi pembayaran; jika dilanjutkan, `ReceiptPage.tsx` wajib menampilkan `"Pesanan ini melebihi budget Rp{n}."`. |
| **Konsistensi Visual, Aksesibilitas & Kode Warna Status UI** | Memakai `brand-500` (`#ee4d2d`) yang teks putihnya gagal kontras WCAG 4.5:1, `text-gray-400` ber-kontras rendah, `Badge` di `ui.tsx` hanya memakai titik bulat warna (`STATUS_DOT`) tanpa bentuk ikon berbeda, target sentuh kecil (`p-1`), memakai `.toFixed()` / pemformatan rentan spasi, serta `Modal.tsx` tanpa `#overlay-root`, tanpa `inert`, tanpa *focus trap*, dan tanpa `Escape` stack. | Mematuhi `DESIGN-SYSTEM.md` secara ketat: palet Tailwind v3 (`orange-700` `#c2410c` rasio `5.2:1`, `stone-*`, `emerald`, `amber`, `rose`) teruji oleh 27 kasus kontras WCAG 2.1 AA (`src/__tests__/contrast.test.ts`). `BUDGET_STATUS` (`src/design/budgetStatus.ts`) selalu menggabungkan warna + label teks + 3 bentuk ikon berbeda (`CircleCheck`, `TriangleAlert`, `CircleX`). Kontrol minimal `44×44 px`, `tabular-nums`, formatter integer manual `formatRupiah.ts`, `aria-disabled="true"` tetap fokusabel, serta portal `#overlay-root` dengan `inert` pada `#app-root`, `focusTrap.ts`, `focusReturn.ts`, dan `escapeStack.ts` (`K-01`–`K-12`). |

---

## 3. Perbandingan Visual Antarmuka (Before vs. After)

| Skenario Layar | Versi 1 — PRD Only (`shopeefood-hidden-costs-prd`) | Versi 2 — PRD + UX Skill (`shopeefood-tpbg-ux-skill`) |
|---|---|---|
| **Daftar Menu & Estimasi Harga** | ![PRD Only - Menu](docs/comparison/01-prd-only-menu.png) | ![PRD + UX Skill - Menu](docs/comparison/01-ux-skill-menu.png) |
| **Keranjang & Rincian Biaya** | ![PRD Only - Checkout](docs/comparison/02-prd-only-checkout.png) | ![PRD + UX Skill - Checkout](docs/comparison/02-ux-skill-checkout.png) |
| **Over-Budget & Budget Guardrail** | ![PRD Only - Overbudget](docs/comparison/03-prd-only-overbudget.png) | ![PRD + UX Skill - Overbudget](docs/comparison/03-ux-skill-overbudget.png) |

---

## 4. Validasi Empiris Hasil Usability Testing (Worksheet 13)

Untuk memastikan rancangan **PRD + UX Skill** benar-benar menjawab permasalahan *hidden costs* dan *cart abandonment*, dilakukan *Usability Testing* (Worksheet 13) terhadap **3 responden (`U1`, `U2`, `U3`)** pada skenario batas budget harian **Rp70.000 *all-in***.

### Ringkasan Metrik & Temuan Utama
- **Tingkat Penyelesaian Tugas (*Task Completion Rate*):** **100% (`3/3` task)** berhasil diselesaikan seluruh responden tanpa kegagalan alur.
- **Rata-rata Waktu Penyelesaian (*Time on Task*):** **84,7 detik** per sesi (`U1`: **69 detik**, `U2`: **113 detik**, `U3`: **72 detik**).
- **Validasi Transparansi Harga (*Zero Price Shock*):** **3/3 pengguna** memvalidasi bahwa estimasi harga *all-in* sejak kartu restoran/menu serta rincian komponen biaya yang lengkap di awal menghilangkan kejutan harga (*price shock*) saat checkout dan meningkatkan rasa percaya dibandingkan alur pesan-antar dengan biaya tersembunyi (*hidden costs*) konvensional.
- **Validasi Fleksibilitas *Soft Budget Guardrail*:** **3/3 pengguna** memvalidasi efektivitas mekanisme *soft guardrail* yang tetap menghormati konteks keputusan pengguna tanpa memblokir secara kaku:
  - **`U1`** memilih aksi **`Ubah pesanan`** pada dialog peringatan untuk memangkas item agar tetap patuh pada batas budget harian.
  - **`U2`** memilih aksi **`Lanjutkan tetap`** secara sadar karena sedang memesan makanan bersama teman (pengeluaran gabungan).
  - **`U3`** terbantu oleh pengingat posisi proyeksi anggaran secara *real-time* sebelum menekan tombol bayar.

### Catatan Temuan Iterasi Perbaikan dari Usability Testing
1. **[Prioritas Medium — `2/3` pengguna]:** Diperlukan tombol pintasan langsung **`+ Tambah menu lain`** di halaman Keranjang (`/keranjang`) maupun Checkout (`/checkout`), karena dua dari tiga responden mengalami friksi navigasi saat ingin kembali menambah item ke restoran yang sedang aktif.
2. **[Prioritas Low — `1/3` pengguna]:** Diperlukan ***delta badge* selisih ongkir** secara ringkas tepat di samping total Checkout setelah pengguna mengganti alamat pengantaran agar perubahan nominal langsung tertangkap sekilas tanpa membuka ulang blok informasi.

---

## 5. Kesimpulan Nilai Tambah UX Skill

Membandingkan kedua repositori menunjukkan bahwa keberadaan **PRD saja (*PRD Only*) tidak cukup** untuk menjamin kualitas pengalaman pengguna maupun ketahanan logika antarmuka:

1. **Pencegahan Cacat UX Sejak Tahap Spesifikasi:** Dokumen `UX-SPEC.md` dan `INTERACTION-SPEC.md` memetakan lebih dulu skenario pinggiran (*edge cases*) yang terlewat pada pendekatan *PRD Only*—seperti interaksi antara perubahan alamat dan plafon diskon voucher ongkir, pelepasan voucher otomatis saat subtotal turun, maupun pencegahan *dark pattern* pada tombol dialog over-budget.
2. **Konsistensi Kebenaran Angka (`Delta = Rp0`):** Dengan mengunci mesin kalkulasi tunggal `calculateOrder` berbasis aritmetika integer (`src/lib/pricing.ts`) dan kontrak vektor uji (`P-01`–`P-13`, `A-01`–`A-10`), tidak ada lagi perbedaan perhitungan antara kartu menu, keranjang, perubahan alamat, checkout, dan struk pembayaran.
3. **Aksesibilitas & Kualitas Teknis Terukur:** Integrasi `DESIGN-SYSTEM.md` dan `ACCEPTANCE-CRITERIA.md` memastikan setiap elemen memenuhi kontras WCAG 2.1 AA, penanda status non-warna multi-modal, target sentuh `≥ 44×44 px`, navigasi keyboard penuh (`K-01`–`K-12`), serta terverifikasi otomatis oleh 104 unit test dan 35 E2E test sebelum rilis.
