/**
 * Plain-text versions of a result: the doctor handoff (copy, print) and a short share message for
 * a family WhatsApp group. Built from the validated response only.
 */
import type { BridgeResponse } from '../../shared/schemas/plan';
import type { Translate } from '../config/labels';

/** SBAR text for the receiving doctor. */
export function handoffText(result: BridgeResponse, t: Translate): string {
  const h = result.handoff;
  const list = (items: readonly string[]) => (items.length > 0 ? items.join(', ') : t('none'));
  return [
    `${t('handoffSituation')}: ${h.situation}`,
    `${t('handoffBackground')}: ${h.background}`,
    `${t('handoffAssessment')}: ${h.assessment}`,
    `${t('handoffRecommendation')}: ${h.recommendation}`,
    `${t('handoffMedicines')}: ${list(h.medications)}`,
    `${t('handoffAllergies')}: ${list(h.allergies)}`,
    `${t('handoffWarnings')}: ${list(h.warnings)}`,
  ].join('\n');
}

/** A short message for family: the headline, the steps in order, the first number to call. */
export function shareText(result: BridgeResponse): string {
  const steps = result.steps.map((step, i) => `${String(i + 1)}. ${step.text}`);
  const call = result.contacts[0];
  return [result.headline, ...steps, call ? `${call.name}: ${call.number}` : '']
    .filter(Boolean)
    .join('\n');
}

/** A WhatsApp share link for `text` (opens the app or web, nothing is sent automatically). */
export function whatsappLink(text: string): string {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

/** A Google Maps search for hospitals near a point, or near the user when no point is known. */
export function hospitalsLink(location?: { lat: number; lon: number }): string {
  const query = location
    ? `hospitals near ${String(location.lat)},${String(location.lon)}`
    : 'hospitals near me';
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}
