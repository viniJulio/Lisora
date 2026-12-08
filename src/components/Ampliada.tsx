import { useEffect, useRef } from 'react';
import { fotoDe, PECAS } from '../config';
import { mudar, useEstado } from '../lib/estado';
import { pedirPeca } from '../lib/pedido';
import { Botao } from './Basicos';
import { Icone } from './Icones';

const ir = (n: number) => mudar({ peca: (n + PECAS.length) % PECAS.length });
const fechar = () => mudar({ ampliada: false });

/** Foto inteira da peça, sobre a página. Esc, o botão ou um clique fora fecham. */
export default function Ampliada() {
  const aberta = useEstado((e) => e.ampliada);
  const n = useEstado((e) => e.peca);
  const caixa = useRef<HTMLDialogElement>(null);
  const peca = PECAS[n];

  useEffect(() => {
    const d = caixa.current;
    if (!d) return;
    if (aberta && !d.open) d.showModal();
    if (!aberta && d.open) d.close();
  }, [aberta]);

  return (
    <dialog
      ref={caixa}
      className="ampliada"
      aria-label={`Foto da peça ${peca.nome}`}
      onClose={fechar}
      onClick={(e) => e.target === e.currentTarget && fechar()}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') ir(n - 1);
        if (e.key === 'ArrowRight') ir(n + 1);
      }}
    >
      {aberta && (
        <figure className="vidro-fosco">
          <button type="button" className="redondo fechar" aria-label="Fechar" onClick={fechar} autoFocus>
            <Icone nome="fechar" className="size-5" />
          </button>
          <img src={fotoDe(peca)} alt={`${peca.nome}: ${peca.descricao}`} />
          <figcaption>
            <div aria-live="polite">
              <h3>{peca.nome} <span className="selo">{n + 1} de {PECAS.length}</span></h3>
              <p className="text-sm opacity-80">{peca.descricao}</p>
            </div>
            <div className="flex items-center justify-center gap-3">
              <button type="button" className="redondo" aria-label="Peça anterior" onClick={() => ir(n - 1)}><Icone nome="voltar" className="size-5" /></button>
              <Botao cheio onClick={() => pedirPeca('Peça da galeria', `Tenho interesse na peça "${peca.nome}".`)}>Quero uma assim</Botao>
              <button type="button" className="redondo" aria-label="Próxima peça" onClick={() => ir(n + 1)}><Icone nome="seta" className="size-5" /></button>
            </div>
          </figcaption>
        </figure>
      )}
    </dialog>
  );
}
