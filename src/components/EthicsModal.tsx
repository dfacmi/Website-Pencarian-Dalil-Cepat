import React from 'react';
import { ShieldCheck, X, BookCheck, AlertOctagon, CheckCircle2 } from 'lucide-react';

interface EthicsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const EthicsModal: React.FC<EthicsModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-xs">
      <div
        className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-stone-200 relative animate-in fade-in zoom-in-95 duration-150"
        role="dialog"
        aria-modal="true"
      >
        {/* Close Button */}
        <button
          id="btn-close-ethics-modal"
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-colors"
          title="Tutup"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-800 flex items-center justify-center">
            <ShieldCheck className="w-6 h-6 text-blue-700" />
          </div>
          <div>
            <div className="text-[11px] font-bold text-orange-600 uppercase tracking-wider">
              Pondok Darul Fithrah Tahfidz & IT
            </div>
            <h3 className="text-base font-bold text-slate-900">
              Prinsip Amanah Ilmiah & Verifikasi Dalil
            </h3>
            <p className="text-xs text-slate-500">
              Komitmen integritas Al-Qur&apos;an dan Hadis dalam aplikasi ini
            </p>
          </div>
        </div>

        {/* Modal Body */}
        <div className="space-y-3.5 text-xs sm:text-sm text-slate-700">
          <div className="p-3 rounded-xl bg-blue-50/80 border border-blue-200 text-blue-950 flex items-start gap-2.5">
            <BookCheck className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
            <p>
              <strong>AI Bukan Sumber Dalil:</strong> AI hanya difungsikan sebagai alat bantu linguistik untuk memahami maksud pertanyaan santri & masyarakat, mengindeks, dan menjelaskan relevansi topik. AI <strong>sama sekali tidak memiliki wewenang membuat ayat maupun hadis</strong>.
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
              <p>
                <strong>Teks Arab Asli & Harakat Lengkap:</strong> Setiap ayat dan matan hadis disajikan sesuai rujukan standar rasm dan riwayat yang muktamad.
              </p>
            </div>

            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
              <p>
                <strong>Rujukan Terbuka & Tervalidasi:</strong> Setiap hasil memuat tautan langsung ke pustaka resmi seperti Quran.com dan Sunnah.com agar pengguna dapat memverifikasi konteks tafsir atau sanadnya secara mandiri.
              </p>
            </div>

            <div className="flex items-start gap-2">
              <AlertOctagon className="w-4 h-4 text-orange-600 shrink-0 mt-0.5" />
              <p>
                <strong>Ketentuan Bila Tidak Terverifikasi:</strong> Apabila suatu pertanyaan atau topik tidak dapat diverifikasi rujukan shahihnya secara pasti, sistem wajib menolak dan menampilkan:
                <em className="block mt-1 p-2 bg-slate-100 rounded text-slate-800 font-semibold border-l-2 border-orange-500">
                  &ldquo;Sumber dalil tidak dapat diverifikasi, sehingga tidak ditampilkan.&rdquo;
                </em>
              </p>
            </div>
          </div>
        </div>

        {/* Close Button at bottom */}
        <div className="mt-6 pt-3 border-t border-slate-100 flex justify-end">
          <button
            id="btn-confirm-ethics"
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white rounded-xl text-xs font-semibold transition-colors shadow-xs"
          >
            Saya Memahami
          </button>
        </div>
      </div>
    </div>
  );
};
