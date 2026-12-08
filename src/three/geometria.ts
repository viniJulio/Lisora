import * as THREE from 'three';
import { MeshSurfaceSampler } from 'three/examples/jsm/math/MeshSurfaceSampler.js';

const V2 = (x: number, y: number) => new THREE.Vector2(x, y);
const V3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** Superfície curva usada em pétalas e folhas: segue uma espinha e afina nas pontas. */
export function lamina(espinha: THREE.Vector3[], largura: number, concha: number) {
  const curva = new THREE.CatmullRomCurve3(espinha);
  const U = 36;
  const W = 14;
  const pos: number[] = [];
  const indices: number[] = [];
  const lateral = V3(1, 0, 0);
  for (let i = 0; i <= U; i++) {
    const u = i / U;
    const p = curva.getPoint(u);
    const normal = lateral.clone().cross(curva.getTangent(u)).normalize();
    const w = largura * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(u, 0.85))), 0.9) + 0.012 * (1 - u);
    for (let j = 0; j <= W; j++) {
      const v = (j / W) * 2 - 1;
      const dobra = concha * w * (v * v - 0.14 * Math.exp(-v * v * 40));
      const q = p.clone().addScaledVector(lateral, v * w).addScaledVector(normal, -dobra);
      pos.push(q.x, q.y, q.z);
    }
  }
  for (let i = 0; i < U; i++) {
    for (let j = 0; j < W; j++) {
      const k = i * (W + 1) + j;
      indices.push(k, k + W + 1, k + 1, k + 1, k + W + 1, k + W + 2);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}

export function lirio(petala: THREE.Material, miolo: THREE.Material) {
  const flor = new THREE.Group();
  const petalas: THREE.Mesh[] = [];
  for (let i = 0; i < 6; i++) {
    const fora = i % 2 === 0;
    const s = fora ? 1 : 0.9;
    const giro = new THREE.Group();
    giro.rotation.y = (i / 6) * Math.PI * 2 + 0.25;
    const m = new THREE.Mesh(
      lamina([V3(0, 0, 0.04), V3(0, 0.48 * s, 0.2 * s), V3(0, 0.84 * s, 0.56 * s), V3(0, 0.92 * s, 0.98 * s), V3(0, 0.72 * s, 1.24 * s)], fora ? 0.24 : 0.32, 0.55),
      petala,
    );
    if (!fora) m.position.y = 0.04;
    giro.add(m);
    flor.add(giro);
    petalas.push(m);
  }
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const curva = new THREE.CatmullRomCurve3([V3(0, 0, 0), V3(Math.cos(a) * 0.08, 0.55, Math.sin(a) * 0.08), V3(Math.cos(a) * 0.3, 0.98 + (i % 2) * 0.1, Math.sin(a) * 0.3)]);
    flor.add(new THREE.Mesh(new THREE.TubeGeometry(curva, 20, 0.01, 6), miolo));
    const ponta = new THREE.Mesh(new THREE.SphereGeometry(0.035, 16, 12), miolo);
    ponta.position.copy(curva.getPoint(1));
    flor.add(ponta);
  }
  return { flor, petalas };
}

export type MateriaisEscultura = Record<'petala' | 'ouro' | 'folha' | 'areia' | 'vidro', THREE.Material>;

/** O símbolo da marca em volume: lírio sobre a ampulheta, abraçado por folhas. */
export function escultura(m: MateriaisEscultura) {
  const grupo = new THREE.Group();
  const perfil = new THREE.SplineCurve([
    V2(0.16, -1.58), V2(0.5, -1.48), V2(0.72, -1.14), V2(0.6, -0.74), V2(0.24, -0.46), V2(0.075, -0.28),
    V2(0.24, -0.1), V2(0.55, 0.14), V2(0.62, 0.46), V2(0.46, 0.66), V2(0.18, 0.72),
  ]).getPoints(90);

  const vidro = new THREE.Mesh(new THREE.LatheGeometry(perfil, 64), m.vidro);
  vidro.renderOrder = 2;
  grupo.add(vidro);
  for (let i = 0; i < 2; i++) {
    const pontos = perfil.map((p) => V3(p.x * 1.03, p.y, 0).applyAxisAngle(V3(0, 1, 0), i * Math.PI));
    grupo.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pontos), 120, 0.032, 10), m.ouro));
  }
  for (const [r, y] of [[0.19, 0.72], [0.1, -0.28], [0.2, -1.58]]) {
    const anel = new THREE.Mesh(new THREE.TorusGeometry(r, 0.042, 12, 48), m.ouro);
    anel.rotation.x = Math.PI / 2;
    anel.position.y = y;
    grupo.add(anel);
  }
  grupo.add(
    new THREE.Mesh(new THREE.LatheGeometry([V2(0, -1.54), V2(0.45, -1.46), V2(0.66, -1.18), V2(0.58, -1.04), V2(0.28, -0.92), V2(0, -0.78)], 48), m.areia),
    new THREE.Mesh(new THREE.LatheGeometry([V2(0, -0.24), V2(0.07, -0.2), V2(0.34, 0.02), V2(0.47, 0.18), V2(0.24, 0.15), V2(0, 0.08)], 48), m.areia),
  );
  const flor = lirio(m.petala, m.ouro);
  flor.flor.position.y = 0.76;
  flor.flor.rotation.x = 0.36;
  grupo.add(flor.flor);
  for (const [a, fim] of [[Math.PI / 2, -1.25], [-Math.PI / 2, -1.25], [Math.PI / 2 + 0.5, -0.35], [-Math.PI / 2 - 0.5, -0.35]]) {
    const folha = new THREE.Mesh(lamina([V3(0, 0.74, 0.14), V3(0, 0.84, 0.76), V3(0, 0.2, 1.04), V3(0, fim, 0.88)], 0.12, 0.7), m.folha);
    folha.rotation.y = a;
    grupo.add(folha);
  }
  return { grupo, petalas: flor.petalas, vidro };
}

/** Espalha pontos sobre a superfície de um objeto, proporcionalmente à área. */
export function amostrar(objeto: THREE.Object3D, quantidade: number) {
  objeto.updateMatrixWorld(true);
  const malhas: { amostrador: MeshSurfaceSampler; area: number }[] = [];
  const t = new THREE.Triangle();
  objeto.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    const g: THREE.BufferGeometry = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    g.applyMatrix4(o.matrixWorld);
    const a = g.attributes.position.array;
    let area = 0;
    for (let i = 0; i < a.length; i += 9) {
      t.a.fromArray(a, i);
      t.b.fromArray(a, i + 3);
      t.c.fromArray(a, i + 6);
      area += t.getArea() || 0;
    }
    if (area > 0) malhas.push({ amostrador: new MeshSurfaceSampler(new THREE.Mesh(g)).build(), area });
  });
  const total = malhas.reduce((s, m) => s + m.area, 0);
  const saida = new Float32Array(quantidade * 3);
  const ponto = new THREE.Vector3();
  for (let i = 0; i < quantidade; i++) {
    let sorte = Math.random() * total;
    const m = malhas.find((x) => (sorte -= x.area) <= 0) ?? malhas[malhas.length - 1];
    m.amostrador.sample(ponto);
    ponto.toArray(saida, i * 3);
  }
  return saida;
}
