import { lazy, Suspense, useEffect, useState } from 'react';
import config from './portfolio.config.js';
import { hasWebGL, PortfolioProvider } from './state.jsx';
import { Hud } from './ui/Hud.jsx';
import { Panel } from './ui/Panel.jsx';
import { PlainView } from './ui/PlainView.jsx';

// Three.js only downloads for people who actually see the 3D room.
const Experience = lazy(() => import('./scene/Experience.jsx').then((m) => ({ default: m.Experience })));

const webgl = hasWebGL();
const startsPlain = () => !webgl || new URLSearchParams(window.location.search).get('view') === 'plain';

export default function App() {
  const [plain, setPlain] = useState(startsPlain);

  useEffect(() => {
    document.title = `${config.name} · ${config.role}`;
    document.documentElement.style.setProperty('--accent', config.accent);
  }, []);

  const setView = (nextPlain) => {
    const url = new URL(window.location.href);
    if (nextPlain) url.searchParams.set('view', 'plain');
    else url.searchParams.delete('view');
    window.history.replaceState(null, '', url);
    setPlain(nextPlain);
  };

  if (plain) return <PlainView onBack={webgl ? () => setView(false) : undefined} />;

  return (
    <PortfolioProvider>
      <Suspense fallback={<div className="loader">Setting up the room…</div>}>
        <Experience />
      </Suspense>
      <Hud onPlainView={() => setView(true)} />
      <Panel />
    </PortfolioProvider>
  );
}
