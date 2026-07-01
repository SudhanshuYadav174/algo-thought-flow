import { Canvas, useFrame } from "@react-three/fiber";
import { useMemo, useRef, Suspense } from "react";
import * as THREE from "three";

function Particles({ count = 400 }: { count?: number }) {
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 40;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 24;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 20;
    }
    return arr;
  }, [count]);

  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime;
    ref.current.rotation.y = t * 0.03;
    ref.current.rotation.x = Math.sin(t * 0.1) * 0.05;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
          count={positions.length / 3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.05}
        color="#5B8CFF"
        transparent
        opacity={0.7}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

function Wireframes() {
  const g = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!g.current) return;
    const t = state.clock.elapsedTime;
    g.current.rotation.y = t * 0.08;
    g.current.rotation.x = t * 0.05;
  });
  const cubes = useMemo(
    () =>
      Array.from({ length: 6 }, (_, i) => ({
        pos: [
          Math.cos((i / 6) * Math.PI * 2) * 8,
          Math.sin((i / 6) * Math.PI * 2) * 4,
          -4 - i * 0.5,
        ] as [number, number, number],
        scale: 0.6 + Math.random() * 0.8,
        color: i % 2 === 0 ? "#5B8CFF" : "#7C4DFF",
      })),
    [],
  );
  return (
    <group ref={g}>
      {cubes.map((c, i) => (
        <mesh key={i} position={c.pos} scale={c.scale}>
          <boxGeometry args={[1, 1, 1]} />
          <meshBasicMaterial color={c.color} wireframe transparent opacity={0.35} />
        </mesh>
      ))}
    </group>
  );
}

function Grid() {
  const ref = useRef<THREE.GridHelper>(null);
  useFrame((state) => {
    if (!ref.current) return;
    ref.current.position.z = ((state.clock.elapsedTime * 0.5) % 2) - 8;
  });
  const helper = useMemo(() => new THREE.GridHelper(40, 40, "#5B8CFF", "#7C4DFF"), []);
  return (
    <primitive ref={ref} object={helper} position={[0, -6, -8]} />
  );
}

function ParallaxRig({ children }: { children: React.ReactNode }) {
  const group = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!group.current) return;
    const { pointer } = state;
    group.current.position.x += (pointer.x * 0.6 - group.current.position.x) * 0.05;
    group.current.position.y += (pointer.y * 0.4 - group.current.position.y) * 0.05;
  });
  return <group ref={group}>{children}</group>;
}

export function Background3D() {
  return (
    <div className="fixed inset-0 -z-10 pointer-events-none">
      <Canvas
        camera={{ position: [0, 0, 10], fov: 60 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: true }}
      >
        <Suspense fallback={null}>
          <ambientLight intensity={0.4} />
          <pointLight position={[10, 10, 10]} intensity={1.2} color="#7C4DFF" />
          <pointLight position={[-10, -10, 5]} intensity={1} color="#5B8CFF" />
          <ParallaxRig>
            <Particles />
            <Wireframes />
            <Grid />
          </ParallaxRig>
        </Suspense>
      </Canvas>
      {/* Vignette overlay to keep UI readable */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 40%, oklch(0.14 0.03 265 / 0.85) 100%)",
        }}
      />
    </div>
  );
}