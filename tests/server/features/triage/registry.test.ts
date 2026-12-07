import { describe, expect, it } from 'vitest';
import { OBSERVATIONS } from '../../../../src/shared/schemas/situation';
import { PROTOCOLS, matchProtocols } from '../../../../src/server/features/triage/registry';
import { SOURCES } from '../../../../src/server/features/triage/sources';
import { CONTACTS } from '../../../../src/server/features/triage/contacts';
import { facts } from '../../helpers';

describe('protocol registry', () => {
  it('is sorted by priority', () => {
    const priorities = PROTOCOLS.map((p) => p.priority);
    expect(priorities).toEqual([...priorities].sort((a, b) => a - b));
  });

  it('covers every observation with at least one specific protocol', () => {
    for (const id of OBSERVATIONS) {
      expect(
        matchProtocols(facts([id])).map((p) => p.id),
        id,
      ).not.toContain('general');
    }
  });

  it('gives every step a known source, both languages and a reason', () => {
    for (const protocol of PROTOCOLS) {
      expect(protocol.steps.length).toBeGreaterThan(0);
      expect(protocol.contacts.every((c) => c in CONTACTS)).toBe(true);
      for (const step of protocol.steps) {
        expect(SOURCES[step.source].url, step.id).toMatch(/^https:\/\//);
        expect(step.text.en && step.text.hi && step.why.en && step.why.hi, step.id).toBeTruthy();
      }
    }
  });

  it('uses unique step ids across protocols', () => {
    const ids = PROTOCOLS.flatMap((p) => p.steps.map((s) => s.id));
    expect(new Set(ids).size).toBe(ids.length);
  });
});
