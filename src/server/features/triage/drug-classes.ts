/**
 * Common Indian brand and generic names mapped to the risk they imply. A messy prescription that
 * says "Ecosprin 75" or "Warf 5" marks the patient as on a blood thinner even when nobody wrote
 * "blood thinner", and that changes the plan (no aspirin, watch bleeding). Used by the keyword
 * extractor and by the handoff warnings.
 */
import type { RiskFactorId } from '../../../shared/schemas/situation';

/** Lower-case name fragments per implied risk factor. */
export const DRUG_CLASSES: readonly { risk: RiskFactorId; names: readonly string[] }[] = [
  {
    risk: 'blood_thinner',
    names: [
      'warfarin',
      'warf',
      'acitrom',
      'acenocoumarol',
      'clopidogrel',
      'clopilet',
      'apixaban',
      'eliquis',
      'rivaroxaban',
      'xarelto',
      'dabigatran',
      'ecosprin',
      'aspirin',
    ],
  },
  {
    risk: 'diabetic',
    names: [
      'metformin',
      'glycomet',
      'insulin',
      'glimepiride',
      'amaryl',
      'gliclazide',
      'sitagliptin',
      'januvia',
    ],
  },
  {
    risk: 'heart_disease',
    names: ['sorbitrate', 'isosorbide', 'nitroglycerin', 'atenolol', 'metoprolol', 'digoxin'],
  },
  { risk: 'asthma', names: ['salbutamol', 'asthalin', 'budesonide', 'foracort', 'montelukast'] },
];

/** Risk factors implied by `medicationName` (case-insensitive substring match). */
export function risksForDrug(medicationName: string): RiskFactorId[] {
  const name = medicationName.toLowerCase();
  return DRUG_CLASSES.filter((c) => c.names.some((n) => name.includes(n))).map((c) => c.risk);
}
