import { useState, useEffect, useRef } from 'react';
import { useLanguageStore } from '../store/languageStore';
import { translateText, translateBatch } from '../utils/googleTranslate';

/** Translate a single string whenever language changes. */
export function useAutoTranslate(text: string): string {
  const { language } = useLanguageStore();
  const [out, setOut] = useState(text);
  const latestText = useRef(text);
  latestText.current = text;

  useEffect(() => {
    if (language === 'en') { setOut(latestText.current); return; }
    let cancelled = false;
    translateText(latestText.current, language).then(v => { if (!cancelled) setOut(v); });
    return () => { cancelled = true; };
  }, [text, language]);

  return out;
}

/** Translate a record of strings whenever language changes. */
export function useAutoTranslateBatch<K extends string>(
  texts: Record<K, string>
): Record<K, string> {
  const { language } = useLanguageStore();
  const [out, setOut] = useState<Record<K, string>>(texts);
  const stableKey = JSON.stringify(texts);

  useEffect(() => {
    if (language === 'en') { setOut(texts); return; }
    let cancelled = false;
    translateBatch(texts as Record<string, string>, language).then(v => {
      if (!cancelled) setOut(v as Record<K, string>);
    });
    return () => { cancelled = true; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stableKey, language]);

  return out;
}
