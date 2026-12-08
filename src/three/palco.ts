import * as THREE from 'three';
import { vivo } from '../lib/estado';

/** Estado compartilhado do quadro atual, atualizado pelo Diretor. */
export const quadro = { f: 0, tempo: 0, abertura: 0, meiaL: 5, meiaA: 3.15, largura: 1, altura: 1, mx: 0, my: 0 };

export const indice = (id: string) => vivo.capitulos.indexOf(id);
export const peso = (id: string) => {
  const i = indice(id);
  return i < 0 ? 0 : Math.max(0, 1 - Math.abs(quadro.f - i));
};

const elementos = new Map<string, Element>();
export type Pose = { x: number; y: number; l: number; a: number };

/**
 * Converte a área reservada na página (data-palco) em coordenadas do mundo 3D.
 * Assim o CSS decide onde cada objeto aparece, em qualquer tamanho de tela.
 */
export function pose(id: string, saida: Pose): Pose {
  let el = elementos.get(id);
  if (!el?.isConnected) {
    el = document.querySelector(`[data-palco="${id}"]`) ?? undefined;
    if (!el) return saida;
    elementos.set(id, el);
  }
  const r = el.getBoundingClientRect();
  const { largura, altura, meiaL, meiaA } = quadro;
  const cx = r.left + r.width / 2;
  const cy = Math.min(altura * 1.5, Math.max(-altura * 0.5, r.top + r.height / 2));
  saida.x = ((cx / largura) * 2 - 1) * meiaL;
  saida.y = (1 - (cy / altura) * 2) * meiaA;
  saida.l = (r.width / largura) * 2 * meiaL;
  saida.a = (r.height / altura) * 2 * meiaA;
  return saida;
}

export const novaPose = (): Pose => ({ x: 0, y: 0, l: 1, a: 1 });
export const vetorMouse = new THREE.Vector3(99, 99, 0);
