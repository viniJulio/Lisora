import { useSyncExternalStore } from 'react';

export type Qualidade = 'alta' | 'media' | 'leve';
export type Preferencia = 'auto' | 'alta' | 'leve' | 'sem';

type Estado = {
  peca: number;
  ampliada: boolean;
  qualidade: Qualidade;
  preferencia: Preferencia;
  cenaPronta: boolean;
  aberto: boolean;
  sem3d: boolean;
  pedido: { tipo: string; ideia: string; vez: number };
};

let estado: Estado = {
  peca: 0,
  ampliada: false,
  qualidade: 'media',
  preferencia: 'auto',
  cenaPronta: false,
  aberto: false,
  sem3d: false,
  pedido: { tipo: '', ideia: '', vez: 0 },
};

const ouvintes = new Set<() => void>();
const assinar = (fn: () => void) => {
  ouvintes.add(fn);
  return () => void ouvintes.delete(fn);
};

export const ler = () => estado;
export const mudar = (parte: Partial<Estado>) => {
  estado = { ...estado, ...parte };
  ouvintes.forEach((fn) => fn());
};
export function useEstado<T>(escolher: (e: Estado) => T): T {
  return useSyncExternalStore(assinar, () => escolher(estado));
}

/** Valores que mudam a cada quadro. Ficam fora do React para não redesenhar a página. */
export const vivo = {
  f: 0,
  capitulos: [] as string[],
  mouse: { x: 0, y: 0, ativo: false },
  galeria: { arrasto: 0, segurando: false },
};
