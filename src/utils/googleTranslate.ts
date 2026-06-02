const cache = new Map<string, string>();

export async function translateText(text: string, targetLang: string): Promise<string> {
  if (targetLang === 'en' || !text.trim()) return text;
  const key = `${targetLang}:${text}`;
  if (cache.has(key)) return cache.get(key)!;
  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${targetLang}&dt=t&q=${encodeURIComponent(text)}`;
    const res = await fetch(url);
    const data = await res.json();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const result: string = (data[0] as any[]).map((s: any) => s[0]).join('');
    cache.set(key, result);
    return result;
  } catch {
    return text;
  }
}

export async function translateBatch(
  texts: Record<string, string>,
  targetLang: string
): Promise<Record<string, string>> {
  if (targetLang === 'en') return texts;
  const entries = await Promise.all(
    Object.entries(texts).map(async ([k, v]) => [k, await translateText(v, targetLang)] as const)
  );
  return Object.fromEntries(entries);
}
