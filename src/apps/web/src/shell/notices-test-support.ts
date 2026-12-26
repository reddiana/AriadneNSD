// Notices for the tests: what the user is told, with the level the editor shows it in.
import type { Locale } from '@ariadne-nsd/core';

import type { NoticeKind } from '../editor-contract';
import { shellMessage } from './messages';
import type { Notices } from './notices';
import { createNotices } from './notices';

/** How the editor shows a kind of notice (03-editor 2.7), written out for the tests. */
export const shownLevels: Readonly<Record<NoticeKind, 'info' | 'warn'>> = {
  reason: 'warn',
  notice: 'info',
  warning: 'warn',
};

/** Notices that put `level: sentence` in `told`. */
export const noticesInto = (told: string[], locale: Locale = 'en'): Notices =>
  createNotices(
    (key, values) => shellMessage(locale, key, values),
    (sentence, kind) => {
      told.push(`${shownLevels[kind]}: ${sentence}`);
    },
  );
