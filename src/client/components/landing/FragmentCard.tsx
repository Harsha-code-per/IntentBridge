/** One floating fragment of a messy emergency: drawn by kind (chat bubble, slip, alert, photo…). */
import type { ReactElement } from 'react';
import type { Fragment } from '../../config/scene';

export function FragmentCard({ fragment }: Readonly<{ fragment: Fragment }>): ReactElement {
  const [first, ...rest] = fragment.lines;
  return (
    <div className={`fragment fragment-${fragment.id} kind-${fragment.kind}`}>
      <div className="fragment-body" lang={fragment.lang}>
        {fragment.kind === 'voice' && (
          <svg className="fragment-wave" viewBox="0 0 56 20" aria-hidden="true">
            <path d="M2 7v6M6 3v14M10 6v8M14 1v18M18 7v6M22 4v12M26 2v16M30 8v4M34 5v10M38 2v16M42 6v8M46 4v12M50 7v6M54 5v10" />
          </svg>
        )}
        {fragment.kind === 'photo' && <span className="fragment-photo" />}
        <span className="fragment-first">{first}</span>
        {rest.map((line) => (
          <span key={line}>{line}</span>
        ))}
      </div>
    </div>
  );
}
