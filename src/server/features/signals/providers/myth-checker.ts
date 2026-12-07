/** ClaimChecker over the local myth table: offline, instant, always on. */
import type { ClaimChecker } from '../types';
import { MYTHS } from '../myths';

/** Flags every myth found in the text or the isolated claims. */
export const mythChecker: ClaimChecker = {
  name: 'myths',
  check({ text, claims }) {
    const haystack = [text, ...claims].join('\n');
    return Promise.resolve(
      MYTHS.filter((myth) => myth.patterns.some((pattern) => pattern.test(haystack))).map(
        (myth) => ({
          kind: 'claim' as const,
          status: 'false' as const,
          title: myth.title,
          detail: myth.detail,
          source: myth.source,
        }),
      ),
    );
  },
};
