/**
 * The hero scene: fragments of a messy emergency floating in 3D around the triage tag. The pointer
 * tilts the space; scrolling pulls every fragment into the tag. One image to assistive tech.
 */
import type { ReactElement } from 'react';
import { FRAGMENTS } from '../../config/scene';
import { usePointerTilt } from '../../hooks/usePointerTilt';
import { FragmentCard } from './FragmentCard';
import { TriageTag } from './TriageTag';

export function Scene({ label }: Readonly<{ label: string }>): ReactElement {
  const tilt = usePointerTilt<HTMLElement>();
  return (
    <figure className="scene" role="img" aria-label={label} ref={tilt}>
      <div className="scene-space">
        {FRAGMENTS.map((fragment) => (
          <FragmentCard key={fragment.id} fragment={fragment} />
        ))}
        <TriageTag />
      </div>
    </figure>
  );
}
