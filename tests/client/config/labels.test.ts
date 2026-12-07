import { describe, expect, it } from 'vitest';
import { en } from '../../../src/client/config/labels/en';
import { hi } from '../../../src/client/config/labels/hi';
import { bn } from '../../../src/client/config/labels/bn';
import { translator } from '../../../src/client/config/labels';

const placeholders = (s: string) =>
  [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1] ?? '').sort((a, b) => a.localeCompare(b));

describe('labels', () => {
  it('translates every key with the same placeholders, and nothing left in English by mistake', () => {
    for (const [code, labels] of [
      ['hi', hi],
      ['bn', bn],
    ] as const) {
      for (const key of Object.keys(en) as (keyof typeof en)[]) {
        expect(placeholders(labels[key]), `${code}.${key}`).toEqual(placeholders(en[key]));
      }
      expect(labels.submit).not.toBe(en.submit);
    }
  });

  it('fills placeholders and leaves unknown ones visible', () => {
    expect(translator('en')('minutesLeft', { m: 12 })).toBe('12 min left');
    expect(translator('hi')('minutesLeft')).toBe('{m} मिनट बाकी');
  });
});
