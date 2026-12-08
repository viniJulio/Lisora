import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';
import { Icone, type NomeIcone } from './Icones';
import { useEstado } from '../lib/estado';

type Comum = { cheio?: boolean; icone?: NomeIcone; children: ReactNode };

const conteudo = ({ children, icone }: Comum) => (
  <>
    <span>{children}</span>
    {icone && <Icone nome={icone} className="size-[18px]" />}
  </>
);

export function Botao({ cheio, icone, children, className = '', ...resto }: Comum & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="button" {...resto} className={`botao magnetico ${cheio ? 'cheio' : ''} ${className}`}>
      {conteudo({ children, icone })}
    </button>
  );
}

export function LinkBotao({ cheio, icone, children, className = '', ...resto }: Comum & AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a {...resto} className={`botao magnetico ${cheio ? 'cheio' : ''} ${className}`}>
      {conteudo({ children, icone })}
    </a>
  );
}

/** Título que sobe palavra por palavra. O trecho em `destaque` ganha a cor coral. */
export function Titulo({ texto, destaque, nivel = 2, className = '' }: { texto: string; destaque: string; nivel?: 1 | 2; className?: string }) {
  const Marca = nivel === 1 ? 'h1' : 'h2';
  const palavras = (frase: string) =>
    frase.split(' ').map((p, i) => (
      <span key={`${p}-${i}`}>
        <span className="palavra">
          <span>{p}</span>
        </span>{' '}
      </span>
    ));
  return (
    <Marca className={`titulo ${nivel === 1 ? 'titulo-1' : 'titulo-2'} ${className}`}>
      {palavras(texto)}
      <em>{palavras(destaque)}</em>
    </Marca>
  );
}

export function Etiqueta({ children }: { children: ReactNode }) {
  return <p className="etiqueta revela">{children}</p>;
}

/** Desenho estático que ocupa o lugar do 3D quando ele está desligado. */
export function Simbolo({ nome }: { nome: NomeIcone }) {
  const sem3d = useEstado((e) => e.sem3d);
  return sem3d ? <Icone nome={nome} className="reserva-icone" /> : null;
}
