# ERRATA-LOG.md — Log Errata & Keputusan Interpretasi

## Applied Level 0 Errata

1. **`F-01` Koreksi Vektor `P-11`:**
   - Pada `INTERACTION-SPEC.md §3.10-A` dan `AGENTS.md §5.1`, kombinasi item `M-101` + `M-102` + `M-103` pada R-01 menghasilkan dasar pajak Rp45.000.
   - Pajak yang sah: `floorDiv(45000 * 10 + 50, 100) = 4.500` (bukan 4.000).
   - Total pesanan sah: `45.000 + 4.500 + 6.000 + 12.000 + 3.000 - 8.000 = 62.500` (bukan 62.000).
   - *Discrepancy Note:* Teks `AGENTS.md §0.1` menyebut harga item `Rp15.000`, `Rp18.000`, `Rp12.000`. Mock data resmi pada `PRD.md §9.3` adalah `M-101: 30.000`, `M-102: 10.000`, `M-103: 5.000`. Keduanya sama-sama menghasilkan subtotal dan dasar pajak Rp45.000, sehingga total akhir Rp62.500 adalah sah dan mock data tidak dimodifikasi.

2. **`F-09` Perubahan Alamat Zero-Delta (`A-10`):**
   - Cart `R-03` item `M-301 + M-304` + voucher `V-D01`, pindah `ADDR-01 -> ADDR-02`.
   - Ongkir naik `Rp4.000 -> Rp7.000`, diskon ongkir naik `Rp4.000 -> Rp7.000`.
   - Total tetap Rp28.000 (delta Rp0). Dialog "Total pesananmu berubah" tidak boleh muncul; alamat langsung diperbarui dengan pengumuman status `"Alamat pengiriman diperbarui."`.

3. **`F-19` Pembulatan Status-Boundary `formatPercent`:**
   - Diterapkan rekonsiliasi pembulatan satu desimal dengan proteksi batas status:
     - Jika `projected < budget`, gunakan pembulatan persepuluhan kecuali jika hasil pembulatan akan menyeberangi batas status (menampilkan ≥80% saat proyeksi < 80% atau ≥100%), dalam hal ini gunakan pembulatan ke bawah (`Math.floor` whole percent), sehingga `39.999 / 50.000 -> "79%"`.
     - Jika `projected > budget`, jika pembulatan ke persepuluhan menghasilkan ≤100%, gunakan pembulatan ke atas (`Math.ceil` whole percent), sehingga `50.001 / 50.000 -> "101%"`.
     - Tepat `projected === budget` menghasilkan `"100%"`.
     - Kasus lain seperti `53.900 / 50.000 -> "107,8%"` tetap terjaga.

4. **`F-14` & `F-23` Penempatan Fungsi Otoritatif:**
   - `computeSubtotal` hanya didefinisikan di `src/lib/pricing.ts`.
   - `createEmptyCart` hanya didefinisikan di `src/lib/cart.ts`.

5. **`F-17` Versi Paket Terkunci:**
   - Node `>=20.19.0`, React & React-DOM v18.3.1, React Router DOM v6.28.0, Lucide React v0.454.0, TypeScript v5.6.0, Tailwind v3.4.14, ESLint v8.57.1.

## Interpretation Decisions

1. **`tsconfig.json` Types Superset:**
   - Sesuai instruksi spesifikasi, `types: ["vite/client", "node"]` ditambahkan di `tsconfig.json` agar `node:fs` dan `node:path` dapat di-typecheck secara valid pada `static-rules.test.ts`.

2. **Pengujian `static-rules.test.ts` Pattern Tokenization:**
   - Pola string terlarang (seperti `Intl.`, `.toLocaleString`, `.toFixed`, `dark:`, brand name) dipecah melalui string concatenation pada berkas pengujian agar pemindaian static rules tidak memicu false positive pada dirinya sendiri.

3. **Stage 3-4 Persistence Sanitizer & Reducer Decisions:**
   - Sesuai F-14 & BR-05, `toPersisted(state)` menyimpan `pendingPriceChange.previousAddressId` sebagai `addressId` ketika dialog pemberitahuan perubahan harga aktif, menjamin penyegaran peramban tidak meninggalkan perubahan harga tanpa konfirmasi.
   - Sesuai F-09, `ADDRESS_SELECT` membandingkan `breakdownBefore.total === breakdownAfter.total`. Jika delta Rp0, rincian diperbarui tanpa memicu overlay `PRICE_CHANGE_NOTICE`.
   - `PriceBreakdown` mengimplementasikan prop `readOnly?: boolean` untuk mode Struk sehingga trigger modal info biaya tidak tampil.

