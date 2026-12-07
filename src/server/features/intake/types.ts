/**
 * The intake port: anything that can turn a bridge request into a Situation. Implementations are
 * providers/keyword-extractor.ts (rules, always on) and providers/gemini-extractor.ts (multimodal
 * AI). service.ts runs both and merges. Pattern: Strategy behind a port.
 */
import type { BridgeRequest } from '../../../shared/schemas/intake';
import type { Situation } from '../../../shared/schemas/situation';

/** Extracts a Situation from a request; may throw (callers fall back). */
export interface SituationExtractor {
  readonly name: string;
  extract(request: BridgeRequest): Promise<Situation>;
}

/** Intake output plus which layer produced it. */
export interface IntakeResult {
  situation: Situation;
  source: 'ai' | 'rules';
}
