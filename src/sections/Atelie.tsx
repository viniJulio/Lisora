import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLayoutEffect, useRef } from 'react';
import { Botao, Etiqueta, LinkBotao, Titulo } from '../components/Basicos';
import { Icone, type NomeIcone } from '../components/Icones';
import { pedirPeca } from '../lib/pedido';

gsap.registerPlugin(ScrollTrigger);

const ETAPAS: { icone: NomeIcone; nome: string; texto: string }[] = [
  { icone: 'conversa', nome: 'Ideia', texto: 'Você conta o que imagina e envia suas referências.' },
  { icone: 'cubo', nome: 'Modelagem', texto: 'A forma é construída em 3D e apresentada para você aprovar.' },
  { icone: 'gota', nome: 'Matéria', texto: 'Definimos material, cor e acabamento, e a peça é produzida.' },
  { icone: 'caixa', nome: 'Entrega', texto: 'Combinamos a retirada ou o envio da sua peça.' },
];

export default function Atelie() {
  const fixo = useRef<HTMLDivElement>(null);
  const trilho = useRef<HTMLOListElement>(null);

  // no desktop, a rolagem vertical percorre as etapas na horizontal
  useLayoutEffect(() => {
    const midia = gsap.matchMedia();
    midia.add('(min-width: 1024px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)', () => {
      const lista = trilho.current!;
      const distancia = () => Math.max(0, lista.scrollWidth - lista.parentElement!.clientWidth);
      lista.classList.add('horizontal');
      gsap.to(lista, {
        x: () => -distancia(),
        ease: 'none',
        scrollTrigger: { trigger: fixo.current, pin: true, scrub: 0.6, start: 'top top', end: () => `+=${distancia() + innerHeight * 0.4}`, invalidateOnRefresh: true },
      });
      return () => lista.classList.remove('horizontal');
    });
    return () => midia.revert();
  }, []);

  return (
    <section id="atelie" data-cena className="capitulo">
      <Etiqueta>Ateliê</Etiqueta>
      <Titulo texto="Dois caminhos para a" destaque="sua peça" className="max-w-[12em]" />
      <div className="mb-16 grid gap-5 lg:grid-cols-[1.2fr_1fr]">
        <article className="vidro-fosco inclina revela flex flex-col items-start gap-4 p-8">
          <Icone nome="estrela" className="size-10 text-coral" />
          <h3 className="text-4xl!">Peças prontas</h3>
          <p className="opacity-80">Peças que o estúdio já produziu, para conhecer na vitrine.</p>
          <LinkBotao href="#galeria" icone="seta">Ir à galeria</LinkBotao>
        </article>
        <article className="vidro-fosco inclina revela flex flex-col items-start gap-4 p-8 lg:mt-14">
          <Icone nome="conversa" className="size-10 text-salvia" />
          <h3 className="text-4xl!">Sob encomenda</h3>
          <p className="opacity-80">Uma peça pensada a partir da sua ideia ou referência.</p>
          <Botao icone="seta" onClick={() => pedirPeca('Sob encomenda', '')}>Começar pedido</Botao>
        </article>
      </div>

      <div ref={fixo} className="relative flex flex-col justify-center gap-8 py-10 lg:min-h-svh">
        <div data-palco="atelie" className="palco pointer-events-none absolute inset-0" />
        <h3 className="relative text-4xl! lg:text-5xl!">Quatro viradas da ampulheta</h3>
        <div className="relative">
          <ol ref={trilho} className="trilho">
            {ETAPAS.map((e, i) => (
              <li key={e.nome} className="vidro-fosco inclina etapa">
                <b aria-hidden="true">{i + 1}</b>
                <Icone nome={e.icone} className="mb-auto size-10 text-coral" />
                <h3>{e.nome}</h3>
                <p className="text-sm opacity-80">{e.texto}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
