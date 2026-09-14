import React from 'react';
import { BookOpen, ShieldCheck, Bookmark, Laptop } from 'lucide-react';

interface HeaderProps {
  onOpenEthicsModal: () => void;
  savedCount: number;
  showBookmarks: boolean;
  onToggleBookmarks: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenEthicsModal,
  savedCount,
  showBookmarks,
  onToggleBookmarks,
}) => {
  return (
    <header className="border-b border-slate-200 bg-white/95 backdrop-blur-md sticky top-0 z-30 shadow-xs">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-11 h-11 rounded-xl bg-blue-700 text-white flex items-center justify-center shadow-xs border border-blue-800">
              <BookOpen className="w-5 h-5 text-blue-100" />
            </div>
            <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-md bg-orange-500 text-white flex items-center justify-center border-2 border-white shadow-xs" title="Tahfidz & IT">
              <Laptop className="w-3 h-3" />
            </div>
          </div>

          <div>
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-orange-600">
                Pondok Darul Fithrah
              </span>
              <span className="hidden sm:inline-block w-1 h-1 rounded-full bg-slate-300" />
              <span className="text-[11px] font-semibold text-blue-800 bg-blue-50 px-2 py-0.2 rounded-full border border-blue-200">
                Tahfidz & IT
              </span>
            </div>
            <div className="flex items-center gap-2 mt-0.5">
              <h1 className="text-base sm:text-lg font-bold tracking-tight text-slate-900">
                Pencarian Dalil Cepat
              </h1>
              <span className="hidden md:inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-orange-50 text-orange-700 border border-orange-200">
                Sahih & Terverifikasi
              </span>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          <button
            id="btn-bookmarks"
            type="button"
            onClick={onToggleBookmarks}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors border ${
              showBookmarks
                ? 'bg-orange-100 text-orange-950 border-orange-300'
                : 'bg-slate-100 hover:bg-orange-50 text-slate-700 hover:text-orange-900 border-slate-200 hover:border-orange-200'
            }`}
            title="Lihat dalil tersimpan"
          >
            <Bookmark className={`w-3.5 h-3.5 ${savedCount > 0 ? 'fill-orange-600 text-orange-600' : ''}`} />
            <span>Tersimpan</span>
            {savedCount > 0 && (
              <span className="ml-0.5 px-1.5 py-0.2 bg-orange-600 text-white rounded-full text-[10px] font-bold">
                {savedCount}
              </span>
            )}
          </button>

          <button
            id="btn-ethics"
            type="button"
            onClick={onOpenEthicsModal}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 hover:bg-blue-50 hover:text-blue-900 hover:border-blue-200 text-slate-600 border border-slate-200 transition-colors"
            title="Prinsip verifikasi dalil"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-blue-700" />
            <span className="hidden sm:inline">Prinsip Verifikasi</span>
          </button>
        </div>
      </div>
    </header>
  );
};

