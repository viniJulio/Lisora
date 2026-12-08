import { Etiqueta, Titulo } from '../components/Basicos';
import { DEPOIMENTOS } from '../config';

/** Só entra na página quando houver depoimentos reais em config.ts. */
export default function Depoimentos() {
  return (
    <section id="depoimentos" data-cena className="capitulo flex flex-col justify-center">
      <div data-palco="depoimentos" className="palco pointer-events-none absolute inset-[10%]" />
      <div className="relative">
        <Etiqueta>Marcas do tempo</Etiqueta>
        <Titulo texto="Quem já levou uma" destaque="peça" />
        <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {DEPOIMENTOS.map((d, i) => (
            <li key={d.nome} className={`vidro-fosco inclina revela p-7 ${i % 3 === 1 ? 'lg:mt-10' : ''}`}>
              <blockquote className="font-display text-2xl leading-snug">“{d.texto}”</blockquote>
              <p className="mt-4 text-sm opacity-70">{d.nome}{d.contexto && `, ${d.contexto}`}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
