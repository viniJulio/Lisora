import { movimentoReduzido, temMouse } from './aparelho';
import { vivo } from './estado';

/** Cursor, botões magnéticos e cards que inclinam, tudo por delegação de eventos. */
export function ligarInteracoes(cursor: HTMLElement) {
  const sinal = new AbortController();
  const { signal } = sinal;

  addEventListener(
    'pointermove',
    (e) => {
      vivo.mouse.x = (e.clientX / innerWidth) * 2 - 1;
      vivo.mouse.y = 1 - (e.clientY / innerHeight) * 2;
      vivo.mouse.ativo = true;
    },
    { passive: true, signal },
  );
  // no toque, os grãos só reagem enquanto o dedo está na tela
  addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') vivo.mouse.ativo = false; }, { signal });
  addEventListener('pointercancel', () => { vivo.mouse.ativo = false; }, { signal });

  if (!temMouse() || movimentoReduzido()) return () => sinal.abort();

  document.documentElement.classList.add('cursor-proprio');
  const ponto = cursor.querySelector<HTMLElement>('.ponto')!;
  const aro = cursor.querySelector<HTMLElement>('.aro')!;
  const rotulo = aro.querySelector('span')!;
  const alvo = { x: -100, y: -100 };
  const atras = { x: -100, y: -100 };
  let quadro = 0;
  let ima: HTMLElement | null = null;
  let card: HTMLElement | null = null;

  const rotular = (t: Element) => {
    const com = t.closest<HTMLElement>('[data-cursor]');
    cursor.classList.toggle('rotulo', !!com);
    cursor.classList.toggle('sobre', !!t.closest('a, button'));
    cursor.classList.toggle('texto', !!t.closest('input, textarea'));
    rotulo.textContent = com?.dataset.cursor ?? '';
  };

  const soltar = (el: HTMLElement | null, props: string[]) => props.forEach((p) => el?.style.removeProperty(p));

  addEventListener(
    'pointermove',
    (e) => {
      alvo.x = e.clientX;
      alvo.y = e.clientY;
      ponto.style.transform = `translate(${alvo.x}px, ${alvo.y}px)`;
      const t = e.target as Element;
      rotular(t);

      const m = t.closest<HTMLElement>('.magnetico');
      if (m !== ima) soltar(ima, ['--tx', '--ty']);
      ima = m;
      if (m) {
        const r = m.getBoundingClientRect();
        m.style.setProperty('--tx', `${(e.clientX - r.left - r.width / 2) * 0.22}px`);
        m.style.setProperty('--ty', `${(e.clientY - r.top - r.height / 2) * 0.35}px`);
      }

      const c = t.closest<HTMLElement>('.inclina');
      if (c !== card) soltar(card, ['--rx', '--ry']);
      card = c;
      if (c) {
        const r = c.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width;
        const y = (e.clientY - r.top) / r.height;
        c.style.setProperty('--ry', `${(x - 0.5) * 9}deg`);
        c.style.setProperty('--rx', `${(0.5 - y) * 9}deg`);
        c.style.setProperty('--mx', `${x * 100}%`);
        c.style.setProperty('--my', `${y * 100}%`);
      }
    },
    { passive: true, signal },
  );
  addEventListener('scroll', () => {
    const t = document.elementFromPoint(alvo.x, alvo.y);
    if (t) rotular(t);
  }, { passive: true, signal });
  addEventListener('pointerdown', () => cursor.classList.add('pressionado'), { signal });
  addEventListener('pointerup', () => cursor.classList.remove('pressionado'), { signal });

  const seguir = () => {
    atras.x += (alvo.x - atras.x) * 0.18;
    atras.y += (alvo.y - atras.y) * 0.18;
    aro.style.transform = `translate(${atras.x}px, ${atras.y}px)`;
    quadro = requestAnimationFrame(seguir);
  };
  seguir();

  return () => {
    sinal.abort();
    cancelAnimationFrame(quadro);
    document.documentElement.classList.remove('cursor-proprio');
  };
}
