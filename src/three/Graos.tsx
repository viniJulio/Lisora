import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { ler, useEstado, vivo, type Qualidade } from '../lib/estado';
import { criarAlvo, FORMAS_DE_GRAOS } from './alvos';
import { suave } from './materiais';
import { novaPose, pose, quadro, vetorMouse } from './palco';

const LIMITE: Record<Qualidade, number> = { alta: 28000, media: 14000, leve: 6000 };

const vertexShader = /* glsl */ `
  uniform float uT, uTempo, uPixel, uTam, uMovDe, uMovPara, uGiroDe, uGiroPara;
  uniform vec4 uDe, uPara;   // posição (xyz) e escala (w) de cada desenho
  uniform vec3 uMouse;
  attribute vec3 aPara;
  attribute float aSemente;
  varying vec3 vCor;

  vec3 mover(vec3 p, float tipo, float giro) {
    float c = cos(giro), s = sin(giro);
    p.xz = mat2(c, s, -s, c) * p.xz;
    if (tipo > 0.5 && tipo < 1.5) {          // órbita
      float g = uTempo * 0.14; c = cos(g); s = sin(g);
      p.xz = mat2(c, s, -s, c) * p.xz;
      p.yz = mat2(0.94, 0.34, -0.34, 0.94) * p.yz;
    } else if (tipo > 1.5 && tipo < 2.5) {   // espiral
      float h = uTempo * 0.35; c = cos(h); s = sin(h);
      p.yz = mat2(c, s, -s, c) * p.yz;
    } else if (tipo > 2.5) {                 // ampulheta que gira
      float g = uTempo * 0.22; c = cos(g); s = sin(g);
      p.xz = mat2(c, s, -s, c) * p.xz;
      if (length(p.xz) < 0.06) p.y = mod(p.y - uTempo * 0.9 + 1.6, 3.2) - 1.6;
    }
    return p;
  }

  void main() {
    float t = clamp(uT * 1.35 - aSemente * 0.35, 0.0, 1.0);
    t = t * t * (3.0 - 2.0 * t);
    vec3 de = mover(position, uMovDe, uGiroDe) * uDe.w + uDe.xyz;
    vec3 para = mover(aPara, uMovPara, uGiroPara) * uPara.w + uPara.xyz;
    vec3 p = mix(de, para, t);

    float agito = sin(uT * 3.14159);
    vec3 onda = vec3(sin(uTempo * 0.7 + aSemente * 40.0), cos(uTempo * 0.6 + aSemente * 23.0), sin(uTempo * 0.5 + aSemente * 61.0));
    p += onda * (0.012 + agito * aSemente * 0.55);

    vec2 d = p.xy - uMouse.xy;
    p.xy += normalize(d + 0.0001) * smoothstep(0.75, 0.0, length(d)) * 0.3;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uTam * uPixel * (0.45 + aSemente) * (10.0 / -mv.z);

    float s = fract(aSemente * 7.31);
    vCor = s < 0.45 ? vec3(0.95, 0.66, 0.56) : s < 0.75 ? vec3(0.96, 0.91, 0.86) : s < 0.9 ? vec3(0.72, 0.64, 0.84) : vec3(0.66, 0.75, 0.63);
  }
`;

const fragmentShader = /* glsl */ `
  uniform float uAlfa;
  varying vec3 vCor;
  void main() {
    float r = length(gl_PointCoord - 0.5);
    if (r > 0.5) discard;
    gl_FragColor = vec4(vCor, smoothstep(0.5, 0.05, r) * uAlfa);
  }
`;

