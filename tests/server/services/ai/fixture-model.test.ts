import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { createFixtureModel } from '../../../../src/server/services/ai/fixture-model';
import { INTAKE_FIXTURES } from '../../../../src/server/services/ai/fixtures';
import { situationSchema } from '../../../../src/shared/schemas/situation';
import { EXAMPLES } from '../../../../src/shared/config/examples';
import { keepEvidenced } from '../../../../src/server/features/intake/evidence';

describe('fixture model', () => {
  it('replays a schema-valid, fully evidenced answer for every on-screen example', async () => {
    const model = createFixtureModel(INTAKE_FIXTURES);
    for (const example of EXAMPLES) {
      const answer = await model.generate({
        task: 'intake',
        system: '',
        parts: [{ text: example.text }],
        schema: situationSchema,
      });
      expect(keepEvidenced(answer, example.text), example.id).toEqual(answer);
    }
  });

  it('fails like a dead model when nothing matches', async () => {
    const model = createFixtureModel([]);
    await expect(
      model.generate({
        task: 'x',
        system: '',
        parts: [{ inlineData: { mimeType: 'image/png', data: 'A' } }],
        schema: z.object({}),
      }),
    ).rejects.toMatchObject({ code: 'upstream_failed' });
  });
});
