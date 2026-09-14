import React from 'react';
import { BookOpen, ScrollText, CheckCircle2, Search, HeartHandshake, Award, Shield, Sparkles } from 'lucide-react';

interface EmptyStateProps {
  onSelectPrompt: (prompt: string) => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ onSelectPrompt }) => {
  const categories = [
    {
      title: 'Ibadah & Rukun',
      icon: <BookOpen className="w-4 h-4 text-blue-700" />,
      topics: ['dalil tentang zakat', 'ayat tentang sabar', 'keutamaan shalat', 'kewajiban puasa'],
    },
    {
      title: 'Tahfidz & Ilmu Syar’i',
      icon: <Award className="w-4 h-4 text-orange-600" />,
      topics: ['hadis tentang menuntut ilmu', 'keutamaan penghafal al-quran', 'derajat orang berilmu', 'doa memohon tambahan ilmu'],
    },
    {
      title: 'Akhlak & Muamalah IT',
      icon: <HeartHandshake className="w-4 h-4 text-blue-800" />,
      topics: ['berbakti kepada orang tua', 'kejujuran dan amanah', 'menjaga lisan di media digital', 'larangan berbuat zalim'],
    },
    {
      title: 'Tazkiyatun Nafs & Tawakkal',
      icon: <ScrollText className="w-4 h-4 text-orange-700" />,
      topics: ['bersyukur atas nikmat', 'bertaubat dan istighfar', 'tawakkal kepada Allah'],
    },
  ];

  return (
    <div className="py-6 sm:py-8 space-y-7">
      {/* Intro Banner */}
      <div className="text-center max-w-2xl mx-auto space-y-3 px-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-900 border border-blue-200">
          <Shield className="w-3.5 h-3.5 text-blue-700" />
          <span>Pondok Darul Fithrah Tahfidz & IT • Amanah Ilmiah Non-Halusinasi</span>
        </div>
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          Cari Dalil Al-Qur’an & Hadis Shahih Berdasarkan Topik
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          Ketik topik atau pertanyaan seperti <span className="font-semibold text-slate-800">&ldquo;dalil tentang zakat&rdquo;</span>,{' '}
          <span className="font-semibold text-slate-800">&ldquo;ayat tentang sabar&rdquo;</span>, atau{' '}
          <span className="font-semibold text-slate-800">&ldquo;keutamaan penghafal al-quran&rdquo;</span>.
        </p>
      </div>

      {/* Category Suggestion Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-3xl mx-auto">
        {categories.map((cat) => (
          <div
            key={cat.title}
            className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs flex flex-col justify-between hover:border-orange-300 hover:shadow-sm transition-all"
          >
            <div className="flex items-center gap-2 mb-3">
              <div className="p-1.5 rounded-lg bg-slate-100">
                {cat.icon}
              </div>
              <h3 className="text-sm font-bold text-slate-800">{cat.title}</h3>
            </div>

            <div className="space-y-1.5">
              {cat.topics.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => onSelectPrompt(t)}
                  className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs text-slate-600 hover:text-blue-950 hover:bg-orange-50/80 transition-colors flex items-center justify-between group"
                >
                  <span className="capitalize">{t}</span>
                  <Search className="w-3 h-3 text-slate-300 group-hover:text-orange-600 transition-colors" />
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Verification Integrity Guarantee */}
      <div className="max-w-2xl mx-auto p-4 rounded-xl bg-blue-50/50 border border-blue-200/80 text-slate-700 text-xs flex items-start gap-3">
        <CheckCircle2 className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
        <p className="leading-normal">
          <strong className="text-blue-950">Standar Ilmiah Pondok Darul Fithrah:</strong> Teks Arab asli diverifikasi dengan harakat lengkap dari mushaf standar dan kitab hadis induk (Kutubus Sittah), disertai terjemahan resmi dan rujukan tautan verifikasi mandiri di Quran.com & Sunnah.com.
        </p>
      </div>
    </div>
  );
};