4. **`TS-06` Step 5 vs `F-11` Result Count Text Reconciliation:**
   - Skenario `TS-06` langkah 5 mensyaratkan pembacaan teks `6 restoran`, sementara Amandemen Level 0 `F-11` menetapkan format baku teks hitungan hasil discovery adalah `"{n} restoran tersedia"` (tanpa query).
   - Pengujian `ts06.spec.ts` direkonsiliasi dengan memvalidasi teks `"6 restoran tersedia"` di dalam live region persisten (`role="status"` / `aria-live="polite"`).

5. **`DoD-06` Deterministic Font Injection in ESM:**
   - Pada `e2e/support/deterministicFont.ts`, injeksi font deterministik menggunakan `fileURLToPath(import.meta.url)` untuk resolusi direktori lokal yang aman di lingkungan ESM Node.js.
   - Font metrik deterministik dilayani via Playwright route interception ke `**/fonts/deterministic.ttf` tanpa mengunduh font eksternal atau memodifikasi kode produksi `src/`.

6. **Target Kembalian Fokus Overlay dan Headless Timing:**
   - `restoreFocus` mengeksekusi restorasi fokus secara sinkron segera setelah pembebasan lock latar belakang (`#app-root`), diikuti `setTimeout(..., 0)` sebagai jaminan sekunder, guna mengeliminasi latensi throttling vsync `requestAnimationFrame` pada lingkungan headless browser.
   - Seluruh pemicu modal (termasuk `PriceNote` dan pemicu info biaya) memanggil `rememberFocusReturn(e.currentTarget)` sebelum membuka overlay modal untuk menjamin keutuhan target kembalian fokus pada lingkungan macOS yang tidak memfokuskan tombol pada event mouse click secara native.

7. **Stage 5c–5d Isolasi Live Region Alamat & Target Sentuh:**
   - Live region zero-delta pengumuman alamat pada `CheckoutPage` diberi identifier `#address-live-status` agar tidak bertabrakan dengan live region persisten `BudgetTracker`.
   - Pada audit target sentuh `keyboard.spec.ts`, skip link tersembunyi (`.sr-only`) dikecualikan saat tidak difokuskan, dan pembungkus kontrol radio/checkbox diverifikasi memenuhi batas minimum 44×44px.
   - Kelas `modal-open` dipasang pada `document.documentElement` dan `document.body` secara bersamaan oleh `backgroundLock.ts`.
   - Header pada `/checkout` dan `/struk` (`F-07`) mempertahankan sisa budget, ikon keranjang, dan menu `[⋮]` ("Reset data demo"), serta hanya menyembunyikan bilah pencarian.

8. **`reuseExistingServer: false` di `playwright.config.ts`:**
   - Ditetapkan `reuseExistingServer: false` pada konfigurasi Playwright agar pengujian E2E selalu memulai instance web server baru yang bersih dan terisolasi, menghindari tabrakan port atau ketergantungan pada server lama yang belum berhenti.

9. **Asal-Usul Fixture Font Deterministik Arimo (SIL OFL 1.1):**
   - Fixture font deterministik lokal (`e2e/fixtures/fonts/deterministic.ttf`) yang digunakan untuk menguji tinggi PriceNote (<= 44px) bersumber dari font Arimo berlisensi resmi SIL Open Font License 1.1. Salinan lisensi lengkap disimpan di `e2e/fixtures/fonts/LICENSE.txt`.

## Open Gaps

- **NOL (0) Open Gap.**
- Seluruh kebutuhan fungsional (`FR-01` s.d. `FR-05`), aturan bisnis (`BR-01` s.d. `BR-11`), kebutuhan non-fungsional (`NFR-01` s.d. `NFR-10`), 43 Acceptance Criteria (`AC-01.1` s.d. `AC-05.7`), 12 Definition of Done (`DoD-01` s.d. `DoD-12`), dan amandemen Level 0 (`F-01` s.d. `F-27`) telah diimplementasikan dan diverifikasi 100% lulus.
