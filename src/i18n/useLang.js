import { useEffect } from 'react';
import { useAppStore } from '../store/appStore.js';
import { TRANSLATIONS } from './translations.js';

export function useLang() {
  const { settings } = useAppStore();
  const lang  = settings.language ?? 'en';
  const t     = TRANSLATIONS[lang] ?? TRANSLATIONS.en;
  const isRTL = lang === 'ar';
  return { t, lang, isRTL };
}

// Drop this once in App to keep <html dir> in sync with Zustand
export function useApplyRTL() {
  const { isRTL, lang } = useLang();
  useEffect(() => {
    document.documentElement.dir  = isRTL ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  }, [isRTL, lang]);
}
