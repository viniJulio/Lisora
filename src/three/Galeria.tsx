import { useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { Component, Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import * as THREE from 'three';
import { fotoDe, PECAS, type Peca } from '../config';
import { ler, vivo } from '../lib/estado';
import { ALTURA, criarQuadro } from './quadroFoto';
import { dissolvivel, suave, type Uniforme } from './materiais';
import { novaPose, peso, pose, quadro } from './palco';

const PASSO = (Math.PI * 2) / PECAS.length;

/** Se o arquivo GLB falhar, a foto continua na vitrine. */
class SeFalhar extends Component<{ reserva: ReactNode; children: ReactNode }, { falhou: boolean }> {
  state = { falhou: false };
  static getDerivedStateFromError() {
    return { falhou: true };
  }
  render() {
    return this.state.falhou ? this.props.reserva : this.props.children;
  }
}

/** Modelo real (.glb), centralizado e ajustado à altura da vitrine. Aceita compressão Draco e Meshopt. */
function Modelo({ url, some }: { url: string; some: Uniforme }) {
  const { scene } = useGLTF(url);
  const pronto = useMemo(() => {
    const copia = scene.clone(true);
    copia.traverse((o) => {
      if (o instanceof THREE.Mesh) o.material = dissolvivel((o.material as THREE.Material).clone(), some);
    });
    const caixa = new THREE.Box3().setFromObject(copia);
    const tam = caixa.getSize(new THREE.Vector3());
    const k = ALTURA / Math.max(tam.x, tam.y, tam.z, 0.001);
    copia.scale.multiplyScalar(k);
    copia.position.sub(caixa.getCenter(new THREE.Vector3()).multiplyScalar(k));
    const grupo = new THREE.Group();
    grupo.add(copia);
    return grupo;
  }, [scene, some]);
  return <primitive object={pronto} />;
}

function criarItem(peca: Peca) {
  const some: Uniforme = { value: 1.1 };
  return { peca, some, quadroFoto: criarQuadro(some) };
}

export default function Galeria() {
  const itens = useMemo(() => PECAS.map(criarItem), []);
  const grupos = useRef<(THREE.Group | null)[]>([]);
  const raiz = useRef<THREE.Group>(null);
  const area = useRef(novaPose());
  const giro = useRef(0);
  // fotos e modelos só são baixados quando a pessoa se aproxima da galeria
  const [perto, setPerto] = useState(false);

  useEffect(() => {
    if (perto) itens.forEach(({ peca, quadroFoto }) => quadroFoto.carregar(fotoDe(peca)));
  }, [perto, itens]);

  useEffect(() => () => itens.forEach(({ quadroFoto }) => quadroFoto.descartar()), [itens]);

  useFrame((_, dt) => {
    const presenca = suave(0.35, 0.9, peso('galeria'));
    const i = vivo.capitulos.indexOf('galeria');
    if (!perto && Math.abs(quadro.f - i) < 1.4) setPerto(true);
    if (!raiz.current) return;
    raiz.current.visible = presenca > 0.001;
    if (!raiz.current.visible) return;

    const { peca } = ler();
    const p = pose('galeria', area.current);
    const k = 1 - Math.exp(-6 * dt);
    const alvo = -peca * PASSO + vivo.galeria.arrasto;
    giro.current += Math.atan2(Math.sin(alvo - giro.current), Math.cos(alvo - giro.current)) * k;

    // altura do quadro da frente, limitada pelo espaço que o CSS reservou
    const altura = Math.min(p.a * 0.92, p.l * 0.85);
    const raio = Math.max(altura * 0.9, p.l * 0.33);
    raiz.current.position.set(p.x, p.y, 0);

    grupos.current.forEach((g, n) => {
      if (!g) return;
      const angulo = n * PASSO + giro.current;
      const frente = (Math.cos(angulo) + 1) / 2; // 1 na frente, 0 atrás
      const ativa = n === peca;
      g.position.set(Math.sin(angulo) * raio, Math.sin(quadro.tempo * 0.8 + n) * 0.02 * altura, (Math.cos(angulo) - 1) * raio * 0.9);
      g.scale.setScalar((altura / ALTURA) * (0.55 + 0.45 * Math.pow(frente, 3)));
      g.rotation.y = -Math.sin(angulo) * 0.55 + (ativa ? quadro.mx * 0.35 : 0);
      g.rotation.x = ativa ? -quadro.my * 0.18 : 0;
      itens[n].some.value = (1 - presenca) * 1.1;
      g.visible = itens[n].some.value < 1.05;
    });
  });

  return (
    <group ref={raiz} visible={false}>
      {itens.map(({ peca, quadroFoto, some }, n) => (
        <group key={peca.id} ref={(g) => void (grupos.current[n] = g)}>
          {peca.modelo && perto ? (
            <SeFalhar reserva={<primitive object={quadroFoto.grupo} />}>
              <Suspense fallback={<primitive object={quadroFoto.grupo} />}>
                <Modelo url={`./${peca.modelo}`} some={some} />
              </Suspense>
            </SeFalhar>
          ) : (
            <primitive object={quadroFoto.grupo} />
          )}
        </group>
      ))}
    </group>
  );
}
