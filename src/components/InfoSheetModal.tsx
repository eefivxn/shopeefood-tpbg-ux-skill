import { Modal } from './Modal';

export interface InfoSheetModalProps {
  readonly isOpen: boolean;
  readonly onDismiss: () => void;
}

export function InfoSheetModal({ isOpen, onDismiss }: InfoSheetModalProps): JSX.Element | null {
  if (!isOpen) return null;

  return (
    <Modal
      isOpen={isOpen}
      onDismiss={onDismiss}
      title="Apa saja biaya pesananmu?"
      variant="sheet"
      initialFocusSelector='button[aria-label="Tutup"]'
    >
      <div className="space-y-4 text-sm leading-5 text-stone-700">
        <div>
          <h3 className="font-semibold text-stone-900">Pajak restoran (10%)</h3>
          <p className="mt-0.5">
            Pajak restoran (PB1) sebesar 10% hanya dikenakan pada item yang berlabel{' '}
            <span className="font-medium text-stone-900">"Belum termasuk pajak"</span>. Item yang
            sudah termasuk pajak tidak dikenakan pajak lagi di akhir.
          </p>
        </div>

        <div>
          <h3 className="font-semibold text-stone-900">Biaya kemasan</h3>
          <p className="mt-0.5">
            Dikenakan per item makanan atau minuman sesuai ketentuan restoran mitra untuk menjaga
            kebersihan dan keamanan pesananmu.
          </p>
        </div>

        <div>
          <h3 className="font-semibold text-stone-900">Ongkos kirim</h3>
          <p className="mt-0.5">
            Tarif pengantaran berdasarkan tarif dasar restoran dan jarak ke alamat pengirimanmu.
          </p>
        </div>

        <div>
          <h3 className="font-semibold text-stone-900">Biaya layanan</h3>
          <p className="mt-0.5">
            Biaya operasional aplikasi tetap per pesanan untuk mendukung pemeliharaan platform.
          </p>
        </div>

        <div className="border-t border-stone-200 pt-3">
          <h3 className="font-semibold text-stone-900">Tentang "Est." (Estimasi)</h3>
          <p className="mt-0.5">
            Semua angka harga sebelum halaman Keranjang adalah estimasi all-in 1 porsi menggunakan
            ongkir standar. Keranjang adalah satu-satunya titik kalkulasi final yang mengikat.
          </p>
        </div>
      </div>
    </Modal>
  );
}
