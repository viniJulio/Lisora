import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { movimentoReduzido } from './aparelho';

gsap.registerPlugin(ScrollTrigger);

/** Prepara títulos e blocos escondidos; devolve a função que libera as animações. */
export function prepararEntradas() {
  if (movimentoReduzido()) return { liberar: () => {}, desligar: () => {} };

  document.documentElement.classList.add('anima');
  const titulos = [...document.querySelectorAll<HTMLElement>('.titulo')];
  titulos.forEach((t) => gsap.set(t.querySelectorAll('.palavra > span'), { yPercent: 115, rotate: 7 }));
  let olho: IntersectionObserver | undefined;

  return {
    liberar() {
      olho = new IntersectionObserver(
        (itens) =>
          itens.forEach(({ isIntersecting, target }) => {
            if (!isIntersecting) return;
            olho!.unobserve(target);
            if (target.classList.contains('titulo')) {
              gsap.to(target.querySelectorAll('.palavra > span'), { yPercent: 0, rotate: 0, duration: 1.1, stagger: 0.07, ease: 'expo.out' });
            } else target.classList.add('visivel');
          }),
        { threshold: 0.12 },
      );
      document.querySelectorAll('.titulo, .revela').forEach((el) => olho!.observe(el));
      ScrollTrigger.refresh();
    },
    desligar() {
      olho?.disconnect();
      document.documentElement.classList.remove('anima');
      titulos.forEach((t) => gsap.set(t.querySelectorAll('.palavra > span'), { clearProps: 'all' }));
    },
  };
}
