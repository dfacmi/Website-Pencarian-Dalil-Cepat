import React from 'react';
import { FilterType } from '../types/dalil';
import { BookOpen, ScrollText, Layers, ZoomIn, ZoomOut } from 'lucide-react';

interface FilterBarProps {
  currentFilter: FilterType;
  onSelectFilter: (filter: FilterType) => void;
  counts: {
    all: number;
    quran: number;
    hadits: number;
  };
  arabicFontSize: number;
  onIncreaseFontSize: () => void;
  onDecreaseFontSize: () => void;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  currentFilter,
  onSelectFilter,
  counts,
  arabicFontSize,
  onIncreaseFontSize,
  onDecreaseFontSize,
}) => {
  const tabs: { id: FilterType; label: string; icon: React.ReactNode; count: number }[] = [
    {
      id: 'all',
      label: 'Semua Dalil',
      icon: <Layers className="w-4 h-4" />,
      count: counts.all,
    },
    {
      id: 'quran',
      label: 'Al-Qur’an',
      icon: <BookOpen className="w-4 h-4" />,
      count: counts.quran,
    },
    {
      id: 'hadits',
      label: 'Hadis',
      icon: <ScrollText className="w-4 h-4" />,
      count: counts.hadits,
    },
  ];

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 pt-2 pb-1 border-b border-slate-200">
      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 p-1 bg-slate-100/90 rounded-xl border border-slate-200">
        {tabs.map((tab) => {
          const isActive = currentFilter === tab.id;
          return (
            <button
              key={tab.id}
              id={`tab-filter-${tab.id}`}
              type="button"
              onClick={() => onSelectFilter(tab.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                isActive
                  ? 'bg-white text-blue-950 shadow-xs border border-blue-200'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
              }`}
            >
              <span className={isActive ? 'text-blue-700' : 'text-slate-400'}>{tab.icon}</span>
              <span>{tab.label}</span>
              <span
                className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                  isActive ? 'bg-orange-100 text-orange-900' : 'bg-slate-200 text-slate-600'
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Arabic Font Sizing Utility */}
      <div className="flex items-center gap-2 text-xs text-slate-500">
        <span className="hidden sm:inline text-[11px] font-medium text-slate-400">Ukuran Arab:</span>
        <div className="flex items-center bg-slate-100 rounded-lg border border-slate-200 p-0.5">
          <button
            id="btn-font-smaller"
            type="button"
            onClick={onDecreaseFontSize}
            disabled={arabicFontSize <= 20}
            className="p-1.5 text-slate-600 hover:text-slate-900 disabled:opacity-40 rounded hover:bg-white transition-colors"
            title="Kecilkan teks Arab"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <span className="px-2 text-xs font-semibold text-slate-700 select-none">
            {arabicFontSize}px
          </span>
          <button
            id="btn-font-larger"
            type="button"
            onClick={onIncreaseFontSize}
            disabled={arabicFontSize >= 42}
            className="p-1.5 text-slate-600 hover:text-slate-900 disabled:opacity-40 rounded hover:bg-white transition-colors"
            title="Besarkan teks Arab"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
