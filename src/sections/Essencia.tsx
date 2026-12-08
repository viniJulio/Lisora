import { Etiqueta, Simbolo, Titulo } from '../components/Basicos';
import { Icone, type NomeIcone } from '../components/Icones';

const PRINCIPIOS: { icone: NomeIcone; nome: string; texto: string }[] = [
  { icone: 'cubo', nome: 'Volume', texto: 'Cada forma é pensada para ser vista de todos os lados.' },
  { icone: 'sol', nome: 'Luz', texto: 'O acabamento é escolhido pela maneira como reflete e acolhe a luz.' },
  { icone: 'tempo', nome: 'Tempo', texto: 'Sem pressa no detalhe: é nele que a peça se torna única.' },
];

export default function Essencia() {
  return (
    <section id="essencia" data-cena className="capitulo grid content-center items-center gap-8 lg:grid-cols-2">
      <p className="fundo-palavra" aria-hidden="true">florir</p>
      <div data-palco="essencia" className="palco h-[40svh] lg:h-[72svh]">
        <Simbolo nome="lirio" />
      </div>
      <div className="max-w-xl">
        <Etiqueta>Essência</Etiqueta>
        <Titulo texto="Do primeiro grão à" destaque="última pétala" />
        <p className="revela mb-8 opacity-80">O Studio Lisora une o lírio e a ampulheta: delicadeza na forma, paciência no fazer.</p>
        <ul className="grid gap-3.5">
          {PRINCIPIOS.map((p, i) => (
            <li key={p.nome} className={`vidro-fosco inclina revela flex gap-5 px-6 py-5 ${i === 1 ? 'lg:mr-11 lg:-ml-11' : ''}`}>
              <Icone nome={p.icone} className="size-8 shrink-0 text-coral" />
              <div>
                <h3>{p.nome}</h3>
                <p className="text-sm opacity-80">{p.texto}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
