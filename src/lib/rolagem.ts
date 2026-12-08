import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { vivo } from './estado';

const limitar = (v: number) => Math.min(1, Math.max(0, v));

/**
 * Transforma a rolagem num número contínuo de capítulos (0, 1, 2…),
 * usado pela cena 3D, pelos ambientes de cor e pelo menu.
 */
export function ligarRolagem(aoMudar: (ativo: string) => void) {
  const sinal = new AbortController();
  const aoRolar = () => {
    const secoes = [...document.querySelectorAll<HTMLElement>('[data-cena]')];
    const alto = innerHeight;
    vivo.capitulos = secoes.map((s) => s.id);
    let f = 0;
    secoes.slice(1).forEach((s) => {
      f += limitar((alto - s.getBoundingClientRect().top) / (alto * 0.85));
    });
    vivo.f = f;

    document.querySelectorAll<HTMLElement>('.ambientes i').forEach((a) => {
      const i = vivo.capitulos.indexOf(a.dataset.de!);
      a.style.opacity = String(i <= 0 ? (i === 0 ? 1 : 0) : limitar(f - i + 1));
    });
    const trilha = document.getElementById('trilha');
    if (trilha) trilha.style.transform = `scaleY(${limitar(scrollY / (document.documentElement.scrollHeight - alto))})`;

    // parallax das palavras gigantes ao fundo
    document.querySelectorAll<HTMLElement>('.fundo-palavra').forEach((p) => {
      const r = p.parentElement!.getBoundingClientRect();
      p.style.setProperty('--py', `${((r.top + r.height / 2 - alto / 2) / alto) * 120}px`);
    });
    aoMudar(vivo.capitulos[Math.round(f)] ?? '');
  };
  addEventListener('scroll', aoRolar, { passive: true, signal: sinal.signal });
  addEventListener('resize', aoRolar, { signal: sinal.signal });
  ScrollTrigger.addEventListener('refresh', aoRolar);
  aoRolar();
  return () => {
    sinal.abort();
    ScrollTrigger.removeEventListener('refresh', aoRolar);
  };
}
