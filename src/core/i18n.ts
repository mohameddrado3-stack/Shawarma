import arEG from '../data/translations/ar-EG.json';

type TranslationKey = keyof typeof arEG;

export function t(key: TranslationKey): string {
  return arEG[key];
}
