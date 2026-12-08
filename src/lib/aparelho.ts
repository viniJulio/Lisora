import type { Qualidade } from './estado';

export const movimentoReduzido = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const temMouse = () => matchMedia('(hover: hover) and (pointer: fine)').matches;

/** Descobre se há WebGL e qual nível de qualidade o aparelho aguenta. */
export function avaliarAparelho(): { webgl: boolean; qualidade: Qualidade } {
  const tela = document.createElement('canvas');
  const gl = tela.getContext('webgl2');
  if (!gl) return { webgl: false, qualidade: 'leve' };

  const info = gl.getExtension('WEBGL_debug_renderer_info');
  const placa = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : '';
  gl.getExtension('WEBGL_lose_context')?.loseContext();

  const nucleos = navigator.hardwareConcurrency || 4;
  const memoria = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  const economia = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;

  if (/swiftshader|llvmpipe|software/i.test(placa) || nucleos <= 2 || memoria <= 2 || economia) {
    return { webgl: true, qualidade: 'leve' };
  }
  if (innerWidth < 1024 || nucleos < 8 || memoria < 8) return { webgl: true, qualidade: 'media' };
  return { webgl: true, qualidade: 'alta' };
}
