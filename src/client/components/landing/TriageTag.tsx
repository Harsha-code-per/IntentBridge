/**
 * The 3D triage tag at the centre of the scene. Front: the checked steps in ballpoint, with the
 * red "act now" strip. Back: the handoff for the doctor. Scrolling writes the steps, then turns
 * the tag over and tears the strip; without scroll animations it simply shows the front.
 */
import type { ReactElement } from 'react';

const STEPS = [
  'Call 108',
  'Note the time: 4 h 30 m window',
  'Nothing by mouth',
  'Tell the doctor: on aspirin',
];
const HANDOFF = [
  ['S', 'Sudden right arm weakness, slurred speech'],
  ['B', '68, on Ecosprin 75 and metformin'],
  ['A', 'Stroke signs, critical'],
  ['R', 'CT now; check glucose'],
] as const;

export function TriageTag(): ReactElement {
  return (
    <div className="tag3d">
      <div className="tag-string" />
      <div className="tag-turn">
        <div className="tag tag-front">
          <div className="tag-hole" />
          <p className="tag-title">Triage</p>
          <ol className="tag-steps">
            {STEPS.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          <div className="tag-strip">
            <span>Act now</span>
          </div>
        </div>
        <div className="tag tag-back">
          <div className="tag-hole" />
          <p className="tag-title">For the doctor</p>
          <dl className="tag-sbar">
            {HANDOFF.map(([letter, text]) => (
              <div key={letter}>
                <dt>{letter}</dt>
                <dd>{text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
}
