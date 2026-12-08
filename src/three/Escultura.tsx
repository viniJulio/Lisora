import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { escultura } from './geometria';
import { dissolvivel, suave } from './materiais';
import { novaPose, pose, quadro } from './palco';

export default function Escultura() {
  const orbitas = useRef<THREE.Group>(null);
  const area = useRef(novaPose());

  const obra = useMemo(() => {
    const some = { value: 0 };
    const mat = (o: THREE.MeshPhysicalMaterialParameters) => dissolvivel(new THREE.MeshPhysicalMaterial({ side: THREE.DoubleSide, ...o }), some);
    const materiais = {
      petala: mat({ color: '#f6e6d8', roughness: 0.32, clearcoat: 0.6, iridescence: 0.5, iridescenceIOR: 1.35, sheen: 0.6, sheenColor: '#ffb7a0', emissive: '#2a1612' }),
      ouro: mat({ color: '#e7a58e', metalness: 0.95, roughness: 0.2 }),
      folha: mat({ color: '#8fa88a', metalness: 0.2, roughness: 0.4, clearcoat: 0.5 }),
      areia: mat({ color: '#d9806f', roughness: 0.85, emissive: '#3a140f' }),
      vidro: mat({ color: '#ffffff', roughness: 0.03, clearcoat: 1, transparent: true, opacity: 0.16, depthWrite: false, envMapIntensity: 2.4 }),
    };
    return { some, materiais, ...escultura(materiais) };
  }, []);

  useEffect(
    () => () => {
      Object.values(obra.materiais).forEach((m) => m.dispose());
      obra.grupo.traverse((o) => o instanceof THREE.Mesh && o.geometry.dispose());
    },
    [obra],
  );

  useFrame(() => {
    const { f, tempo, abertura, mx, my } = quadro;
    const { grupo, some, petalas, vidro } = obra;
    some.value = suave(0.04, 0.62, f) * 1.08;
    grupo.visible = some.value < 1.05;
    if (orbitas.current) orbitas.current.visible = f < 0.5 && abertura > 0.05;
    if (!grupo.visible) return;

    const p = pose('abertura', area.current);
    const escala = Math.min(p.l / 2.8, p.a / 3.7);
    vidro.visible = f < 0.25;
    petalas.forEach((pt, i) => {
      pt.rotation.x = (1 - abertura) * -0.8 + Math.sin(tempo * 0.8 + i) * 0.02;
    });
    grupo.position.set(p.x, p.y + Math.sin(tempo * 0.9) * 0.05, 0);
    grupo.scale.setScalar(escala);
    grupo.rotation.set(-my * 0.15, Math.sin(tempo * 0.25) * 0.45 + mx * 0.6 + (1 - abertura) * -2.6 + f * 1.4, 0);

    orbitas.current?.position.set(p.x, p.y - 0.2 * escala, 0);
    orbitas.current?.scale.setScalar(escala);
    orbitas.current?.children.forEach((o, i) => {
      o.rotation.z = tempo * (i ? -0.07 : 0.1);
      ((o as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = 0.55 * (1 - suave(0, 0.5, f)) * abertura;
    });
  });

  return (
    <>
      <primitive object={obra.grupo} />
      <group ref={orbitas}>
        {[2.1, 2.55].map((r, i) => (
          <mesh key={r} rotation={[Math.PI / 2 + (i ? -0.25 : 0.2), 0, 0]}>
            <torusGeometry args={[r, 0.005, 6, 180]} />
            <meshBasicMaterial color={i ? '#b7a4d6' : '#f2a98f'} transparent />
          </mesh>
        ))}
      </group>
    </>
  );
}
