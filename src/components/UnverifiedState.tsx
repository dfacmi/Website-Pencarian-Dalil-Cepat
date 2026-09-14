import React from 'react';
import { AlertCircle, HelpCircle, ArrowRight } from 'lucide-react';

interface UnverifiedStateProps {
  query: string;
  onSelectPrompt: (prompt: string) => void;
}

export const UnverifiedState: React.FC<UnverifiedStateProps> = ({
  query,
  onSelectPrompt,
}) => {
  const recommendations = [
    'dalil tentang zakat',
    'ayat tentang sabar',
    'hadis tentang menuntut ilmu',
    'kewajiban berbakti kepada orang tua',
    'keutamaan shalat berjamaah',
  ];

  return (
    <div className="bg-white rounded-2xl border-2 border-dashed border-orange-300 p-6 sm:p-8 text-center max-w-xl mx-auto my-8 shadow-xs">
      <div className="w-12 h-12 rounded-full bg-orange-100 text-orange-700 flex items-center justify-center mx-auto mb-4">
        <AlertCircle className="w-6 h-6" />
      </div>

      <h3 className="text-base sm:text-lg font-bold text-slate-900 mb-2">
        Sumber dalil tidak dapat diverifikasi, sehingga tidak ditampilkan.
      </h3>

      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-md mx-auto mb-6">
        Sesuai dengan <strong>prinsip amanah ilmiah Pondok Darul Fithrah</strong>, sistem menolak menampilkan dalil yang
        tidak memiliki rujukan teks Arab, nomor ayat, atau sanad hadis yang valid dan dapat diuji keasliannya
        untuk pencarian: <span className="font-semibold text-slate-800">&ldquo;{query}&rdquo;</span>.
      </p>

      <div className="border-t border-slate-100 pt-5 text-left">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-2.5">
          <HelpCircle className="w-4 h-4 text-blue-700" />
          <span>Saran Pencarian dengan Kosakata Baku / Muktamad:</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {recommendations.map((rec) => (
            <button
              key={rec}
              type="button"
              onClick={() => onSelectPrompt(rec)}
              className="inline-flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-orange-50 hover:text-orange-950 hover:border-orange-200 text-slate-700 border border-slate-200 transition-colors"
            >
              <span>{rec}</span>
              <ArrowRight className="w-3 h-3 text-slate-400" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
