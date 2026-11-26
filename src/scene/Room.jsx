import config from '../portfolio.config.js';
import { Bookshelf, Laptop, Phone, PictureFrame } from './Objects.jsx';

const WALL = '#e8dfd3';
const TRIM = '#d4c8b8';
const WOOD = '#6b4f3a';

function Shell() {
  return (
    <group>
      {/* floor */}
      <mesh receiveShadow position={[0, -0.05, 0]}>
        <boxGeometry args={[6, 0.1, 6]} />
        <meshStandardMaterial color="#b88a5e" roughness={0.7} />
      </mesh>
      {/* floor boards */}
      {Array.from({ length: 11 }, (_, i) => (
        <mesh key={i} position={[-2.75 + i * 0.55, 0.001, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.008, 6]} />
          <meshStandardMaterial color="#9c724c" />
        </mesh>
      ))}
      {/* back wall */}
      <mesh receiveShadow position={[0, 1.5, -3.05]}>
        <boxGeometry args={[6.1, 3, 0.1]} />
        <meshStandardMaterial color={WALL} roughness={0.9} />
      </mesh>
      {/* left wall */}
      <mesh receiveShadow position={[-3.05, 1.5, 0]}>
        <boxGeometry args={[0.1, 3, 6]} />
        <meshStandardMaterial color={WALL} roughness={0.9} />
      </mesh>
      {/* skirting */}
      <mesh position={[0, 0.06, -2.99]}>
        <boxGeometry args={[6, 0.12, 0.02]} />
        <meshStandardMaterial color={TRIM} />
      </mesh>
      <mesh position={[-2.99, 0.06, 0]}>
        <boxGeometry args={[0.02, 0.12, 6]} />
        <meshStandardMaterial color={TRIM} />
      </mesh>
      <Window />
    </group>
  );
}

function Window() {
  return (
    <group position={[-2.99, 1.7, 1.1]} rotation={[0, Math.PI / 2, 0]}>
      <mesh>
        <boxGeometry args={[1.5, 1.2, 0.04]} />
        <meshStandardMaterial color="#f4efe7" />
      </mesh>
      <mesh position={[0, 0, 0.021]}>
        <planeGeometry args={[1.36, 1.06]} />
        <meshStandardMaterial color="#bfe0ff" emissive="#9fd0ff" emissiveIntensity={0.9} />
      </mesh>
      <mesh position={[0, 0, 0.03]}>
        <boxGeometry args={[0.04, 1.06, 0.02]} />
        <meshStandardMaterial color="#f4efe7" />
      </mesh>
      <mesh position={[0, 0, 0.03]}>
        <boxGeometry args={[1.36, 0.04, 0.02]} />
        <meshStandardMaterial color="#f4efe7" />
      </mesh>
      <mesh position={[0, -0.64, 0.06]}>
        <boxGeometry args={[1.6, 0.05, 0.14]} />
        <meshStandardMaterial color="#f4efe7" />
      </mesh>
    </group>
  );
}

function Desk() {
  return (
    <group position={[0.1, 0, -2.6]}>
      <mesh castShadow receiveShadow position={[0, 0.725, 0]}>
        <boxGeometry args={[1.6, 0.05, 0.7]} />
        <meshStandardMaterial color={WOOD} roughness={0.6} />
      </mesh>
      {[
        [-0.74, -0.3],
        [0.74, -0.3],
        [-0.74, 0.3],
        [0.74, 0.3],
      ].map(([x, z]) => (
        <mesh key={`${x}${z}`} castShadow position={[x, 0.35, z]}>
          <boxGeometry args={[0.05, 0.7, 0.05]} />
          <meshStandardMaterial color="#2b2b30" metalness={0.5} roughness={0.4} />
        </mesh>
      ))}
    </group>
  );
}

function Chair() {
  const dark = <meshStandardMaterial color="#2b2d35" roughness={0.6} />;
  return (
    <group position={[-0.15, 0, -1.85]} rotation={[0, 0.25, 0]}>
      <mesh castShadow position={[0, 0.47, 0]}>
        <boxGeometry args={[0.5, 0.07, 0.48]} />
        <meshStandardMaterial color={config.accent} roughness={0.8} />
      </mesh>
      <mesh castShadow position={[0, 0.82, 0.22]} rotation={[-0.08, 0, 0]}>
        <boxGeometry args={[0.48, 0.6, 0.06]} />
        <meshStandardMaterial color={config.accent} roughness={0.8} />
      </mesh>
      <mesh castShadow position={[0, 0.24, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 0.44, 12]} />
        {dark}
      </mesh>
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh key={i} castShadow position={[0, 0.03, 0]} rotation={[0, (i / 5) * Math.PI * 2, 0]}>
          <boxGeometry args={[0.04, 0.03, 0.56]} />
          {dark}
        </mesh>
      ))}
    </group>
  );
}

