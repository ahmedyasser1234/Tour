import translate from 'google-translate-api-x';

const targetLanguages = ['en', 'ar', 'ru', 'it', 'de', 'fr'];

export async function autoTranslate(text: string): Promise<string> {
  if (!text) return text;
  
  // If it's already a JSON translation object, don't re-translate
  try {
    const parsed = JSON.parse(text);
    if (parsed.ar || parsed.en) {
      return text;
    }
  } catch (e) {
    // Proceed with translation
  }

  const result: Record<string, string> = {};
  
  try {
    for (const lang of targetLanguages) {
      try {
        const res = await translate(text, { to: lang });
        result[lang] = res.text;
      } catch (err: any) {
        console.warn(`[Translation] Skipping ${lang} (Timeout/Network issue). Using original text.`);
        result[lang] = text; // fallback to original
      }
    }
    return JSON.stringify(result);
  } catch (error) {
    console.warn('[Translation] Auto-translation failed completely. Using original text.');
    return text; // fallback to original string
  }
}

export function parseTranslation(text: string, lang: string): string {
  if (!text) return text;
  try {
    const parsed = JSON.parse(text);
    return parsed[lang] || parsed['ar'] || parsed['en'] || text;
  } catch (e) {
    return text;
  }
}

export function parseEntityTranslations(entity: any, lang: string, fields: string[]) {
  if (!entity) return entity;
  const parsedEntity = { ...entity };
  for (const field of fields) {
    if (parsedEntity[field]) {
      parsedEntity[field] = parseTranslation(parsedEntity[field], lang);
    }
  }
  return parsedEntity;
}
