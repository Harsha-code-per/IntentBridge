import { describe, expect, it, vi } from 'vitest';
import { ApiError, postBridge } from '../../../src/client/lib/api';
import { getTodayCount } from '../../../src/client/lib/stats';
import { fitWithin, kindOf, toAttachment, toBase64 } from '../../../src/client/lib/media';
import {
  handoffText,
  hospitalsLink,
  shareText,
  whatsappLink,
} from '../../../src/client/lib/handoff-text';
import { markQuotes } from '../../../src/client/lib/mark-quotes';
import { translator } from '../../../src/client/config/labels';
import { INPUT_LIMITS } from '../../../src/shared/config/input-limits';
import { STROKE_RESULT, fakeFetch } from '../fixtures';

const request = {
  text: 'x',
  attachments: [],
  context: { language: 'en' as const, helper: 'self' as const, setting: 'home' as const },
};

describe('api client', () => {
  it('returns a validated plan', async () => {
    await expect(postBridge(request, fakeFetch(STROKE_RESULT))).resolves.toEqual(STROKE_RESULT);
  });

  it('maps statuses to reasons the UI can act on', async () => {
    await expect(postBridge(request, fakeFetch({}, 429))).rejects.toMatchObject({ reason: 'busy' });
    await expect(postBridge(request, fakeFetch({}, 400))).rejects.toMatchObject({
      reason: 'invalid',
    });
    await expect(postBridge(request, fakeFetch({}, 500))).rejects.toMatchObject({
      reason: 'network',
    });
    const offline = vi.fn().mockRejectedValue(new TypeError('offline')) as unknown as typeof fetch;
    await expect(postBridge(request, offline)).rejects.toBeInstanceOf(ApiError);
  });

  it('refuses a response that breaks the contract', async () => {
    await expect(postBridge(request, fakeFetch({ headline: 1 }))).rejects.toThrow();
  });

  it('reads today’s count, or nothing', async () => {
    expect(await getTodayCount(fakeFetch({ total: 7 }))).toBe(7);
    expect(await getTodayCount(fakeFetch({ total: 'x' }))).toBeUndefined();
    expect(await getTodayCount(fakeFetch({}, 503))).toBeUndefined();
  });
});

describe('media', () => {
  it('fits the long edge and never upscales', () => {
    expect(fitWithin(4000, 3000, 1280)).toEqual({ width: 1280, height: 960 });
    expect(fitWithin(800, 600, 1280)).toEqual({ width: 800, height: 600 });
  });

  it('knows accepted types, including recorder types with codecs', () => {
    expect(kindOf('audio/webm;codecs=opus')).toBe('audio');
    expect(kindOf('application/pdf')).toBe('document');
    expect(kindOf('image/gif')).toBeUndefined();
  });

  it('encodes base64 and builds attachments within the limits', async () => {
    expect(await toBase64(new Blob(['hi']))).toBe('aGk=');
    expect(await toAttachment(new Blob(['%PDF'], { type: 'application/pdf' }))).toEqual({
      kind: 'document',
      mimeType: 'application/pdf',
      data: 'JVBERg==',
    });
    expect(await toAttachment(new Blob(['x'], { type: 'text/plain' }))).toBeUndefined();
    const huge = new Blob([new Uint8Array(INPUT_LIMITS.maxAttachmentBytes + 1)], {
      type: 'audio/webm',
    });
    expect(await toAttachment(huge)).toBeUndefined();
  });
});

describe('handoff text', () => {
  const t = translator('en');

  it('writes SBAR with lists and a placeholder for empty ones', () => {
    const text = handoffText(STROKE_RESULT, t);
    expect(text).toContain('Situation: 68-year-old with sudden arm weakness.');
    expect(text).toContain('Medicines: Ecosprin 75');
    expect(text).toContain('Allergies: None reported');
  });

  it('builds a family share message and safe links', () => {
    expect(shareText(STROKE_RESULT)).toBe(
      'Act now: Stroke signs (F.A.S.T.)\n1. Call 108 and say "stroke".\n2. Give no food or water.\nAmbulance: 108',
    );
    expect(shareText({ ...STROKE_RESULT, contacts: [] }).endsWith('water.')).toBe(true);
    expect(whatsappLink('a b&c')).toBe('https://wa.me/?text=a%20b%26c');
    expect(hospitalsLink()).toContain('hospitals%20near%20me');
    expect(hospitalsLink({ lat: 22.57, lon: 88.36 })).toContain('22.57%2C88.36');
  });
});

describe('markQuotes', () => {
  it('marks quotes case-insensitively and merges overlaps', () => {
    expect(markQuotes('Chest pain and chest tightness', ['chest', 'CHEST PAIN', ''])).toEqual([
      { start: 0, text: 'Chest pain', marked: true },
      { start: 10, text: ' and ', marked: false },
      { start: 15, text: 'chest', marked: true },
      { start: 20, text: ' tightness', marked: false },
    ]);
    expect(markQuotes('nothing here', ['absent'])).toEqual([
      { start: 0, text: 'nothing here', marked: false },
    ]);
  });
});
