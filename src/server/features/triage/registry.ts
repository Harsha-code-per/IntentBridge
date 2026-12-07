/**
 * The protocol registry: every strategy in strategies/, ordered by priority, with `general` as the
 * catch-all. The engine asks the registry which protocols match; it never names a protocol itself,
 * so a new emergency type is one new file plus one line here. Pattern: Strategy + Registry.
 */
import type { Facts, Protocol } from './types';
import { breathing } from './strategies/breathing';
import { burns } from './strategies/burns';
import { cardiacArrest } from './strategies/cardiac-arrest';
import { chestPain } from './strategies/chest-pain';
import { choking } from './strategies/choking';
import { electricShock } from './strategies/electric-shock';
import { flood } from './strategies/flood';
import { general } from './strategies/general';
import { heatstroke } from './strategies/heatstroke';
import { poisoning } from './strategies/poisoning';
import { roadAccident } from './strategies/road-accident';
import { seizure } from './strategies/seizure';
import { severeBleeding } from './strategies/severe-bleeding';
import { snakebite } from './strategies/snakebite';
import { stroke } from './strategies/stroke';
import { unresponsive } from './strategies/unresponsive';

/** All specific protocols, most urgent first. */
export const PROTOCOLS: readonly Protocol[] = [
  cardiacArrest,
  choking,
  unresponsive,
  stroke,
  electricShock,
  breathing,
  chestPain,
  snakebite,
  severeBleeding,
  roadAccident,
  poisoning,
  heatstroke,
  flood,
  seizure,
  burns,
].toSorted((a, b) => a.priority - b.priority);

/** The protocols that apply to `facts`, or the general protocol when none do. */
export function matchProtocols(facts: Facts): readonly Protocol[] {
  const hits = PROTOCOLS.filter((protocol) => protocol.matches(facts));
  return hits.length > 0 ? hits : [general];
}
