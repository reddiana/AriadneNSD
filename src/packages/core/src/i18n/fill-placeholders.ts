// Fills `{name}` placeholders of a catalog text. In Korean texts a placeholder may be followed by a
// particle written in both forms (`{name}을(를)`, BUG-26): the form that fits the value's last sound is chosen.

type Jong = 'none' | 'jong' | 'rieul';

/** Latin letters read as a letter name in Korean: 엘 · 엠 · 엔 · 알 end in a final consonant (rieul: 엘 · 알). */
const letterJong: Readonly<Record<string, Jong>> = { l: 'rieul', r: 'rieul', m: 'jong', n: 'jong' };

/** Digits read in Korean: 0 영 · 1 일 · 3 삼 · 6 육 · 7 칠 · 8 팔 end in a final consonant (rieul: 1 · 8). */
const digitJong: Readonly<Record<string, Jong>> = {
  '0': 'jong',
  '1': 'rieul',
  '3': 'jong',
  '6': 'jong',
  '7': 'jong',
  '8': 'rieul',
};

/**
 * The final consonant of the last readable character of a name: a Hangul syllable by its code
 * point, a digit by its Korean reading, a Latin letter by its Korean letter name (BUG-26). Marks
 * such as `_` `)` `"` are skipped; a name with nothing readable has none.
 */
function jongOf(value: string): Jong {
  for (let index = value.length - 1; index >= 0; index -= 1) {
    const char = value.charAt(index);
    const code = value.charCodeAt(index);
    if (code >= 0xac00 && code <= 0xd7a3) {
      const final = (code - 0xac00) % 28;
      return final === 0 ? 'none' : final === 8 ? 'rieul' : 'jong';
    }
    if (/[0-9]/.test(char)) {
      return digitJong[char] ?? 'none';
    }
    if (/[A-Za-z]/.test(char)) {
      return letterJong[char.toLowerCase()] ?? 'none';
    }
  }
  return 'none';
}

const particles: Readonly<Record<string, readonly [withJong: string, without: string]>> = {
  '을(를)': ['을', '를'],
  '이(가)': ['이', '가'],
  '은(는)': ['은', '는'],
  '와(과)': ['과', '와'],
  '으로(로)': ['으로', '로'],
};

/** A placeholder, the closing marks right after it, then an optional particle with both forms. */
const pattern = /\{(\w+)\}([”"’')\]」』]*)(을\(를\)|이\(가\)|은\(는\)|와\(과\)|으로\(로\))?/g;

/**
 * Replaces `{name}` with `values[name]`; a placeholder without a value stays as it is. A particle
 * pair after a placeholder (`을(를)` · `이(가)` · `은(는)` · `와(과)` · `으로(로)`) becomes the one
 * form that fits the value's last sound, also behind closing quotes (`“{name}”을(를)`).
 */
export function fillPlaceholders(
  text: string,
  values: Readonly<Record<string, string | number | undefined>>,
): string {
  return text.replace(pattern, (whole, name: string, marks: string, particle?: string) => {
    const value = values[name];
    if (value === undefined) {
      return whole;
    }
    const filled = String(value);
    if (particle === undefined) {
      return filled + marks;
    }
    const [withJong, without] = particles[particle] ?? [particle, particle];
    const jong = jongOf(filled);
    const form =
      particle === '으로(로)'
        ? jong === 'jong'
          ? withJong
          : without
        : jong === 'none'
          ? without
          : withJong;
    return filled + marks + form;
  });
}
