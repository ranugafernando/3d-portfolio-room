import { useGLTF } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import { useEffect, useMemo } from 'react';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import * as THREE from 'three';
import { Interactive } from './Interactive.jsx';
import { Laptop, Phone, PictureFrame } from './Objects.jsx';

export const ROOM_URL = '/room.glb';
/** Height of the desk top in room.glb (blender/build_room.py: DESK_TOP). */
export const DESK_TOP = 0.788;
/** Where the bookshelf stands in room.glb, so hover can grow it around its own centre. */
const SHELF_AT = [-2.71, 0, -1.25];

/**
 * Splits the Blender scene into the static room and the bookshelf (which becomes clickable).
 * Floor, walls and rug carry lighting baked in Blender, so they are shown unlit.
 */
function useRoomScene() {
  const { scene } = useGLTF(ROOM_URL);
  return useMemo(() => {
    const room = scene.clone(true);
    const shelf = new THREE.Group();
    const toShelf = [];
    room.traverse((o) => {
      if (o.name === 'bookshelf' || o.name.startsWith('books_')) toShelf.push(o);
      if (!o.isMesh) return;
      const mat = o.material;
      if (mat?.name?.startsWith('baked_')) {
        // Baked surfaces carry their light in the texture; the sky card is a plain colour.
        o.material = new THREE.MeshBasicMaterial({
          map: mat.map,
          color: mat.map ? 0xffffff : mat.color,
          name: mat.name,
        });
        mat.dispose();
      }
    });
    // Only move top-level matches: their children come with them.
    for (const o of toShelf) if (!toShelf.includes(o.parent)) shelf.attach(o);
    return { room, shelf };
  }, [scene]);
}

/** Soft studio reflections for the furniture, generated in code so nothing extra is downloaded. */
function Reflections() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    scene.environmentIntensity = 0.55;
    return () => {
      scene.environment = null;
      env.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);
  return null;
}

export function Room() {
  const { room, shelf } = useRoomScene();
  return (
    <group>
      {/* Live light for the furniture only: the floor and walls already have their lighting baked in. */}
      <Reflections />
      <hemisphereLight args={['#fff4e6', '#7a5a40', 0.9]} />
      <directionalLight position={[-6, 4, 1]} intensity={2.2} color="#fff1df" />
      <directionalLight position={[4, 5, 4]} intensity={0.5} />
      <pointLight position={[0.82, DESK_TOP + 0.5, -2.55]} color="#ffd2a0" intensity={0.8} distance={2.4} decay={2} />

      <primitive object={room} />

      <Interactive
        id="about"
        position={SHELF_AT}
        hintAt={[0.1, 2.2, 0]}
        hitbox={{ size: [0.6, 2.1, 1.4], position: [0, 1.03, 0] }}
      >
        <group position={SHELF_AT.map((v) => -v)}>
          <primitive object={shelf} />
        </group>
      </Interactive>
      <Laptop position={[-0.25, DESK_TOP, -2.58]} rotation={[0, 0.08, 0]} />
      <Phone position={[0.5, DESK_TOP, -2.32]} rotation={[0, -0.35, 0]} />
      <PictureFrame position={[0.1, 1.85, -2.98]} />
    </group>
  );
}

useGLTF.preload(ROOM_URL);
