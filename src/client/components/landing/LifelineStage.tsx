/**
 * The red stage of the hero: the lifeline (a static drawing until the WebGL scene is live) and
 * the message tags caught in it. One image to assistive technology, described in words.
 */
import type { ReactElement, RefObject } from 'react';
import { LIFELINE_TAGS } from '../../config/scene';
import { lifelineSvgPath } from '../../lib/lifeline-path';

const POSTER_SIZE = 600;
const POSTER_PATH = lifelineSvgPath(0, POSTER_SIZE);

interface Props {
  label: string;
  live: boolean;
  stage: RefObject<HTMLDivElement | null>;
  canvas: RefObject<HTMLCanvasElement | null>;
}

export function LifelineStage({ label, live, stage, canvas }: Readonly<Props>): ReactElement {
  return (
    <div ref={stage} className={live ? 'stage is-live' : 'stage'} role="img" aria-label={label}>
      <svg
        className="stage-poster"
        viewBox={`0 0 ${String(POSTER_SIZE)} ${String(POSTER_SIZE)}`}
        aria-hidden="true"
      >
        <path className="poster-shadow" d={POSTER_PATH} />
        <path className="poster-line" d={POSTER_PATH} />
        <path className="poster-shine" d={POSTER_PATH} />
      </svg>
      <canvas ref={canvas} className="stage-canvas" aria-hidden="true" />
      <ul className="stage-tags" aria-hidden="true">
        {LIFELINE_TAGS.map((tag) => (
          <li key={tag.id} className={`stage-tag tag-${tag.id}`} lang={tag.lang}>
            {tag.text}
          </li>
        ))}
      </ul>
    </div>
  );
}
