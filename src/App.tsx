import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Header } from './components/Header';
import { SearchBar } from './components/SearchBar';
import { FilterBar } from './components/FilterBar';
import { DalilCard } from './components/DalilCard';
import { EmptyState } from './components/EmptyState';
import { LoadingState } from './components/LoadingState';
import { UnverifiedState } from './components/UnverifiedState';
import { EthicsModal } from './components/EthicsModal';
import { BookmarksView } from './components/BookmarksView';
import { DalilItem, FilterType, SearchResponse } from './types/dalil';
import { VERIFIED_DALIL_DATABASE } from './data/verifiedDalil';
import { deduplicateDalilItems } from './utils/dalilUtils';
import { Sparkles, AlertCircle, RefreshCw, CheckCircle2 } from 'lucide-react';

const STORAGE_KEY_BOOKMARKS = 'pencarian_dalil_bookmarks_v1';
const STORAGE_KEY_FONT_SIZE = 'pencarian_dalil_arabic_font_size';

export default function App() {
  const [query, setQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Search Results State
  const [searchResults, setSearchResults] = useState<DalilItem[]>([]);
  const [intentSummary, setIntentSummary] = useState<string | null>(null);
  const [unverifiedWarning, setUnverifiedWarning] = useState<string | null>(null);
  const [suggestedKeywords, setSuggestedKeywords] = useState<string[]>([]);
  const [hasSearched, setHasSearched] = useState(false);

  // Bookmarks State
  const [savedDalilList, setSavedDalilList] = useState<DalilItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_BOOKMARKS);
      const parsed = saved ? JSON.parse(saved) : [];
      return deduplicateDalilItems(Array.isArray(parsed) ? parsed : []);
    } catch {
      return [];
    }
  });
  const [showBookmarks, setShowBookmarks] = useState(false);

  // Arabic Font Size
  const [arabicFontSize, setArabicFontSize] = useState<number>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_FONT_SIZE);
      return saved ? parseInt(saved, 10) : 26;
    } catch {
      return 26;
    }
  });

  // Modals & Toasts
  const [showEthicsModal, setShowEthicsModal] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Save bookmarks to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_BOOKMARKS, JSON.stringify(savedDalilList));
    } catch (err) {
      console.error('Failed to save bookmarks:', err);
    }
  }, [savedDalilList]);

  // Save font size to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_FONT_SIZE, arabicFontSize.toString());
    } catch (err) {
      console.error('Failed to save font size:', err);
    }
  }, [arabicFontSize]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 2800);
  }, []);

  const handleToggleBookmark = useCallback((id: string) => {
    setSavedDalilList((prev) => {
      const existing = prev.find((item) => item.id === id);
      if (existing) {
        showToast(`Dihapus dari simpanan`);
        return prev.filter((item) => item.id !== id);
      } else {
        // Find in search results or in local database
        const target =
          searchResults.find((item) => item.id === id) ||
          VERIFIED_DALIL_DATABASE.find((item) => item.id === id);
        if (target) {
          showToast(`Dalil berhasil disimpan ke koleksi`);
          return deduplicateDalilItems([...prev, target]);
        }
        return prev;
      }
    });
  }, [searchResults, showToast]);

  const handleClearAllBookmarks = useCallback(() => {
    if (window.confirm('Hapus semua dalil yang tersimpan?')) {
      setSavedDalilList([]);
      showToast('Koleksi simpanan telah dikosongkan.');
    }
  }, [showToast]);

  // Search function
  const handleSearch = async (overrideQuery?: string) => {
    const term = (overrideQuery !== undefined ? overrideQuery : query).trim();
    if (!term) return;

    if (overrideQuery !== undefined) {
      setQuery(overrideQuery);
    }

    setShowBookmarks(false);
    setIsLoading(true);
    setErrorMessage(null);
    setUnverifiedWarning(null);

    try {
      const response = await fetch('/api/search', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          query: term,
          filter: activeFilter,
        }),
      });

      if (!response.ok) {
        throw new Error(`Gagal menghubungi server pencarian (Status: ${response.status})`);
      }

      const data: SearchResponse = await response.json();

      const uniqueResults = deduplicateDalilItems(data.results || []);
      setSearchResults(uniqueResults);
      setIntentSummary(data.intentSummary || null);
      setUnverifiedWarning(data.unverifiedWarning || null);
      if (data.suggestedKeywords && data.suggestedKeywords.length > 0) {
        setSuggestedKeywords(data.suggestedKeywords);
      }
      setHasSearched(true);
    } catch (err: any) {
      console.warn('Network/API search fallback to local verified database:', err);
      const normalized = term.toLowerCase().trim();
      const tokens = normalized.split(/\s+/).filter((t) => t.length > 1);

      const localMatches = VERIFIED_DALIL_DATABASE.filter((item) => {
        if (activeFilter === 'quran' && item.sourceType !== 'quran') return false;
        if (activeFilter === 'hadits' && item.sourceType !== 'hadits') return false;

        const titleLower = item.title.toLowerCase();
        const refLower = item.reference.toLowerCase();
        const transLower = item.translationId.toLowerCase();
        const relLower = item.relevanceExplanation.toLowerCase();
        const tagsLower = item.topicTags.map((t) => t.toLowerCase());

        // Full match
        if (
          titleLower.includes(normalized) ||
          refLower.includes(normalized) ||
          tagsLower.some((t) => t.includes(normalized)) ||
          transLower.includes(normalized) ||
          relLower.includes(normalized)
        ) {
          return true;
        }

        // Token match
        return tokens.some(
          (tok) =>
            titleLower.includes(tok) ||
            refLower.includes(tok) ||
            tagsLower.some((t) => t.includes(tok)) ||
            transLower.includes(tok)
        );
      });

      const uniqueLocalMatches = deduplicateDalilItems(localMatches);
      if (uniqueLocalMatches.length > 0) {
        setSearchResults(uniqueLocalMatches);
        setIntentSummary(
          `Menampilkan rujukan dalil terverifikasi langsung dari pangkalan data Pondok Darul Fithrah untuk "${term}".`
        );
        setUnverifiedWarning(null);
      } else {
        setSearchResults([]);
        setUnverifiedWarning('Sumber dalil tidak dapat diverifikasi, sehingga tidak ditampilkan.');
      }
      setHasSearched(true);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearSearch = () => {
    setQuery('');
    setSearchResults([]);
    setIntentSummary(null);
    setUnverifiedWarning(null);
    setHasSearched(false);
    setErrorMessage(null);
  };

  // Filtered results based on activeFilter tab
  const filteredResults = useMemo(() => {
    const list =
      activeFilter === 'all'
        ? searchResults
        : searchResults.filter((item) => item.sourceType === activeFilter);
    return deduplicateDalilItems(list);
  }, [searchResults, activeFilter]);

  // Counts for tabs
  const filterCounts = useMemo(() => {
    const qCount = searchResults.filter((i) => i.sourceType === 'quran').length;
    const hCount = searchResults.filter((i) => i.sourceType === 'hadits').length;
    return {
      all: searchResults.length,
      quran: qCount,
      hadits: hCount,
    };
  }, [searchResults]);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans-body">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 px-4 py-2.5 bg-slate-900 text-white text-xs sm:text-sm font-medium rounded-xl shadow-lg animate-in fade-in slide-in-from-bottom-2 duration-150">
          <CheckCircle2 className="w-4 h-4 text-orange-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main Top Header */}
      <Header
        onOpenEthicsModal={() => setShowEthicsModal(true)}
        savedCount={savedDalilList.length}
        showBookmarks={showBookmarks}
        onToggleBookmarks={() => setShowBookmarks(!showBookmarks)}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {/* Search Bar Section */}
        <section className="space-y-3">
          <SearchBar
            query={query}
            onChange={setQuery}
            onSearch={handleSearch}
            isLoading={isLoading}
            onClear={handleClearSearch}
            suggestedKeywords={suggestedKeywords}
          />
        </section>

        {/* View Mode: Bookmarks or Search Results */}
        {showBookmarks ? (
          <BookmarksView
            bookmarks={savedDalilList}
            arabicFontSize={arabicFontSize}
            onToggleBookmark={handleToggleBookmark}
            onClose={() => setShowBookmarks(false)}
            onClearAll={handleClearAllBookmarks}
            onCopyNotice={showToast}
          />
        ) : (
          <>
            {/* Loading State */}
            {isLoading && <LoadingState />}

            {/* Error State */}
            {!isLoading && errorMessage && (
              <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs sm:text-sm flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
                <button
                  id="btn-retry-search"
                  type="button"
                  onClick={() => handleSearch()}
                  className="inline-flex items-center gap-1 px-3 py-1 bg-red-100 hover:bg-red-200 text-red-900 rounded-lg text-xs font-semibold transition-colors"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Coba Lagi</span>
                </button>
              </div>
            )}

            {/* Empty State before any search */}
            {!isLoading && !hasSearched && (
              <EmptyState onSelectPrompt={(prompt) => handleSearch(prompt)} />
            )}

            {/* Search Results Display */}
            {!isLoading && hasSearched && (
              <div className="space-y-6">
                {/* AI Intent Summary Card */}
                {intentSummary && (
                  <div className="p-3.5 sm:p-4 rounded-xl bg-blue-50/70 border border-blue-200 text-xs sm:text-sm text-slate-800 flex items-start gap-2.5">
                    <Sparkles className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold text-blue-950">Pemahaman Topik: </span>
                      <span>{intentSummary}</span>
                    </div>
                  </div>
                )}

                {/* Unverified State if unverifiedWarning is present and no results found */}
                {unverifiedWarning && filteredResults.length === 0 ? (
                  <UnverifiedState
                    query={query}
                    onSelectPrompt={(p) => handleSearch(p)}
                  />
                ) : (
                  <>
                    {/* Filter Bar with Counts and Arabic Font Sizing */}
                    <FilterBar
                      currentFilter={activeFilter}
                      onSelectFilter={setActiveFilter}
                      counts={filterCounts}
                      arabicFontSize={arabicFontSize}
                      onIncreaseFontSize={() =>
                        setArabicFontSize((prev) => Math.min(42, prev + 2))
                      }
                      onDecreaseFontSize={() =>
                        setArabicFontSize((prev) => Math.max(20, prev - 2))
                      }
                    />

                    {/* Results List */}
                    {filteredResults.length > 0 ? (
                      <div className="space-y-5">
                        {filteredResults.map((dalil, index) => (
                          <DalilCard
                            key={`dalil-${dalil.id || index}`}
                            dalil={dalil}
                            arabicFontSize={arabicFontSize}
                            isBookmarked={savedDalilList.some((s) => s.id === dalil.id)}
                            onToggleBookmark={handleToggleBookmark}
                            onCopyNotice={showToast}
                          />
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-12 bg-white rounded-2xl border border-slate-200 p-6 space-y-2">
                        <p className="text-sm font-semibold text-slate-700">
                          Tidak ada dalil kategori {activeFilter === 'quran' ? "Al-Qur'an" : 'Hadis'} untuk pencarian ini.
                        </p>
                        <button
                          id="btn-switch-to-all-filters"
                          type="button"
                          onClick={() => setActiveFilter('all')}
                          className="text-xs text-blue-700 hover:text-blue-900 font-semibold underline"
                        >
                          Tampilkan Semua Dalil ({filterCounts.all})
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-6 mt-12 text-center text-xs text-slate-500">
        <div className="max-w-4xl mx-auto px-4 space-y-2">
          <div className="flex items-center justify-center gap-2 flex-wrap text-slate-800 font-bold">
            <span className="text-blue-800">Pencarian Dalil Cepat</span>
            <span>•</span>
            <span className="text-orange-600 font-extrabold">Pondok Darul Fithrah Tahfidz & IT</span>
          </div>
          <p className="text-slate-500 max-w-xl mx-auto">
            Memadukan hafalan Al-Qur’an bersanad shahih (Tahfidz) dengan kemudahan teknologi informasi (IT). Rujukan teks diselaraskan dengan Mushaf Standar Kemenag & Kutubus Sittah.
          </p>
          <p className="text-[11px] text-slate-400">
            Tautan verifikasi mandiri via pustaka terbuka Quran.com & Sunnah.com
          </p>
        </div>
      </footer>

      {/* Verification & Amanah Ilmiah Modal */}
      <EthicsModal
        isOpen={showEthicsModal}
        onClose={() => setShowEthicsModal(false)}
      />
    </div>
  );
}
