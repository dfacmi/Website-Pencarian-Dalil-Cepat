export type SourceType = 'quran' | 'hadits';

export type FilterType = 'all' | 'quran' | 'hadits';

export interface DalilItem {
  id: string;
  sourceType: SourceType;
  title: string; // e.g. "QS. Al-Baqarah: 153" or "HR. Al-Bukhari No. 71"
  reference: string; // e.g. "Surah ke-2, Ayat 153 (Juz 2)" or "Shahih Al-Bukhari, Kitab Al-'Ilm"
  arabicText: string; // Authentic Arabic text with harakat
  translationId: string; // Indonesian translation
  relevanceExplanation: string; // Penjelasan relevansi dengan pertanyaan/topik
  sourceUrl: string; // Link to quran.com or sunnah.com
  sourceLabel: string; // e.g. "Quran.com (Ayat & Tafsir)" or "Sunnah.com (Rujukan Hadits)"
  authenticityStatus: string; // e.g. "Mutawatir / Kalamullah" or "Shahih (HR. Bukhari)"
  narrator?: string; // e.g. "Abu Hurairah r.a."
  topicTags: string[];
  isVerified: boolean;
  notes?: string;
}

export interface SearchResponse {
  query: string;
  filter: FilterType;
  totalFound: number;
  results: DalilItem[];
  unverifiedWarning?: string | null;
  intentSummary?: string;
  suggestedKeywords?: string[];
}