function DeskLamp() {
  return (
    <group position={[0.74, 0.75, -2.78]} rotation={[0, -0.6, 0]}>
      <mesh castShadow position={[0, 0.015, 0]}>
        <cylinderGeometry args={[0.08, 0.09, 0.03, 24]} />
        <meshStandardMaterial color="#2b2b30" />
      </mesh>
      <mesh castShadow position={[0, 0.22, 0.04]} rotation={[0.35, 0, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 0.42, 8]} />
        <meshStandardMaterial color="#2b2b30" />
      </mesh>
      <mesh castShadow position={[0, 0.42, 0.14]} rotation={[1.1, 0, 0]}>
        <coneGeometry args={[0.09, 0.14, 24, 1, true]} />
        <meshStandardMaterial color={config.accent} side={2} />
      </mesh>
      <mesh position={[0, 0.39, 0.17]}>
        <sphereGeometry args={[0.03, 12, 12]} />
        <meshBasicMaterial color="#fff3d6" toneMapped={false} />
      </mesh>
      <pointLight position={[0, 0.36, 0.2]} color="#ffd9a0" intensity={1.2} distance={2.2} decay={2} />
    </group>
  );
}

function Mug() {
  return (
    <group position={[0.22, 0.75, -2.38]}>
      <mesh castShadow position={[0, 0.05, 0]}>
        <cylinderGeometry args={[0.04, 0.037, 0.1, 20]} />
        <meshStandardMaterial color="#f2f2f2" roughness={0.4} />
      </mesh>
      <mesh position={[0.045, 0.05, 0]} rotation={[0, 0, Math.PI / 2]}>
        <torusGeometry args={[0.022, 0.007, 8, 16]} />
        <meshStandardMaterial color="#f2f2f2" roughness={0.4} />
      </mesh>
    </group>
  );
}

function FloorPlant() {
  return (
    <group position={[2.3, 0, -2.45]}>
      <mesh castShadow position={[0, 0.2, 0]}>
        <cylinderGeometry args={[0.2, 0.15, 0.4, 24]} />
        <meshStandardMaterial color="#d9cfc1" roughness={0.7} />
      </mesh>
      {[
        [0, 0.75, 0, 0.32],
        [0.14, 0.98, 0.05, 0.22],
        [-0.12, 1.05, -0.06, 0.2],
        [0.02, 1.25, 0.02, 0.16],
      ].map(([x, y, z, r]) => (
        <mesh key={`${x}${y}`} castShadow position={[x, y, z]}>
          <icosahedronGeometry args={[r, 1]} />
          <meshStandardMaterial color="#4f8a55" roughness={0.8} flatShading />
        </mesh>
      ))}
      <mesh position={[0, 0.5, 0]}>
        <cylinderGeometry args={[0.015, 0.02, 0.3, 8]} />
        <meshStandardMaterial color="#5e4532" />
      </mesh>
    </group>
  );
}

function Rug() {
  return (
    <mesh receiveShadow position={[0.1, 0.006, -1.4]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[1.25, 48]} />
      <meshStandardMaterial color="#d8cbb6" roughness={1} />
    </mesh>
  );
}

export function Room() {
  return (
    <group>
      <ambientLight intensity={0.55} />
      <hemisphereLight args={['#fff6ea', '#6b4f3a', 0.5]} />
      <directionalLight
        castShadow
        position={[4, 6.5, 3]}
        intensity={1.6}
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-4}
        shadow-camera-right={4}
        shadow-camera-top={4}
        shadow-camera-bottom={-4}
        shadow-bias={-0.0005}
      />
      <directionalLight position={[-6, 3, 1.1]} intensity={0.5} color="#cfe6ff" />

      <Shell />
      <Rug />
      <Desk />
      <Chair />
      <DeskLamp />
      <Mug />
      <FloorPlant />

      <Laptop position={[-0.25, 0.75, -2.58]} rotation={[0, 0.08, 0]} />
      <Phone position={[0.5, 0.75, -2.42]} rotation={[0, -0.35, 0]} />
      <Bookshelf position={[-2.82, 0, -1.25]} rotation={[0, Math.PI / 2, 0]} />
      <PictureFrame position={[0.1, 1.85, -2.98]} />
    </group>
  );
}