export default function Graos({ aoFicarPronto }: { aoFicarPronto: () => void }) {
  const qualidade = useEstado((e) => e.qualidade);
  const dpr = useThree((s) => s.viewport.dpr);
  const total = useMemo(() => LIMITE[ler().qualidade], []);
  const alvos = useRef(new Map<string, Float32Array>());
  const trecho = useRef('');
  const areaDe = useRef(novaPose());
  const areaPara = useRef(novaPose());

  const { geometria, material, uniforms } = useMemo(() => {
    const geometria = new THREE.BufferGeometry();
    geometria.setAttribute('position', new THREE.BufferAttribute(new Float32Array(total * 3), 3));
    geometria.setAttribute('aPara', new THREE.BufferAttribute(new Float32Array(total * 3), 3));
    geometria.setAttribute('aSemente', new THREE.BufferAttribute(Float32Array.from({ length: total }, Math.random), 1));
    const uniforms = {
      uT: { value: 0 }, uTempo: { value: 0 }, uAlfa: { value: 0 }, uPixel: { value: 1 }, uTam: { value: 2.3 },
      uMovDe: { value: 0 }, uMovPara: { value: 0 }, uGiroDe: { value: 0 }, uGiroPara: { value: 0 },
      uDe: { value: new THREE.Vector4(0, 0, 0, 1) }, uPara: { value: new THREE.Vector4(0, 0, 0, 1) },
      uMouse: { value: vetorMouse },
    };
    const material = new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    return { geometria, material, uniforms };
  }, [total]);

  useEffect(() => {
    let vivoAqui = true;
    // o nome depende da fonte carregada
    void document.fonts.load('240px Marcellus').finally(() => {
      if (!vivoAqui) return;
      alvos.current.delete('rodape');
      trecho.current = '';
    });
    aoFicarPronto();
    return () => {
      vivoAqui = false;
      geometria.dispose();
      material.dispose();
    };
  }, [geometria, material, aoFicarPronto]);

  // quando a qualidade cai, desenha menos grãos
  useEffect(() => {
    geometria.setDrawRange(0, Math.min(total, LIMITE[qualidade]));
  }, [qualidade, total, geometria]);

  const obter = (id: string) => {
    let a = alvos.current.get(id);
    if (!a) {
      a = criarAlvo(id, total);
      alvos.current.set(id, a);
    }
    return a;
  };

  useFrame(() => {
    const ids = vivo.capitulos;
    if (ids.length < 2) return;
    const { f, tempo, abertura, mx } = quadro;
    const i = Math.max(0, Math.min(ids.length - 2, Math.floor(f)));
    const t = Math.min(1, Math.max(0, f - i));
    const de = ids[i];
    const para = ids[i + 1];

    if (trecho.current !== `${de}>${para}`) {
      trecho.current = `${de}>${para}`;
      const pos = geometria.getAttribute('position') as THREE.BufferAttribute;
      const alvo = geometria.getAttribute('aPara') as THREE.BufferAttribute;
      (pos.array as Float32Array).set(obter(de));
      (alvo.array as Float32Array).set(obter(para));
      pos.needsUpdate = true;
      alvo.needsUpdate = true;
    }

    const configurar = (id: string, area: typeof areaDe.current, saida: THREE.Vector4) => {
      const forma = FORMAS_DE_GRAOS[id];
      const p = pose(id, area);
      saida.set(p.x, p.y, 0, Math.min(p.l / forma.l, p.a / forma.a));
      // na abertura os grãos acompanham o giro da escultura
      const giro = id === 'abertura' ? Math.sin(tempo * 0.25) * 0.45 + mx * 0.6 + f * 1.4 : forma.mov === 0 ? mx * (id === 'rodape' ? 0.12 : 0.35) : 0;
      return { forma, giro };
    };
    const a = configurar(de, areaDe.current, uniforms.uDe.value);
    const b = configurar(para, areaPara.current, uniforms.uPara.value);

    // em telas estreitas os desenhos ficam menores: grãos menores evitam o borrão branco
    const tam = qualidade === 'alta' ? 2.3 : qualidade === 'media' ? 2.5 : 3;
    uniforms.uTam.value = tam * THREE.MathUtils.clamp(Math.sqrt(quadro.largura / 1300), 0.55, 1);
    uniforms.uT.value = t;
    uniforms.uTempo.value = tempo;
    uniforms.uPixel.value = dpr;
    uniforms.uMovDe.value = a.forma.mov;
    uniforms.uMovPara.value = b.forma.mov;
    uniforms.uGiroDe.value = a.giro;
    uniforms.uGiroPara.value = b.giro;
    uniforms.uAlfa.value = THREE.MathUtils.lerp(a.forma.alfa, b.forma.alfa, suave(0, 0.5, t)) * abertura;
  });

  return <points geometry={geometria} material={material} frustumCulled={false} />;
}
