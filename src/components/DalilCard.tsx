import React, { useState } from 'react';
import { DalilItem } from '../types/dalil';
import {
  ExternalLink,
  Copy,
  Check,
  Bookmark,
  Share2,
  BookOpen,
  ScrollText,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

interface DalilCardProps {
  dalil: DalilItem;
  arabicFontSize: number;
  isBookmarked: boolean;
  onToggleBookmark: (id: string) => void;
  onCopyNotice: (msg: string) => void;
}

export const DalilCard: React.FC<DalilCardProps> = ({
  dalil,
  arabicFontSize,
  isBookmarked,
  onToggleBookmark,
  onCopyNotice,
}) => {
  const [copied, setCopied] = useState(false);

  const isQuran = dalil.sourceType === 'quran';

  const handleCopy = async () => {
    const formattedText = `[${dalil.sourceType.toUpperCase()}] ${dalil.title}\n${dalil.reference}\n\n${dalil.arabicText}\n\nArtinya:\n"${dalil.translationId}"\n\nPenjelasan Relevansi:\n${dalil.relevanceExplanation}\n\nRujukan: ${dalil.sourceUrl}\n(Dikutip via Pencarian Dalil Cepat)`;

    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(formattedText);
      }
      setCopied(true);
      onCopyNotice(`Dalil ${dalil.title} berhasil disalin!`);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      onCopyNotice('Gagal menyalin ke clipboard');
    }
  };

  const handleShare = async () => {
    const shareData = {
      title: `${dalil.title} - Pencarian Dalil Cepat`,
      text: `${dalil.title}\n\n${dalil.arabicText}\n\n"${dalil.translationId}"\n\nSumber: ${dalil.sourceUrl}`,
      url: dalil.sourceUrl,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch {
        // User cancelled or unsupported
      }
    } else {
      handleCopy();
    }
  };

  return (
    <article
      id={`card-dalil-${dalil.id}`}
      className="bg-white rounded-2xl border border-stone-200/90 shadow-xs hover:shadow-md transition-all duration-200 p-5 sm:p-7 flex flex-col gap-5 relative group"
    >
      {/* Top Header Row: Source Badge, Reference & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3.5">
        <div className="flex flex-wrap items-center gap-2">
          {/* Source Type Badge */}
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold tracking-wide ${
              isQuran
                ? 'bg-blue-50 text-blue-800 border border-blue-200'
                : 'bg-orange-50 text-orange-900 border border-orange-200'
            }`}
          >
            {isQuran ? (
              <BookOpen className="w-3.5 h-3.5 text-blue-700" />
            ) : (
              <ScrollText className="w-3.5 h-3.5 text-orange-600" />
            )}
            <span>{isQuran ? "Al-Qur'an Al-Karim" : 'Hadis Nabawi'}</span>
          </span>

          {/* Title & Surah / Book Ref */}
          <h3 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
            {dalil.title}
          </h3>

          {/* Authenticity / Verification Status */}
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-blue-900 bg-slate-100 px-2 py-0.5 rounded-md border border-slate-200">
            <ShieldCheck className="w-3 h-3 text-blue-700" />
            <span>{dalil.authenticityStatus}</span>
          </span>
        </div>

        {/* Action Buttons: Bookmark, Copy, Share */}
        <div className="flex items-center gap-1">
          <button
            id={`btn-bookmark-${dalil.id}`}
            type="button"
            onClick={() => onToggleBookmark(dalil.id)}
            className={`p-2 rounded-lg border transition-colors ${
              isBookmarked
                ? 'bg-orange-50 border-orange-300 text-orange-700'
                : 'border-slate-200 text-slate-500 hover:text-slate-800 hover:bg-slate-100'
            }`}
            title={isBookmarked ? 'Hapus dari simpanan' : 'Simpan dalil'}
          >
            <Bookmark
              className={`w-4 h-4 ${isBookmarked ? 'fill-orange-600 text-orange-600' : ''}`}
            />
          </button>

          <button
            id={`btn-copy-${dalil.id}`}
            type="button"
            onClick={handleCopy}
            className="p-2 rounded-lg border border-slate-200 text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
            title="Salin teks Arab, terjemahan, dan rujukan"
          >
            {copied ? <Check className="w-4 h-4 text-blue-700" /> : <Copy className="w-4 h-4" />}
          </button>

          <button
            id={`btn-share-${dalil.id}`}
            type="button"
            onClick={handleShare}
            className="p-2 rounded-lg border border-slate-200 text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
            title="Bagikan dalil"
          >
            <Share2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Reference Sub-label */}
      <div className="text-xs text-slate-600 -mt-2 flex flex-wrap items-center gap-x-2 gap-y-1">
        <span className="font-semibold text-slate-700">Rincian Rujukan:</span>
        <span>{dalil.reference}</span>
        {dalil.narrator && (
          <span className="bg-slate-100 px-2 py-0.5 rounded text-slate-600 text-[11px]">
            Rawi: {dalil.narrator}
          </span>
        )}
      </div>

      {/* Authentic Arabic Text Section */}
      <div
        className="p-4 sm:p-6 rounded-xl bg-slate-50/80 border border-slate-200/70"
        dir="rtl"
      >
        <p
          className="font-arabic text-slate-900 leading-loose text-right select-text"
          style={{ fontSize: `${arabicFontSize}px` }}
        >
          {dalil.arabicText}
        </p>
      </div>

      {/* Indonesian Translation Section */}
      <div className="space-y-1.5">
        <div className="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
          <span>Terjemahan Bahasa Indonesia</span>
        </div>
        <p className="text-sm sm:text-base text-slate-800 leading-relaxed font-normal italic pl-3 border-l-2 border-orange-500">
          &ldquo;{dalil.translationId}&rdquo;
        </p>
      </div>

      {/* Relevance Explanation Callout */}
      <div className="p-3.5 sm:p-4 rounded-xl bg-blue-50/70 border border-blue-200/80 space-y-1">
        <div className="flex items-center gap-1.5 text-xs font-bold text-blue-950">
          <Sparkles className="w-3.5 h-3.5 text-orange-500" />
          <span>Relevansi Dalil dengan Pencarian:</span>
        </div>
        <p className="text-xs sm:text-sm text-blue-900/90 leading-normal">
          {dalil.relevanceExplanation}
        </p>
      </div>

      {/* Footer: Tags & Verified Original Source Link */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 text-xs text-slate-500">
        <div className="flex flex-wrap items-center gap-1.5">
          {dalil.topicTags.map((tag) => (
            <span
              key={tag}
              className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[11px]"
            >
              #{tag}
            </span>
          ))}
        </div>

        {/* Link: Lihat Sumber Asli */}
        <a
          id={`link-source-${dalil.id}`}
          href={dalil.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-blue-800 hover:text-blue-950 bg-blue-50 hover:bg-blue-100/90 border border-blue-200 transition-colors"
          title="Verifikasi langsung ke situs pustaka sumber asli"
        >
          <span>Lihat sumber asli ({dalil.sourceLabel})</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </article>
  );
};
