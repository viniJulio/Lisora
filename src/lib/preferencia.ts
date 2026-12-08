import { avaliarAparelho } from './aparelho';
import { mudar, type Preferencia } from './estado';

const CHAVE = 'lisora-qualidade';

export function aplicarPreferencia(p: Preferencia) {
  const aparelho = avaliarAparelho();
  const sem3d = p === 'sem' || !aparelho.webgl;
  mudar({
    preferencia: p,
    sem3d,
    qualidade: p === 'alta' ? 'alta' : p === 'leve' ? 'leve' : aparelho.qualidade,
    ...(sem3d ? { cenaPronta: false } : {}),
  });
  try {
    localStorage.setItem(CHAVE, p);
  } catch {
    /* navegação privada: a escolha vale só nesta visita */
  }
  return aparelho;
}

export function preferenciaGuardada(): Preferencia {
  try {
    const v = localStorage.getItem(CHAVE);
    return v === 'alta' || v === 'leve' || v === 'sem' ? v : 'auto';
  } catch {
    return 'auto';
  }
}
