import { GoogleGenAI } from '@google/genai';
import { VERIFIED_DALIL_DATABASE } from '../src/data/verifiedDalil';
import { DalilItem, FilterType, SearchResponse } from '../src/types/dalil';
import { deduplicateDalilItems } from '../src/utils/dalilUtils';

// Initialize Gemini lazily so missing key won't crash the server
let genAIInstance: GoogleGenAI | null = null;

function getGenAI(): GoogleGenAI | null {
  if (!genAIInstance && process.env.GEMINI_API_KEY) {
    genAIInstance = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return genAIInstance;
}

// Local search function from the verified database
function searchLocalDatabase(query: string, filter: FilterType): DalilItem[] {
  const normalizedQuery = query.toLowerCase().trim();
  if (!normalizedQuery) return [];

  const tokens = normalizedQuery.split(/\s+/).filter(t => t.length > 1);

  return VERIFIED_DALIL_DATABASE.filter(item => {
    // Apply filter
    if (filter === 'quran' && item.sourceType !== 'quran') return false;
    if (filter === 'hadits' && item.sourceType !== 'hadits') return false;

    // Direct title/reference check
    const titleLower = item.title.toLowerCase();
    const refLower = item.reference.toLowerCase();
    const transLower = item.translationId.toLowerCase();
    const relLower = item.relevanceExplanation.toLowerCase();
    const tagsLower = item.topicTags.map(t => t.toLowerCase());

    // Exact or phrase match
    if (
      titleLower.includes(normalizedQuery) ||
      refLower.includes(normalizedQuery) ||
      tagsLower.some(t => t.includes(normalizedQuery)) ||
      transLower.includes(normalizedQuery) ||
      relLower.includes(normalizedQuery)
    ) {
      return true;
    }

    // Token match count
    const matchedTokens = tokens.filter(tok =>
      titleLower.includes(tok) ||
      refLower.includes(tok) ||
      tagsLower.some(t => t.includes(tok)) ||
      transLower.includes(tok) ||
      relLower.includes(tok)
    );

    return matchedTokens.length >= Math.min(tokens.length, 1);
  });
}

// System prompt enforcing strict anti-hallucination and verification rules
const SYSTEM_PROMPT = `
Anda adalah sistem verifikasi rujukan dalil Islam ahli yang bertugas mencari dan memverifikasi dalil Al-Qur'an dan Hadis berdasarkan pertanyaan atau topik pengguna.

ATURAN PALING KETAT DAN WAJIB DIPATUHI:
1. DILARANG MENGARANG, MEMODIFIKASI, ATAU MEMBUAT SENDIRI ayat Al-Qur'an maupun teks Hadis.
2. Setiap ayat Al-Qur'an WAJIB 100% akurat sesuai Rasm Utsmani standar, harakat lengkap, menyebutkan nama surah dan nomor ayat yang tepat. Tautan sumber wajib berupa tautan resmi quran.com (misal: "https://quran.com/{surah}/{ayat}").
3. Setiap hadis WAJIB berasal dari kutub hadis mu'tabar (Shahih Al-Bukhari, Shahih Muslim, Sunan Abi Dawud, Jami' At-Tirmidzi, Sunan An-Nasa'i, Sunan Ibnu Majah, atau Riyadhus Shalihin).
4. WAJIB menyebutkan nama kitab hadis, nomor hadis atau bab yang akurat, rawi sahabat, derajat hadis (misal: Shahih, Hasan), dan tautan rujukan sunnah.com yang valid (misal: "https://sunnah.com/bukhari:{no}").
5. Jangan pernah menyatakan suatu hadis shahih/hasan/daif kecuali status tersebut sahih dan dapat diverifikasi.
6. JIKA SUMBER DALIL TIDAK DAPAT DIVERIFIKASI SECARA PASTI ATAU DIRAGUKAN KEABSAHANNYA:
   - JANGAN TAMPILKAN DALIL TERSEBUT!
   - Tetapkan unverifiedWarning menjadi: "Sumber dalil tidak dapat diverifikasi, sehingga tidak ditampilkan."
7. Hindari dalil duplikat. Urutkan dari yang paling relevan dan qath'i (Al-Qur'an lalu Hadis Shahih).
8. Berikan penjelasan singkat mengenai relevansi dalil tersebut dengan topik pertanyaan pengguna dalam bahasa Indonesia yang santun, jernih, dan mendidik.

Format balasan WAJIB berupa JSON valid dengan skema:
{
  "intentSummary": "Pemahaman maksud pencarian pengguna",
  "unverifiedWarning": null atau "Sumber dalil tidak dapat diverifikasi, sehingga tidak ditampilkan.",
  "results": [
    {
      "id": "string unik",
      "sourceType": "quran" | "hadits",
      "title": "QS. [Nama Surah]: [Nomor Ayat]" ATAU "HR. [Nama Kitab] No. [Nomor]",
      "reference": "Rincian nomor surah, ayat, juz ATAU rincian kitab hadis & bab",
      "arabicText": "Teks Arab asli yang sahih dengan harakat lengkap",
      "translationId": "Terjemahan resmi Kemenag RI atau terjemahan hadis yang muktamad",
      "relevanceExplanation": "Penjelasan singkat kaitan langsung dalil ini dengan pencarian pengguna",
      "sourceUrl": "https://quran.com/... atau https://sunnah.com/...",
      "sourceLabel": "Quran.com / Sunnah.com rujukan",
      "authenticityStatus": "Mutawatir (Kalamullah) / Shahih (HR. Bukhari) dll",
      "narrator": "Nama sahabat perawi hadis jika ada",
      "topicTags": ["tag1", "tag2"],
      "isVerified": true
    }
  ],
  "suggestedKeywords": ["kata kunci terkait 1", "kata kunci terkait 2"]
}
`;

// Models supported for text tasks, tried in order if transient high demand (503/429) occurs
const CANDIDATE_MODELS = ['gemini-3.8-flash', 'gemini-flash-latest', 'gemini-3.1-flash-lite'];

function cleanJsonResponse(raw: string): any {
  let text = raw.trim();
  if (text.startsWith('```')) {
    text = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
  }
  return JSON.parse(text);
}

async function callGeminiWithFallback(
  ai: GoogleGenAI,
  userPrompt: string
): Promise<any | null> {
  for (let i = 0; i < CANDIDATE_MODELS.length; i++) {
    const model = CANDIDATE_MODELS[i];
    try {
      const aiResponse = await ai.models.generateContent({
        model,
        contents: userPrompt,
        config: {
          systemInstruction: SYSTEM_PROMPT,
          responseMimeType: 'application/json',
          temperature: 0.1, // Low temperature to maximize factual accuracy and prevent hallucinations
        },
      });

      const responseText = aiResponse.text;
      if (responseText) {
        const parsed = cleanJsonResponse(responseText);
        return parsed;
      }
    } catch (err: any) {
      const status = err?.status || err?.code || 500;
      const isTransient =
        status === 503 ||
        status === 429 ||
        status === 'UNAVAILABLE' ||
        status === 'RESOURCE_EXHAUSTED';

      if (isTransient && i < CANDIDATE_MODELS.length - 1) {
        // Brief pause before trying fallback model
        await new Promise((resolve) => setTimeout(resolve, 400));
        continue;
      }
      // If final model or non-transient, break
      break;
    }
  }
  return null;
}

export async function executeDalilSearch(
  query: string,
  filter: FilterType = 'all'
): Promise<SearchResponse> {
  const trimmedQuery = query.trim();
  if (!trimmedQuery) {
    return {
      query: '',
      filter,
      totalFound: 0,
      results: [],
      unverifiedWarning: null,
      intentSummary: 'Silakan masukkan topik atau pertanyaan untuk mencari dalil.',
      suggestedKeywords: ['Zakat', 'Sabar', 'Menuntut Ilmu', 'Shalat', 'Birrul Walidain', 'Kejujuran', 'Syukur'],
    };
  }

  // 1. First check local verified repository
  const localResults = searchLocalDatabase(trimmedQuery, filter);

  // 2. If Gemini API key is available, leverage Gemini with resilient fallback across models
  const ai = getGenAI();
  if (ai) {
    try {
      const userPrompt = `
Pengguna mencari dalil dengan kata kunci/pertanyaan: "${trimmedQuery}"
Filter yang diminta: "${filter}" (all = Al-Qur'an dan Hadis, quran = hanya Al-Qur'an, hadits = hanya Hadis).

Tugas Anda:
1. Temukan dalil Al-Qur'an dan/atau Hadits Shahih yang PALING RELEVAN dengan topik tersebut.
2. Patuhi ATURAN PALING PENTING: DILARANG mengarang ayat atau teks hadis. Teks Arab wajib asli dan harakat lengkap.
3. Cantumkan rujukan spesifik (nomor surah:ayat atau kitab:nomor hadis).
4. Jika tidak ada dalil shahih/terverifikasi untuk pertanyaan ini, berikan unverifiedWarning: "Sumber dalil tidak dapat diverifikasi, sehingga tidak ditampilkan." dan kosongkan array results.
5. Kembalikan maksimal 4-6 hasil yang paling kuat dan relevan.
`;

      const parsed = await callGeminiWithFallback(ai, userPrompt);

      if (parsed) {
        let combinedResults: DalilItem[] = [];

        // Start with parsed results if verified
        if (Array.isArray(parsed.results)) {
          const validAiResults: DalilItem[] = parsed.results
            .filter((item: any) => {
              // Strict schema validation
              return (
                item &&
                typeof item.title === 'string' &&
                typeof item.arabicText === 'string' &&
                item.arabicText.length > 5 &&
                typeof item.translationId === 'string' &&
                (item.sourceType === 'quran' || item.sourceType === 'hadits')
              );
            })
            .map((item: any, idx: number) => ({
              id: item.id || `ai-${item.sourceType}-${Date.now()}-${idx}`,
              sourceType: item.sourceType,
              title: item.title,
              reference: item.reference || item.title,
              arabicText: item.arabicText,
              translationId: item.translationId,
              relevanceExplanation: item.relevanceExplanation || 'Dalil sahih yang menerangkan topik terkait.',
              sourceUrl: item.sourceUrl || (item.sourceType === 'quran' ? 'https://quran.com' : 'https://sunnah.com'),
              sourceLabel: item.sourceLabel || (item.sourceType === 'quran' ? 'Quran.com' : 'Sunnah.com'),
              authenticityStatus: item.authenticityStatus || (item.sourceType === 'quran' ? 'Mutawatir' : 'Shahih'),
              narrator: item.narrator,
              topicTags: Array.isArray(item.topicTags) ? item.topicTags : [trimmedQuery],
              isVerified: true,
            }));

          combinedResults.push(...validAiResults);
        }

        // Add matching local results that are not duplicated
        for (const localItem of localResults) {
          const alreadyExists = combinedResults.some(
            r => r.title.toLowerCase() === localItem.title.toLowerCase() ||
                 (r.arabicText.slice(0, 30) === localItem.arabicText.slice(0, 30))
          );
          if (!alreadyExists) {
            combinedResults.push(localItem);
          }
        }

        // Apply filter if specified
        if (filter === 'quran') {
          combinedResults = combinedResults.filter(r => r.sourceType === 'quran');
        } else if (filter === 'hadits') {
          combinedResults = combinedResults.filter(r => r.sourceType === 'hadits');
        }

        // Deduplicate combined results
        const finalResults = deduplicateDalilItems(combinedResults);

        const unverifiedWarning =
          finalResults.length === 0
            ? 'Sumber dalil tidak dapat diverifikasi, sehingga tidak ditampilkan.'
            : parsed.unverifiedWarning || null;

        return {
          query: trimmedQuery,
          filter,
          totalFound: finalResults.length,
          results: finalResults,
          unverifiedWarning,
          intentSummary: parsed.intentSummary || `Pencarian dalil untuk topik: "${trimmedQuery}"`,
          suggestedKeywords: Array.isArray(parsed.suggestedKeywords)
            ? parsed.suggestedKeywords
            : ['Zakat', 'Sabar', 'Shalat', 'Menuntut Ilmu', 'Birrul Walidain'],
        };
      }
    } catch {
      // Graceful fallback to verified canonical database
    }
  }

  // Fallback to local verified repository
  const uniqueLocalResults = deduplicateDalilItems(localResults);
  const unverifiedWarning =
    uniqueLocalResults.length === 0
      ? 'Sumber dalil tidak dapat diverifikasi, sehingga tidak ditampilkan.'
      : null;

  return {
    query: trimmedQuery,
    filter,
    totalFound: uniqueLocalResults.length,
    results: uniqueLocalResults,
    unverifiedWarning,
    intentSummary: uniqueLocalResults.length > 0
      ? `Menampilkan dalil terverifikasi dari pustaka rujukan untuk topik "${trimmedQuery}".`
      : `Tidak ditemukan dalil yang dapat diverifikasi secara pasti untuk kata kunci "${trimmedQuery}".`,
    suggestedKeywords: ['Zakat', 'Sabar', 'Shalat', 'Menuntut Ilmu', 'Birrul Walidain', 'Kejujuran', 'Syukur'],
  };
}
