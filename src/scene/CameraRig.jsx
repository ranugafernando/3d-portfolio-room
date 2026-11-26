import { useFrame, useThree } from '@react-three/fiber';
import { useRef } from 'react';
import * as THREE from 'three';
import { OVERVIEW, sectionById } from '../sections.js';
import { usePortfolio, usePrefersReducedMotion } from '../state.jsx';

const UP = new THREE.Vector3(0, 1, 0);
const goalPos = new THREE.Vector3();
const goalTarget = new THREE.Vector3();
const dir = new THREE.Vector3();
const right = new THREE.Vector3();

/**
 * Glides the camera between the overview and each object's close-up.
 * The close-up is nudged so the object sits beside the info panel, not under it:
 * left of centre on wide screens, above the bottom sheet on phones.
 */
export function CameraRig() {
  const { selected } = usePortfolio();
  const { camera, size, pointer } = useThree();
  const target = useRef(new THREE.Vector3(...OVERVIEW.target));
  const reduced = usePrefersReducedMotion();

  useFrame((_, dt) => {
    const view = sectionById(selected)?.view ?? OVERVIEW;
    const narrow = size.width < 760;
    goalPos.set(...view.position);
    goalTarget.set(...view.target);

    dir.subVectors(goalTarget, goalPos);
    const dist = dir.length();

    if (!selected) {
      // Pull back on tall/narrow screens so the whole room fits.
      const aspect = size.width / size.height;
      const pull = aspect < 1 ? 1 + (1 - aspect) * 1.1 : 1;
      goalPos.sub(goalTarget).multiplyScalar(pull).add(goalTarget);
      if (!reduced) {
        goalPos.x += pointer.x * 0.35;
        goalPos.y += pointer.y * 0.2;
      }
    } else {
      const halfY = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      if (narrow) {
        // Bottom sheet covers ~58% of the height: back off, and put the object in the top part.
        const pull = 1.55;
        goalPos.sub(goalTarget).multiplyScalar(pull).add(goalTarget);
        goalTarget.addScaledVector(UP, -dist * pull * halfY * 0.56);
      } else {
        // Side panel covers `share` of the width: back off a little, and centre the object in what is left.
        const share = Math.min(452 / size.width, 0.6);
        const pull = Math.min(1 / (1 - share), 1.7);
        goalPos.sub(goalTarget).multiplyScalar(pull).add(goalTarget);
        right.crossVectors(dir, UP).normalize();
        const halfX = dist * pull * halfY * (size.width / size.height);
        goalTarget.addScaledVector(right, halfX * share);
      }
    }

    const k = reduced ? 1 : 1 - Math.exp(-3.5 * dt);
    camera.position.lerp(goalPos, k);
    target.current.lerp(goalTarget, k);
    camera.lookAt(target.current);
  });

  return null;
}
