/**
 * AI implementation of the intake port: sends the fenced text plus any photos, voice notes or PDFs
 * to the JsonModel and asks for a Situation. The answer is schema-checked by the model adapter and
 * evidence-checked here (evidence.ts), so only grounded observations survive.
 */
import type { BridgeRequest } from '../../../../shared/schemas/intake';
import { OBSERVATIONS, RISK_FACTORS, situationSchema } from '../../../../shared/schemas/situation';
import type { AiPart, JsonModel } from '../../../services/ai/types';
import { UNTRUSTED_NOTICE, fence } from '../../../services/ai/prompt';
import { keepEvidenced } from '../evidence';
import type { SituationExtractor } from '../types';

const SYSTEM = [
  "You turn a frightened person's report of an emergency (typed text, photos, voice notes, medical documents) into JSON for a first-aid triage engine.",
  'Report only what is stated, heard or clearly visible. Never diagnose and never give advice.',
  `Observation ids: ${OBSERVATIONS.join(', ')}. Risk factor ids: ${RISK_FACTORS.join(', ')}.`,
  'For every item, copy the exact supporting words into "evidence" (from the text, or from your transcript of the audio or image).',
  'Put a verbatim transcript of any audio, and the readable text of any photo or document, in "transcript"; otherwise "".',
  'Read medicines, allergies and conditions out of prescriptions and histories. "claims" are tips, rumours or news the person quotes from others (at most 3).',
  '"summary" is one neutral English sentence for a doctor. ageYears is null when unknown.',
  UNTRUSTED_NOTICE,
].join('\n');

function partsFor(request: BridgeRequest): AiPart[] {
  const media = request.attachments.map((a) => ({
    inlineData: { mimeType: a.mimeType, data: a.data },
  }));
  return [{ text: fence(request.text || '(no text, see attachments)') }, ...media];
}

/** Creates the AI extractor over any JsonModel (live, cached or fixture). */
export function createGeminiExtractor(model: JsonModel): SituationExtractor {
  return {
    name: model.name,
    async extract(request) {
      const situation = await model.generate({
        task: 'intake',
        system: SYSTEM,
        parts: partsFor(request),
        schema: situationSchema,
      });
      return keepEvidenced(situation, request.text);
    },
  };
}
