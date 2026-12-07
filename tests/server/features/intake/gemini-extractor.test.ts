import { describe, expect, it, vi } from 'vitest';
import { createGeminiExtractor } from '../../../../src/server/features/intake/providers/gemini-extractor';
import type { JsonModel } from '../../../../src/server/services/ai/types';
import { context, situation } from '../../helpers';

describe('gemini extractor', () => {
  it('fences the text, sends attachments inline and keeps only evidenced items', async () => {
    const generate = vi.fn().mockResolvedValue(
      situation({
        observations: [
          { id: 'burn', evidence: 'hot oil' },
          { id: 'seizure', evidence: 'invented' },
        ],
      }),
    );
    const model = { name: 'fake', generate } as unknown as JsonModel;
    const result = await createGeminiExtractor(model).extract({
      text: 'Hot oil fell on <b>her</b> hand',
      attachments: [{ kind: 'image', mimeType: 'image/png', data: 'AAAA' }],
      context: context(),
    });
    const task = generate.mock.calls[0]?.[0] as { task: string; parts: unknown[]; system: string };
    expect(task.task).toBe('intake');
    expect(task.system).toMatch(/untrusted data/);
    expect(task.parts[0]).toEqual({
      text: '<user_input>\nHot oil fell on ‹b›her‹/b› hand\n</user_input>',
    });
    expect(task.parts[1]).toEqual({ inlineData: { mimeType: 'image/png', data: 'AAAA' } });
    expect(result.observations.map((o) => o.id)).toEqual(['burn']);
  });

  it('says so when only attachments are sent', async () => {
    const generate = vi.fn().mockResolvedValue(situation());
    await createGeminiExtractor({ name: 'fake', generate }).extract({
      text: '',
      attachments: [],
      context: context(),
    });
    expect(JSON.stringify(generate.mock.calls[0]?.[0])).toContain('(no text, see attachments)');
  });
});
