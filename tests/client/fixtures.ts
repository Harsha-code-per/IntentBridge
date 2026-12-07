// A schema-valid stroke plan, as the server returns it, for client tests.
import type { BridgeResponse } from '../../src/shared/schemas/plan';

const source = { name: 'Indian Red Cross', url: 'https://www.indianredcross.org/' };

export const STROKE_RESULT: BridgeResponse = {
  language: 'en',
  severity: 'critical',
  score: 89,
  headline: 'Act now: Stroke signs (F.A.S.T.)',
  protocols: [{ id: 'stroke', title: 'Stroke signs (F.A.S.T.)' }],
  steps: [
    {
      id: 'st-call',
      kind: 'call',
      text: 'Call 108 and say "stroke".',
      why: 'Every minute counts.',
      source,
    },
    {
      id: 'st-mouth',
      kind: 'avoid',
      text: 'Give no food or water.',
      why: 'Swallowing may be affected.',
      source,
    },
  ],
  contacts: [
    { id: 'ambulance', name: 'Ambulance', number: '108', purpose: 'Medical emergencies' },
    { id: 'emergency', name: 'Emergency Response (ERSS)', number: '112', purpose: 'Any emergency' },
  ],
  window: {
    label: 'Clot-busting treatment window (4.5 hours)',
    totalMinutes: 270,
    remainingMinutes: 230,
  },
  cpr: false,
  handoff: {
    situation: '68-year-old with sudden arm weakness.',
    background: 'Age 68. Risk factors: blood thinner.',
    assessment: 'Triage: critical (89/100).',
    recommendation: 'First aid advised: Call 108.',
    medications: ['Ecosprin 75'],
    allergies: [],
    warnings: ['On an anticoagulant or antiplatelet: bleeding risk.'],
  },
  signals: [
    {
      kind: 'claim',
      status: 'false',
      title: 'Myth: toothpaste on a burn',
      detail: 'Cool water instead.',
      source,
    },
  ],
  evidence: [
    { label: 'arm weakness', quote: "can't lift his right arm" },
    { label: 'medicine: Ecosprin 75', quote: 'Ecosprin 75' },
  ],
  sources: { intake: 'ai', wording: 'rules' },
};

/** A fetch stub answering one JSON body with a status. */
export function fakeFetch(body: unknown, status = 200): typeof fetch {
  return () => Promise.resolve(new Response(JSON.stringify(body), { status }));
}
