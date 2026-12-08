import { mudar, useEstado, type Preferencia } from '../lib/estado';
import { aplicarPreferencia } from '../lib/preferencia';

const OPCOES: [Preferencia, string][] = [['auto', 'Automática'], ['alta', 'Alta'], ['leve', 'Leve'], ['sem', 'Sem 3D']];

export default function Rodape({ links, podeTer3d }: { links: { id: string; nome: string }[]; podeTer3d: boolean }) {
  const preferencia = useEstado((e) => e.preferencia);
  const sem3d = useEstado((e) => e.sem3d);

  const escolher = (p: Preferencia) => {
    mudar({ preferencia: p });
    aplicarPreferencia(p);
  };

  return (
    <footer id="rodape" data-cena className="capitulo flex flex-col justify-end gap-10 pb-8">
      <div data-palco="rodape" className="palco grid min-h-[38svh] flex-1 place-items-center" aria-hidden="true">
        {sem3d && <span className="nome-estatico">Lisora</span>}
      </div>
      <p className="revela mx-auto max-w-lg text-center font-display text-3xl leading-tight">{!sem3d && 'Passe o cursor, ou o dedo, pelos grãos. '}O tempo também se deixa tocar.</p>
      <div className="grid gap-8 border-t border-creme/15 pt-8 md:grid-cols-3">
        <div className="flex items-center gap-4">
          <img src="./logo.png" alt="" width={64} height={64} className="rounded-full" />
          <p className="text-sm opacity-75">Studio Lisora<br />Peças 3D prontas e sob encomenda</p>
        </div>
        <nav aria-label="Rodapé" className="flex flex-wrap content-start gap-x-6 text-sm md:justify-center">
          {links.map((l) => <a key={l.id} href={`#${l.id}`} className="sublinha py-2">{l.nome}</a>)}
        </nav>
        {podeTer3d && (
          <div role="group" aria-label="Qualidade 3D" className="flex flex-wrap items-center gap-1.5 text-xs md:justify-end">
            <span className="mr-1 opacity-70">Qualidade 3D</span>
            {OPCOES.map(([v, nome]) => (
              <button key={v} type="button" className="ficha pequena" aria-pressed={preferencia === v} onClick={() => escolher(v)}>{nome}</button>
            ))}
          </div>
        )}
      </div>
      <div className="flex justify-between gap-4 text-xs opacity-70">
        <span>© {new Date().getFullYear()} Studio Lisora</span>
        <a href="#abertura" className="sublinha -my-2 py-2">Voltar ao início ↑</a>
      </div>
    </footer>
  );
}
