import React from 'react';
import { DalilItem } from '../types/dalil';
import { Bookmark, Trash2, ArrowLeft, Copy, Check } from 'lucide-react';
import { DalilCard } from './DalilCard';
import { deduplicateDalilItems } from '../utils/dalilUtils';

interface BookmarksViewProps {
  bookmarks: DalilItem[];
  arabicFontSize: number;
  onToggleBookmark: (id: string) => void;
  onClose: () => void;
  onClearAll: () => void;
  onCopyNotice: (msg: string) => void;
}

export const BookmarksView: React.FC<BookmarksViewProps> = ({
  bookmarks,
  arabicFontSize,
  onToggleBookmark,
  onClose,
  onClearAll,
  onCopyNotice,
}) => {
  const [copiedAll, setCopiedAll] = React.useState(false);

  const uniqueBookmarks = React.useMemo(() => deduplicateDalilItems(bookmarks), [bookmarks]);

  const handleCopyAll = async () => {
    if (uniqueBookmarks.length === 0) return;
    const text = uniqueBookmarks
      .map(
        (b, i) =>
          `[${i + 1}] ${b.title} (${b.reference})\n${b.arabicText}\n\nArtinya:\n"${b.translationId}"\n\nPenjelasan:\n${b.relevanceExplanation}\n\nRujukan: ${b.sourceUrl}\n`
      )
      .join('\n----------------------------------------\n\n');

    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(text);
      }
      setCopiedAll(true);
      onCopyNotice('Semua dalil tersimpan berhasil disalin!');
      setTimeout(() => setCopiedAll(false), 2000);
    } catch {
      onCopyNotice('Gagal menyalin ke clipboard');
    }
  };

  return (
    <div className="space-y-5">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-orange-50/80 border border-orange-200 rounded-2xl">
        <div className="flex items-center gap-2.5">
          <button
            id="btn-back-from-bookmarks"
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 transition-colors"
            title="Kembali ke pencarian"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h2 className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-1.5">
              <Bookmark className="w-4 h-4 fill-orange-600 text-orange-600" />
              <span>Koleksi Dalil Tersimpan</span>
              <span className="px-2 py-0.2 bg-orange-200 text-orange-900 rounded-full text-xs font-bold">
                {bookmarks.length}
              </span>
            </h2>
            <p className="text-xs text-slate-500">
              Daftar ayat dan hadis pilihan santri & pengajar untuk kajian, ceramah, atau hafalan
            </p>
          </div>
        </div>

        {bookmarks.length > 0 && (
          <div className="flex items-center gap-2">
            <button
              id="btn-copy-all-bookmarks"
              type="button"
              onClick={handleCopyAll}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors"
            >
              {copiedAll ? <Check className="w-3.5 h-3.5 text-blue-700" /> : <Copy className="w-3.5 h-3.5" />}
              <span>Salin Semua</span>
            </button>

            <button
              id="btn-clear-bookmarks"
              type="button"
              onClick={onClearAll}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white border border-red-200 text-red-700 hover:bg-red-50 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Kosongkan</span>
            </button>
          </div>
        )}
      </div>

      {/* Bookmarks List */}
      {uniqueBookmarks.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
          <Bookmark className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="text-sm font-bold text-slate-700">Belum Ada Dalil yang Disimpan</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Klik ikon bookmark pada kartu dalil hasil pencarian untuk menyimpannya ke koleksi pribadi ini.
          </p>
          <button
            id="btn-return-to-search"
            type="button"
            onClick={onClose}
            className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white rounded-xl text-xs font-semibold transition-colors shadow-xs"
          >
            Mulai Mencari Dalil
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {uniqueBookmarks.map((dalil, index) => (
            <DalilCard
              key={`bookmark-${dalil.id || index}`}
              dalil={dalil}
              arabicFontSize={arabicFontSize}
              isBookmarked={true}
              onToggleBookmark={onToggleBookmark}
              onCopyNotice={onCopyNotice}
            />
          ))}
        </div>
      )}
    </div>
  );
};
