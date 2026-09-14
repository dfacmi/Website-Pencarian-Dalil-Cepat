import { DalilItem } from '../types/dalil';

/**
 * Deduplicate an array of DalilItem objects based on:
 * 1. Unique ID
 * 2. Normalized Title / Reference
 * 3. Exact Arabic Text start snippet
 */
export function deduplicateDalilItems(items: DalilItem[]): DalilItem[] {
  if (!items || items.length === 0) return [];

  const seenIds = new Set<string>();
  const seenTitles = new Set<string>();
  const seenArabic = new Set<string>();
  const uniqueList: DalilItem[] = [];

  for (const item of items) {
    if (!item) continue;

    const id = (item.id || '').trim();
    const normalizedTitle = (item.title || '').trim().toLowerCase();
    const normalizedArabic = (item.arabicText || '').replace(/\s+/g, ' ').trim().slice(0, 40);

    // Check duplicate by id
    if (id && seenIds.has(id)) {
      continue;
    }

    // Check duplicate by title
    if (normalizedTitle && seenTitles.has(normalizedTitle)) {
      continue;
    }

    // Check duplicate by arabic snippet
    if (normalizedArabic && seenArabic.has(normalizedArabic)) {
      continue;
    }

    if (id) seenIds.add(id);
    if (normalizedTitle) seenTitles.add(normalizedTitle);
    if (normalizedArabic) seenArabic.add(normalizedArabic);

    uniqueList.push(item);
  }

  return uniqueList;
}
