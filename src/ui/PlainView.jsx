import config from '../portfolio.config.js';
import { SECTIONS } from '../sections.js';
import { SECTION_CONTENT } from './Sections.jsx';

/** The same content as a normal web page: for devices without WebGL, recruiters in a hurry, and screen readers. */
export function PlainView({ onBack }) {
  return (
    <main className="plain">
      <header className="plain-head">
        <h1>{config.name}</h1>
        <p className="plain-role">{config.role}</p>
        <p className="lead">{config.tagline}</p>
        {onBack && (
          <button type="button" className="btn btn-primary" onClick={onBack}>
            Back to the 3D room
          </button>
        )}
      </header>
      {SECTIONS.map((s) => {
        const Content = SECTION_CONTENT[s.id];
        return (
          <section key={s.id} aria-labelledby={`plain-${s.id}`} className="plain-section">
            <h2 id={`plain-${s.id}`}>{s.label}</h2>
            <Content />
          </section>
        );
      })}
    </main>
  );
}
