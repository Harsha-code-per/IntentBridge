import { describe, expect, it } from 'vitest';
import {
  EMPTY_FIELDS,
  fromExample,
  toRequest,
  validate,
} from '../../../src/client/hooks/useIntakeForm';
import { pathOf, routeOf } from '../../../src/client/hooks/useRoute';
import { EXAMPLES } from '../../../src/shared/config/examples';
import { bridgeRequestSchema } from '../../../src/shared/schemas/intake';

describe('intake form rules', () => {
  it('needs words or an attachment, and a whole number of minutes', () => {
    expect(validate(EMPTY_FIELDS)).toEqual({ text: 'errorEmpty' });
    expect(validate({ ...EMPTY_FIELDS, text: '  ' })).toEqual({ text: 'errorEmpty' });
    const withFile = {
      ...EMPTY_FIELDS,
      attachments: [
        {
          id: '1',
          name: 'a',
          attachment: { kind: 'image' as const, mimeType: 'image/png', data: 'A' },
        },
      ],
    };
    expect(validate(withFile)).toEqual({});
    expect(validate({ ...EMPTY_FIELDS, text: 'x', onset: '4.5' })).toEqual({ onset: 'errorOnset' });
    expect(validate({ ...EMPTY_FIELDS, text: 'x', onset: '99999' })).toEqual({
      onset: 'errorOnset',
    });
    expect(validate({ ...EMPTY_FIELDS, text: 'x', onset: ' 15 ' })).toEqual({});
  });

  it('builds a request the server schema accepts, for every example', () => {
    for (const example of EXAMPLES) {
      const request = toRequest(fromExample(example), example.context.language ?? 'en');
      expect(bridgeRequestSchema.parse(request), example.id).toEqual(request);
    }
    const located = toRequest(
      { ...EMPTY_FIELDS, text: ' hi ', location: { lat: 1, lon: 2 } },
      'hi',
    );
    expect(located).toEqual({
      text: 'hi',
      attachments: [],
      context: {
        language: 'hi',
        helper: 'bystander',
        setting: 'home',
        location: { lat: 1, lon: 2 },
      },
    });
  });

  it('fills defaults for an example without context', () => {
    expect(fromExample({ id: 'x', label: 'x', lang: 'en', text: 't', context: {} })).toMatchObject({
      helper: 'bystander',
      setting: 'home',
      onset: '',
    });
  });
});

describe('routes', () => {
  it('maps paths both ways', () => {
    expect(routeOf('/app')).toBe('bridge');
    expect(routeOf('/anything')).toBe('landing');
    expect(pathOf('bridge')).toBe('/app');
  });
});
