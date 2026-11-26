import { useMemo } from 'react';
import config from '../portfolio.config.js';
import { Interactive } from './Interactive.jsx';
import { FONT, MONO, roundRect, useCanvasTexture } from './textures.js';

/* ─────────────── Laptop → Projects ─────────────── */

function useLaptopScreen() {
  return useCanvasTexture(
    1024,
    660,
    (ctx, w, h) => {
      ctx.fillStyle = '#12141a';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#1e212b';
      ctx.fillRect(0, 0, w, 54);
      ['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => {
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.arc(34 + i * 30, 27, 9, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.fillStyle = config.accent;
      ctx.font = `600 46px ${MONO}`;
      ctx.fillText('~/projects', 56, 140);
      ctx.font = `500 38px ${MONO}`;
      config.projects.slice(0, 5).forEach((p, i) => {
        ctx.fillStyle = '#8b90a0';
        ctx.fillText('▸', 56, 220 + i * 66);
        ctx.fillStyle = '#e9ebf1';
        ctx.fillText(p.title, 100, 220 + i * 66);
      });
      ctx.fillStyle = '#5c6170';
      ctx.font = `400 30px ${MONO}`;
      ctx.fillText('click to open_', 56, h - 44);
    },
    [],
  );
}

export function Laptop(props) {
  const screen = useLaptopScreen();
  return (
    <Interactive id="projects" hintAt={[0, 0.42, -0.1]} {...props}>
      {/* base */}
      <mesh castShadow receiveShadow position={[0, 0.01, 0]}>
        <boxGeometry args={[0.48, 0.02, 0.33]} />
        <meshStandardMaterial color="#c9ccd3" metalness={0.6} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.0205, 0.02]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.42, 0.17]} />
        <meshStandardMaterial color="#2a2d35" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.0205, 0.13]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.14, 0.07]} />
        <meshStandardMaterial color="#b4b8c0" metalness={0.5} roughness={0.4} />
      </mesh>
      {/* lid, hinged at the back edge */}
      <group position={[0, 0.02, -0.16]} rotation={[-0.28, 0, 0]}>
        <mesh castShadow position={[0, 0.16, 0]}>
          <boxGeometry args={[0.48, 0.32, 0.012]} />
          <meshStandardMaterial color="#c9ccd3" metalness={0.6} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.16, 0.0065]}>
          <planeGeometry args={[0.45, 0.29]} />
          <meshStandardMaterial map={screen} emissiveMap={screen} emissive="#ffffff" emissiveIntensity={0.9} />
        </mesh>
      </group>
    </Interactive>
  );
}

/* ─────────────── Phone → Contact ─────────────── */

