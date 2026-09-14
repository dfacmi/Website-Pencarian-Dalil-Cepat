import React from 'react';
import { Search, X, Sparkles } from 'lucide-react';

interface SearchBarProps {
  query: string;
  onChange: (val: string) => void;
  onSearch: (overrideQuery?: string) => void;
  isLoading: boolean;
  onClear: () => void;
  suggestedKeywords?: string[];
}

export const SearchBar: React.FC<SearchBarProps> = ({
  query,
  onChange,
  onSearch,
  isLoading,
  onClear,
  suggestedKeywords,
}) => {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onSearch();
    }
  };

  const samplePrompts = suggestedKeywords && suggestedKeywords.length > 0
    ? suggestedKeywords
    : [
        'dalil tentang zakat',
        'ayat tentang sabar',
        'hadis tentang menuntut ilmu',
        'berbakti kepada orang tua',
        'keutamaan shalat',
        'kejujuran dan amanah',
        'bersyukur atas nikmat',
      ];

  return (
    <div className="w-full">
      <form onSubmit={handleSubmit} className="relative">
        <div className="relative flex items-center shadow-xs rounded-2xl bg-white border-2 border-slate-300 focus-within:border-blue-600 focus-within:ring-4 focus-within:ring-blue-100 transition-all duration-200">
          <div className="pl-4.5 pr-2 text-slate-400 pointer-events-none flex items-center">
            <Search className="w-5 h-5 text-blue-700" />
          </div>

          <input
            id="search-dalil-input"
            type="text"
            value={query}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Cari topik atau pertanyaan (contoh: 'dalil tentang zakat', 'ayat sabar')..."
            className="w-full py-3.5 pr-28 text-slate-800 placeholder-slate-400 bg-transparent text-sm sm:text-base focus:outline-hidden"
            disabled={isLoading}
          />

          <div className="absolute right-2.5 flex items-center gap-1.5">
            {query && !isLoading && (
              <button
                id="btn-clear-search"
                type="button"
                onClick={onClear}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors"
                title="Hapus pencarian"
              >
                <X className="w-4 h-4" />
              </button>
            )}

            <button
              id="btn-submit-search"
              type="submit"
              disabled={isLoading || !query.trim()}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-700 hover:bg-blue-800 disabled:bg-slate-200 text-white disabled:text-slate-400 text-xs sm:text-sm font-semibold rounded-xl transition-colors shadow-xs"
            >
              {isLoading ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  <span>Mencari...</span>
                </>
              ) : (
                <>
                  <span>Cari Dalil</span>
                </>
              )}
            </button>
          </div>
        </div>
      </form>

      {/* Suggested Prompt Chips */}
      <div className="mt-3 flex items-center gap-1.5 overflow-x-auto pb-1 text-xs no-scrollbar">
        <span className="text-slate-400 font-medium shrink-0 flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-orange-500" />
          Contoh:
        </span>
        {samplePrompts.map((prompt) => (
          <button
            key={prompt}
            id={`chip-${prompt.replace(/\s+/g, '-').toLowerCase()}`}
            type="button"
            onClick={() => {
              onChange(prompt);
              onSearch(prompt);
            }}
            className="shrink-0 px-2.5 py-1 rounded-full bg-slate-100 hover:bg-orange-50 hover:text-orange-900 hover:border-orange-200 text-slate-600 border border-slate-200 transition-colors text-xs font-medium"
          >
            {prompt}
          </button>
        ))}
      </div>
    </div>
  );
};
