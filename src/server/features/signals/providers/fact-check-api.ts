/**
 * ClaimChecker over the Google Fact Check Tools API: looks up each claim the user quoted and reports
 * the first published review. Ratings that say false or misleading become a "false" signal.
 */
import { z } from 'zod';
import type { Signal } from '../../../../shared/schemas/plan';
import { ENDPOINTS } from '../../../config/signals';
import { fetchJson, type FetchFn } from '../../../lib/fetch-json';
import type { ClaimChecker } from '../types';

const FALSE_RATING = /false|fake|misleading|incorrect|wrong|झूठ|गलत|মিথ্যা/i;

const responseSchema = z.object({
  claims: z
    .array(
      z.object({
        text: z.string(),
        claimReview: z.array(
          z.object({
            publisher: z.object({ name: z.string() }),
            url: z.url(),
            textualRating: z.string(),
          }),
        ),
      }),
    )
    .optional(),
});

async function review(
  claim: string,
  key: string,
  fetchFn: FetchFn | undefined,
): Promise<Signal | undefined> {
  const url = new URL(ENDPOINTS.factCheck);
  url.search = new URLSearchParams({ query: claim, key, pageSize: '1' }).toString();
  const body = responseSchema.parse(await fetchJson(url.toString(), 'Fact Check Tools', fetchFn));
  const found = body.claims?.[0];
  const verdict = found?.claimReview[0];
  if (!found || !verdict) return undefined;
  return {
    kind: 'claim',
    status: FALSE_RATING.test(verdict.textualRating) ? 'false' : 'unverified',
    title: `"${found.text}": rated "${verdict.textualRating}"`,
    detail: `Reviewed by ${verdict.publisher.name}.`,
    source: { name: verdict.publisher.name, url: verdict.url },
  };
}

/** Creates the checker; only wired when FACTCHECK_API_KEY is set. */
export function createFactCheckApi(apiKey: string, fetchFn?: FetchFn): ClaimChecker {
  return {
    name: 'fact-check-tools',
    async check({ claims }) {
      const results = await Promise.all(claims.map((claim) => review(claim, apiKey, fetchFn)));
      return results.filter((signal): signal is Signal => signal !== undefined);
    },
  };
}