function usePhoneScreen() {
  return useCanvasTexture(
    320,
    660,
    (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, config.accent);
      g.addColorStop(1, '#1b1d24');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(255,255,255,0.95)';
      ctx.font = `700 46px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText('Say hi', w / 2, 150);
      ctx.font = `60px ${FONT}`;
      ctx.fillText('👋', w / 2, 240);
      const rows = ['Email', 'GitHub', 'LinkedIn'];
      rows.forEach((r, i) => {
        ctx.fillStyle = 'rgba(255,255,255,0.16)';
        roundRect(ctx, 40, 320 + i * 92, w - 80, 66, 18);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.font = `600 30px ${FONT}`;
        ctx.fillText(r, w / 2, 364 + i * 92);
      });
    },
    [],
  );
}

export function Phone(props) {
  const screen = usePhoneScreen();
  return (
    <Interactive id="contact" hintAt={[0, 0.22, 0]} hitbox={{ size: [0.24, 0.12, 0.3], position: [0, 0.05, 0] }} {...props}>
      <mesh castShadow receiveShadow position={[0, 0.005, 0]}>
        <boxGeometry args={[0.078, 0.01, 0.158]} />
        <meshStandardMaterial color="#1b1d24" metalness={0.4} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.0106, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.07, 0.148]} />
        <meshStandardMaterial map={screen} emissiveMap={screen} emissive="#ffffff" emissiveIntensity={0.8} />
      </mesh>
    </Interactive>
  );
}

/* ─────────────── Bookshelf → About ─────────────── */

const BOOK_COLORS = ['#c0504d', '#4f6d8a', '#e3b04b', '#5b8c5a', '#8e6c8a', '#d9895b', '#3d4a5c', '#b9a68c'];

function seeded(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function useBooks() {
  return useMemo(() => {
    const rand = seeded(42);
    const books = [];
    const shelfY = [0.08, 0.53, 0.98, 1.43];
    shelfY.forEach((y, row) => {
      let x = -0.48;
      while (x < 0.44) {
        const w = 0.035 + rand() * 0.04;
        const hgt = 0.24 + rand() * 0.14;
        if (row === 2 && x > 0.05 && x < 0.3) {
          x += 0.3; // gap for the plant
          continue;
        }
        const lean = rand() > 0.9 ? 0.18 : 0;
        books.push({
          key: `${row}-${books.length}`,
          position: [x + w / 2, y + hgt / 2, 0],
          size: [w, hgt, 0.2 + rand() * 0.05],
          color: BOOK_COLORS[Math.floor(rand() * BOOK_COLORS.length)],
          lean,
        });
        x += w + 0.004 + (lean ? 0.04 : 0);
      }
    });
    return books;
  }, []);
}

export function Bookshelf(props) {
  const books = useBooks();
  const wood = <meshStandardMaterial color="#7a5a40" roughness={0.75} />;
  return (
    <Interactive id="about" hintAt={[0, 2.08, 0]} {...props}>
      {/* sides, top, back */}
      {[-0.56, 0.56].map((x) => (
        <mesh key={x} castShadow receiveShadow position={[x, 0.95, 0]}>
          <boxGeometry args={[0.04, 1.9, 0.32]} />
          {wood}
        </mesh>
      ))}
      <mesh castShadow position={[0, 1.88, 0]}>
        <boxGeometry args={[1.16, 0.04, 0.32]} />
        {wood}
      </mesh>
      <mesh receiveShadow position={[0, 0.95, -0.15]}>
        <boxGeometry args={[1.12, 1.9, 0.02]} />
        <meshStandardMaterial color="#5e4532" roughness={0.85} />
      </mesh>
      {[0.04, 0.49, 0.94, 1.39].map((y) => (
        <mesh key={y} castShadow receiveShadow position={[0, y + 0.02, 0]}>
          <boxGeometry args={[1.08, 0.04, 0.3]} />
          {wood}
        </mesh>
      ))}
      {books.map((b) => (
        <mesh key={b.key} castShadow position={[b.position[0], b.position[1] + 0.02, 0.02]} rotation={[0, 0, b.lean]}>
          <boxGeometry args={b.size} />
          <meshStandardMaterial color={b.color} roughness={0.7} />
        </mesh>
      ))}
      {/* small plant on the third shelf */}
      <group position={[0.2, 1.0, 0.02]}>
        <mesh castShadow position={[0, 0.06, 0]}>
          <cylinderGeometry args={[0.06, 0.05, 0.12, 20]} />
          <meshStandardMaterial color="#e8e2d8" roughness={0.6} />
        </mesh>
        <mesh castShadow position={[0, 0.19, 0]}>
          <icosahedronGeometry args={[0.1, 1]} />
          <meshStandardMaterial color="#4f8a55" roughness={0.8} flatShading />
        </mesh>
      </group>
    </Interactive>
  );
}

/* ─────────────── Picture frame → Resume ─────────────── */

function useResumeTexture() {
  return useCanvasTexture(
    600,
    800,
    (ctx, w, h) => {
      ctx.fillStyle = '#fbfaf7';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = config.accent;
      ctx.fillRect(0, 0, w, 16);
      ctx.fillStyle = '#1b1d24';
      ctx.font = `700 54px ${FONT}`;
      ctx.fillText(config.name, 52, 120);
      ctx.fillStyle = '#6b6f7b';
      ctx.font = `500 30px ${FONT}`;
      ctx.fillText(config.role, 52, 168);
      ctx.fillStyle = config.accent;
      ctx.font = `700 28px ${FONT}`;
      ctx.fillText('RESUME', 52, 250);
      for (let i = 0; i < 9; i++) {
        ctx.fillStyle = i % 3 === 0 ? '#c9ccd3' : '#e2e4e8';
        roundRect(ctx, 52, 290 + i * 48, i % 3 === 0 ? 300 : 460 - (i % 2) * 90, 18, 9);
        ctx.fill();
      }
    },
    [],
  );
}

export function PictureFrame(props) {
  const page = useResumeTexture();
  return (
    <Interactive id="resume" hintAt={[0, 0.56, 0.06]} hitbox={{ size: [0.8, 1.0, 0.08], position: [0, 0, 0] }} {...props}>
      <mesh castShadow position={[0, 0, 0]}>
        <boxGeometry args={[0.66, 0.86, 0.04]} />
        <meshStandardMaterial color="#2b2b30" roughness={0.5} />
      </mesh>
      <mesh position={[0, 0, 0.021]}>
        <planeGeometry args={[0.6, 0.8]} />
        <meshStandardMaterial map={page} roughness={0.9} />
      </mesh>
    </Interactive>
  );
}
