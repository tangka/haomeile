import { APPEAL_TIME_MESSAGES } from '../shared/appeal-times';
import { GUIDE_MESSAGES } from '../shared/guides';
import { normalizeText, tr, type Locale } from '../shared/i18n';

// Long page copy is only needed to render English templates. Keeping it out of
// shared/i18n keeps it out of the scripts every browser downloads.
const messages = new Map(
  Object.entries({ ...GUIDE_MESSAGES, ...APPEAL_TIME_MESSAGES }).map(
    ([zh, en]) => [normalizeText(zh), en],
  ),
);

export function trTemplate(text: string, locale: Locale): string {
  const translated = tr(text, locale);
  if (locale !== 'en' || translated !== text) return translated;
  return messages.get(normalizeText(text)) ?? text;
}
