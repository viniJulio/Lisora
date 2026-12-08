import { Environment, Lightformer, PerformanceMonitor } from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useCallback, useRef } from 'react';
import * as THREE from 'three';
import { movimentoReduzido } from '../lib/aparelho';
import { ler, mudar, useEstado, vivo } from '../lib/estado';
import Escultura from './Escultura';
import Galeria from './Galeria';
import Graos from './Graos';
import { quadro, vetorMouse } from './palco';

const FOV = 35;

/** Conduz câmera, tempo e luz de cada quadro. */
function Diretor() {
  const doMouse = useRef<THREE.PointLight>(null);
  const inicio = useRef<number | null>(null);
  const raio = useRef(new THREE.Raycaster());
  const plano = useRef(new THREE.Plane(new THREE.Vector3(0, 0, 1), 0));
  const ponto = useRef(new THREE.Vector2());
  const calmo = useRef(movimentoReduzido());
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const size = useThree((s) => s.size);

  useFrame((estadoR3f, delta) => {
    const dt = Math.min(0.05, delta);
    const parado = calmo.current;
    const k = (v: number) => 1 - Math.exp(-v * dt);

    quadro.largura = size.width;
    quadro.altura = size.height;
    quadro.meiaA = Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * 10;
    quadro.meiaL = quadro.meiaA * (size.width / size.height);
    quadro.tempo += parado ? 0 : dt;
    quadro.f += (vivo.f - quadro.f) * (parado ? 1 : k(5));
    quadro.mx += ((parado ? 0 : vivo.mouse.x) - quadro.mx) * k(4);
    quadro.my += ((parado ? 0 : vivo.mouse.y) - quadro.my) * k(4);

    // abertura cinematográfica: a câmera se aproxima enquanto o lírio abre
    const agora = estadoR3f.clock.elapsedTime;
    const { aberto } = ler();
    if (aberto && inicio.current === null) inicio.current = agora;
    const x = parado ? 1 : inicio.current === null ? 0 : Math.min(1, (agora - inicio.current) / 3.2);
    quadro.abertura = 1 - Math.pow(1 - x, 4);

    camera.position.set(quadro.mx * 0.25, quadro.my * 0.18, 10 + (1 - quadro.abertura) * 6);
    camera.lookAt(0, 0, 0);

    doMouse.current?.position.set(quadro.mx * quadro.meiaL, quadro.my * quadro.meiaA, 2.5);

    if (vivo.mouse.ativo && !parado) {
      ponto.current.set(vivo.mouse.x, vivo.mouse.y);
      raio.current.setFromCamera(ponto.current, camera);
      raio.current.ray.intersectPlane(plano.current, vetorMouse);
    } else vetorMouse.set(99, 99, 0);
  }, -1);

  return (
    <>
      <directionalLight intensity={2} color="#ffd9bf" position={[4.5, 4, 5.4]} />
      <directionalLight intensity={2.2} color="#b7a4ff" position={[-6, 2, -4]} />
      <pointLight ref={doMouse} intensity={14} distance={12} color="#ffa98a" />
      <ambientLight intensity={0.15} />
    </>
  );
}

/** Reflexos de estúdio gerados no próprio aparelho, sem baixar imagens. */
function Reflexos() {
  return (
    <Environment resolution={256} frames={1}>
      <color attach="background" args={['#2a2027']} />
      <Lightformer intensity={3} position={[0, 5, -3]} scale={[10, 3, 1]} color="#fff2e8" />
      <Lightformer intensity={2} position={[-6, 1, 2]} rotation-y={Math.PI / 2} scale={[8, 2, 1]} color="#c9b6ff" />
      <Lightformer intensity={2} position={[6, 0, 2]} rotation-y={-Math.PI / 2} scale={[8, 2, 1]} color="#ffc3ab" />
      <Lightformer form="ring" intensity={4} position={[2, 2, 6]} scale={1.5} />
    </Environment>
  );
}

export default function Mundo() {
  const qualidade = useEstado((e) => e.qualidade);
  const preferencia = useEstado((e) => e.preferencia);
  const pronto = useCallback(() => {
    // espera alguns quadros para a cena já estar desenhada
    requestAnimationFrame(() => requestAnimationFrame(() => mudar({ cenaPronta: true })));
  }, []);

  return (
    <Canvas
      key={preferencia}
      className="mundo"
      style={{ position: 'fixed', inset: 0, zIndex: -1, pointerEvents: 'none' }}
      dpr={qualidade === 'alta' ? [1, 1.75] : qualidade === 'media' ? [1, 1.4] : 1}
      camera={{ fov: FOV, position: [0, 0, 10], near: 0.1, far: 60 }}
      gl={{ antialias: qualidade !== 'leve', alpha: true, powerPreference: 'high-performance' }}
      onCreated={({ gl }) =>
        gl.domElement.addEventListener('webglcontextlost', () => {
          // ao trocar a qualidade, o canvas antigo é descartado de propósito: isso não é falha
          if (gl.domElement.isConnected) mudar({ sem3d: true });
        })
      }
      aria-hidden="true"
    >
      <PerformanceMonitor
        onDecline={() => {
          const e = ler();
          if (e.preferencia === 'auto' && e.aberto) mudar({ qualidade: e.qualidade === 'alta' ? 'media' : 'leve' });
        }}
      />
      <Diretor />
      <Reflexos />
      <Escultura />
      <Graos aoFicarPronto={pronto} />
      <Galeria />
    </Canvas>
  );
}
