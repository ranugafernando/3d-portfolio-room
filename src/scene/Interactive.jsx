import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import config from '../portfolio.config.js';
import { sectionById } from '../sections.js';
import { usePortfolio } from '../state.jsx';

/**
 * Makes any group of meshes clickable: hover grows it slightly, shows a label,
 * and a pulsing dot above it tells people it can be clicked.
 */
export function Interactive({ id, hintAt = [0, 0.3, 0], hitbox, children, ...groupProps }) {
  const { selected, setSelected, hovered, setHovered } = usePortfolio();
  const group = useRef(null);
  const dot = useRef(null);
  const isHovered = hovered === id;
  const isSelected = selected === id;
  const section = sectionById(id);

  useEffect(() => {
    document.body.style.cursor = isHovered ? 'pointer' : '';
  }, [isHovered]);

  useFrame((state, dt) => {
    if (group.current) {
      const s = isHovered && !isSelected ? 1.04 : 1;
      const k = 1 - Math.exp(-10 * dt);
      group.current.scale.x += (s - group.current.scale.x) * k;
      group.current.scale.y += (s - group.current.scale.y) * k;
      group.current.scale.z += (s - group.current.scale.z) * k;
    }
    if (dot.current) {
      const pulse = 1 + Math.sin(state.clock.elapsedTime * 3) * 0.25;
      dot.current.scale.setScalar(pulse);
    }
  });

  const pointerHandlers = {
    onPointerOver: (e) => {
      e.stopPropagation();
      setHovered(id);
    },
    onPointerOut: () => setHovered((h) => (h === id ? null : h)),
    onClick: (e) => {
      e.stopPropagation();
      setSelected(id);
    },
  };

  return (
    <group {...groupProps}>
      <group ref={group} {...pointerHandlers}>
        {children}
        {/* Optional invisible box that makes small objects easier to hit. */}
        {hitbox && (
          <mesh position={hitbox.position}>
            <boxGeometry args={hitbox.size} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>
        )}
      </group>

      {!selected && (
        <mesh ref={dot} position={hintAt} {...pointerHandlers}>
          <sphereGeometry args={[0.04, 16, 16]} />
          <meshBasicMaterial color={config.accent} toneMapped={false} />
        </mesh>
      )}

      {isHovered && !selected && (
        <Html position={[hintAt[0], hintAt[1] + 0.12, hintAt[2]]} center zIndexRange={[10, 0]}>
          <div className="tag">{section?.label}</div>
        </Html>
      )}
    </group>
  );
}
