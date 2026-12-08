import { useRef, type MouseEvent, type PointerEvent } from 'react';
import Ampliada from '../components/Ampliada';
import { Botao, Etiqueta, Titulo } from '../components/Basicos';
import { Icone } from '../components/Icones';
import { fotoDe, miniDe, PECAS } from '../config';
import { ler, mudar, useEstado, vivo } from '../lib/estado';
import { pedirPeca } from '../lib/pedido';

const ir = (n: number) => mudar({ peca: (n + PECAS.length) % PECAS.length });

export default function Galeria() {
  const ativa = useEstado((e) => e.peca);
  const sem3d = useEstado((e) => e.sem3d);
  const inicio = useRef<number | null>(null);
  const arrastou = useRef(false);
  const peca = PECAS[ativa];

  const pegar = (e: PointerEvent<HTMLDivElement>) => {
    inicio.current = e.clientX;
    arrastou.current = false;
    vivo.galeria.segurando = true;
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const arrastar = (e: PointerEvent) => {
    if (inicio.current === null) return;
    if (Math.abs(e.clientX - inicio.current) > 8) arrastou.current = true;
    vivo.galeria.arrasto = (e.clientX - inicio.current) * 0.006;
  };
  const largar = () => {
    if (inicio.current === null) return;
    const passos = Math.round(vivo.galeria.arrasto / ((Math.PI * 2) / PECAS.length));
    // um arraste curto, porém claro, já passa para a próxima
    const extra = passos === 0 && Math.abs(vivo.galeria.arrasto) > 0.25 ? Math.sign(vivo.galeria.arrasto) : passos;
    vivo.galeria.arrasto = 0;
    vivo.galeria.segurando = false;
    inicio.current = null;
    if (extra) ir(ler().peca - extra);
  };

  // toque no centro amplia a foto; nas laterais, passa para a vizinha
  const tocar = (e: MouseEvent<HTMLDivElement>) => {
    if (arrastou.current) return;
    const r = e.currentTarget.getBoundingClientRect();
    const lado = (e.clientX - r.left) / r.width - 0.5;
    if (Math.abs(lado) < 0.18) mudar({ ampliada: true });
    else ir(ativa + Math.sign(lado));
  };
  const abrir = (n: number) => mudar({ peca: n, ampliada: true });
  const encomendar = (nome: string) => pedirPeca('Peça da galeria', `Tenho interesse na peça "${nome}".`);

  return (
    <section id="galeria" data-cena className="capitulo flex flex-col pb-6!">
      <div className="relative z-10">
        <Etiqueta>Galeria</Etiqueta>
        <Titulo texto="Uma vitrine que" destaque="gira com você" />
      </div>

      {sem3d ? (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PECAS.map((p, n) => (
            <li key={p.id} className="vidro-fosco flex flex-col items-start gap-3 p-4">
              <button type="button" className="foto" aria-label={`Ampliar ${p.nome}`} onClick={() => abrir(n)}>
                <img src={fotoDe(p)} alt={p.nome} loading="lazy" />
              </button>
              <h3>{p.nome}</h3>
              <p className="text-sm opacity-80">{p.descricao}</p>
              <Botao className="mt-auto" onClick={() => encomendar(p.nome)}>Quero uma assim</Botao>
            </li>
          ))}
        </ul>
      ) : (
        <>
          <div
            data-palco="galeria"
            data-cursor="arraste"
            className="palco zona min-h-[27svh] flex-1"
            tabIndex={0}
            role="group"
            aria-roledescription="carrossel"
            aria-label="Vitrine de peças. Arraste ou use as setas; Enter amplia a foto."
            onPointerDown={pegar}
            onPointerMove={arrastar}
            onPointerUp={largar}
            onPointerCancel={largar}
            onClick={tocar}
            onKeyDown={(e) => {
              if (e.key === 'ArrowLeft') ir(ativa - 1);
              if (e.key === 'ArrowRight') ir(ativa + 1);
              if (e.key === 'Enter') mudar({ ampliada: true });
            }}
          />
          <div className="relative flex flex-col items-center gap-3">
            <div className="vidro-fosco flex w-full max-w-3xl flex-col items-center gap-3 p-5 text-center lg:flex-row lg:text-left" aria-live="polite">
              <div className="flex-1">
                <h3>{peca.nome}</h3>
                <p className="text-sm opacity-80">{peca.descricao}</p>
              </div>
              <div className="flex flex-wrap justify-center gap-2">
                <Botao icone="ampliar" onClick={() => mudar({ ampliada: true })}>Ampliar</Botao>
                <Botao cheio onClick={() => encomendar(peca.nome)}>Quero uma assim</Botao>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <button type="button" className="redondo magnetico hidden! sm:grid!" aria-label="Peça anterior" onClick={() => ir(ativa - 1)}><Icone nome="voltar" className="size-5" /></button>
              <div className="flex gap-1">
                {PECAS.map((p, n) => (
                  <button key={p.id} type="button" className="miniatura" aria-label={p.nome} aria-current={n === ativa} onClick={() => ir(n)}>
                    <img src={miniDe(p)} alt="" loading="lazy" />
                  </button>
                ))}
              </div>
              <button type="button" className="redondo magnetico hidden! sm:grid!" aria-label="Próxima peça" onClick={() => ir(ativa + 1)}><Icone nome="seta" className="size-5" /></button>
            </div>
          </div>
        </>
      )}
      <Ampliada />
    </section>
  );
}
