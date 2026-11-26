import { Canvas } from '@react-three/fiber';
import { OVERVIEW } from '../sections.js';
import { usePortfolio } from '../state.jsx';
import { CameraRig } from './CameraRig.jsx';
import { Room } from './Room.jsx';

export function Experience() {
  const { setSelected } = usePortfolio();
  return (
    <Canvas
      className="scene"
      shadows
      dpr={[1, 2]}
      camera={{ position: OVERVIEW.position, fov: 40, near: 0.05, far: 60 }}
      onPointerMissed={() => setSelected(null)}
      aria-label="Interactive 3D room. Use the buttons at the bottom of the page to open each section."
    >
      <color attach="background" args={['#1b1d24']} />
      <fog attach="fog" args={['#1b1d24', 10, 22]} />
      <Room />
      <CameraRig />
    </Canvas>
  );
}
