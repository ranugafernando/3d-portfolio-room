import { useEffect, useRef, useState } from 'react';
import { sectionById } from '../sections.js';
import { usePortfolio } from '../state.jsx';
import { SECTION_CONTENT } from './Sections.jsx';

/** The info panel that slides in once the camera reaches an object. */
export function Panel() {
  const { selected, setSelected } = usePortfolio();
  const [shown, setShown] = useState(null);
  const closeRef = useRef(null);

  // Keep the last section rendered while the panel slides out.
  useEffect(() => {
    if (selected) setShown(selected);
  }, [selected]);

  useEffect(() => {
    if (selected) closeRef.current?.focus({ preventScroll: true });
  }, [selected]);

  const section = sectionById(shown);
  const Content = shown ? SECTION_CONTENT[shown] : null;

  return (
    <aside
      className={`panel ${selected ? 'is-open' : ''}`}
      role="dialog"
      aria-modal="false"
      aria-labelledby="panel-title"
      aria-hidden={!selected}
      inert={!selected ? true : undefined}
    >
      {section && Content && (
        <>
          <header className="panel-head">
            <p className="eyebrow">{section.object}</p>
            <h2 id="panel-title">{section.label}</h2>
            <button ref={closeRef} type="button" className="close" onClick={() => setSelected(null)}>
              <span aria-hidden="true">×</span>
              <span className="sr-only">Back to the room</span>
            </button>
          </header>
          <div className="panel-body">
            <Content />
          </div>
        </>
      )}
    </aside>
  );
}
