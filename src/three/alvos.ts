import * as THREE from 'three';
import { amostrar, escultura, lirio } from './geometria';

/** Cada capítulo tem um desenho de areia, seu tamanho natural e seu jeito de se mover. */
export const FORMAS_DE_GRAOS: Record<string, { l: number; a: number; mov: number; alfa: number }> = {
  abertura: { l: 2.6, a: 3.5, mov: 0, alfa: 0.12 },
  essencia: { l: 4.9, a: 4.5, mov: 0, alfa: 0.9 },
  atelie: { l: 8, a: 3, mov: 2, alfa: 0.5 },
  galeria: { l: 7, a: 3.6, mov: 1, alfa: 0.35 },
  depoimentos: { l: 5, a: 5, mov: 1, alfa: 0.35 },
  pedido: { l: 3.4, a: 4.4, mov: 3, alfa: 0.7 },
  rodape: { l: 7.6, a: 1.7, mov: 0, alfa: 0.95 },
};

const gerar = (n: number, fn: (i: number) => [number, number, number]) => {
  const a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) a.set(fn(i), i * 3);
  return a;
};
const ruido = (v: number) => (Math.random() - 0.5) * v;

export function criarAlvo(id: string, n: number): Float32Array {
  switch (id) {
    case 'abertura': {
      const m = new THREE.MeshBasicMaterial();
      return amostrar(escultura({ petala: m, ouro: m, folha: m, areia: m, vidro: m }).grupo, n);
    }
    case 'essencia': {
      const m = new THREE.MeshBasicMaterial();
      const { flor } = lirio(m, m);
      flor.scale.setScalar(2);
      flor.rotation.x = 1.05;
      flor.position.y = -0.7;
      return amostrar(flor, n);
    }
    case 'atelie':
      return gerar(n, (i) => {
        const u = Math.random() * 2 - 1;
        const a = u * 9 + (i % 2) * Math.PI;
        const r = 0.4 + u * u * 1;
        return [u * 4 + ruido(0.15), Math.sin(a) * r + ruido(0.15), Math.cos(a) * r + ruido(0.15)];
      });
    case 'galeria':
      // anéis concêntricos: o piso da vitrine
      return gerar(n, () => {
        const r = 0.8 + Math.floor(Math.random() * 6) * 0.52 + ruido(0.12);
        const a = Math.random() * Math.PI * 2;
        return [Math.cos(a) * r, -1.55 + ruido(0.06), Math.sin(a) * r * 0.8];
      });
    case 'depoimentos':
      return gerar(n, () => {
        const y = Math.random() * 2 - 1;
        const a = Math.random() * Math.PI * 2;
        const r = 2.4 + ruido(0.1);
        const h = Math.sqrt(1 - y * y);
        return [Math.cos(a) * h * r, y * r, Math.sin(a) * h * r];
      });
    case 'pedido':
      // ampulheta de areia, com um fio que cai pelo centro
      return gerar(n, (i) => {
        if (i % 12 === 0) return [ruido(0.06), ruido(3.2), ruido(0.06)];
        const y = Math.random() * 4.2 - 2.1;
        const r = 0.12 + Math.pow(Math.abs(y) / 2.1, 0.75) * 1.5 * (Math.abs(y) > 1.8 ? 0.85 : 1);
        const a = Math.random() * Math.PI * 2;
        return [Math.cos(a) * r, y, Math.sin(a) * r];
      });
    default: {
      // o nome da marca
      const tela = document.createElement('canvas');
      tela.width = 1200;
      tela.height = 300;
      const g = tela.getContext('2d', { willReadFrequently: true })!;
      g.font = '240px Marcellus, Georgia, serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText('LISORA', 600, 160);
      const dados = g.getImageData(0, 0, 1200, 300).data;
      const cheios: [number, number][] = [];
      for (let y = 0; y < 300; y += 2) {
        for (let x = 0; x < 1200; x += 2) if (dados[(y * 1200 + x) * 4 + 3] > 128) cheios.push([x, y]);
      }
      return gerar(n, () => {
        const [x, y] = cheios[(Math.random() * cheios.length) | 0];
        return [(x - 600 + Math.random() * 2) / 130, (160 - y + Math.random() * 2) / 130, ruido(0.1)];
      });
    }
  }
}
