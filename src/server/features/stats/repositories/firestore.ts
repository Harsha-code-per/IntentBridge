/**
 * Firestore StatsRepository: one document per UTC day with atomic increments, so counts survive
 * restarts and scale-to-zero. Credentials come from the Cloud Run service account (no key files).
 */
import type { Firestore } from '@google-cloud/firestore';
import { FieldValue } from '@google-cloud/firestore';
import { dayKey, type StatsRepository } from '../types';

const COLLECTION = 'daily_stats';

/** Creates the repository over an injected Firestore client. */
export function createFirestoreStats(
  db: Pick<Firestore, 'collection'>,
  now: () => Date = () => new Date(),
): StatsRepository {
  const docFor = (day: string) => db.collection(COLLECTION).doc(day);
  return {
    name: 'firestore',
    async record(protocolId) {
      await docFor(dayKey(now())).set(
        { total: FieldValue.increment(1), byProtocol: { [protocolId]: FieldValue.increment(1) } },
        { merge: true },
      );
    },
    async today() {
      const day = dayKey(now());
      const data = (await docFor(day).get()).data() as
        { total?: number; byProtocol?: Record<string, number> } | undefined;
      return { day, total: data?.total ?? 0, byProtocol: data?.byProtocol ?? {} };
    },
  };
}
