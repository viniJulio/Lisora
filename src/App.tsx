import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState, Component, type ReactNode } from 'react';
import Carregamento from './components/Carregamento';
import Topo from './components/Topo';
import { DEPOIMENTOS } from './config';
import { prepararEntradas } from './lib/entradas';
import { mudar, useEstado } from './lib/estado';
import { ligarInteracoes } from './lib/interacoes';
import { aplicarPreferencia, preferenciaGuardada } from './lib/preferencia';
import { ligarRolagem } from './lib/rolagem';
import Abertura from './sections/Abertura';
import Atelie from './sections/Atelie';
import Depoimentos from './sections/Depoimentos';
import Essencia from './sections/Essencia';
import Galeria from './sections/Galeria';
import Pedido from './sections/Pedido';
import Rodape from './sections/Rodape';

// o 3D é baixado à parte: o texto aparece primeiro
const Mundo = lazy(() => import('./three/Mundo'));

const temDepoimentos = DEPOIMENTOS.length > 0;
const LINKS = [
  { id: 'essencia', nome: 'Essência' },
  { id: 'atelie', nome: 'Ateliê' },
  { id: 'galeria', nome: 'Galeria' },
  { id: 'pedido', nome: 'Pedir peça' },
];
const AMBIENTES = ['abertura', 'essencia', 'atelie', 'galeria', ...(temDepoimentos ? ['depoimentos'] : []), 'pedido', 'rodape'];

/** Qualquer falha no 3D cai para a versão estática, sem derrubar a página. */
class Protecao extends Component<{ children: ReactNode }, { falhou: boolean }> {
  state = { falhou: false };
  static getDerivedStateFromError() {
    return { falhou: true };
  }
  componentDidCatch(erro: Error) {
    console.warn('3D indisponível:', erro.message);
    mudar({ sem3d: true });
  }
  render() {
    return this.state.falhou ? null : this.props.children;
  }
}

export default function App() {
  const aberto = useEstado((e) => e.aberto);
  const sem3d = useEstado((e) => e.sem3d);
  const [ativo, setAtivo] = useState('abertura');
  const [aparelho, setAparelho] = useState<{ webgl: boolean } | null>(null);
  const cursor = useRef<HTMLDivElement>(null);
  const entradas = useRef<ReturnType<typeof prepararEntradas> | null>(null);

  useLayoutEffect(() => {
    setAparelho(aplicarPreferencia(preferenciaGuardada()));
    entradas.current = prepararEntradas();
    const pararRolagem = ligarRolagem(setAtivo);
    const pararInteracoes = ligarInteracoes(cursor.current!);
    return () => {
      entradas.current?.desligar();
      pararRolagem();
      pararInteracoes();
    };
  }, []);

  useEffect(() => {
    if (aberto) entradas.current?.liberar();
  }, [aberto]);

  useEffect(() => {
    document.documentElement.classList.toggle('sem-3d', sem3d);
    // as alturas mudam sem o 3D: recalcula os capítulos
    dispatchEvent(new Event('resize'));
  }, [sem3d]);

  return (
    <>
      <a href="#conteudo" className="pular">Pular para o conteúdo</a>
      <Carregamento />
      <div className="ambientes" aria-hidden="true">
        {AMBIENTES.map((id) => <i key={id} data-de={id} className={`amb-${id}`} />)}
      </div>
      {aparelho && !sem3d && (
        <Protecao>
          <Suspense fallback={null}>
            <Mundo />
          </Suspense>
        </Protecao>
      )}
      <div className="grao-filme" aria-hidden="true" />
      <div ref={cursor} className="cursor" aria-hidden="true"><i className="ponto" /><i className="aro"><span /></i></div>
      <Topo links={LINKS} ativo={ativo} />
      <div className="trilha" aria-hidden="true"><i id="trilha" /></div>

      <main id="conteudo">
        <Abertura />
        <Essencia />
        <div className="faixa" aria-hidden="true">
          {[0, 1].map((n) => (
            <div key={n}>
              {['Modelar', 'Iluminar', 'Materializar', 'Florescer'].map((p) => <span key={p}>{p}<b>✿</b></span>)}
            </div>
          ))}
        </div>
        <Atelie />
        <Galeria />
        {temDepoimentos && <Depoimentos />}
        <Pedido />
      </main>
      <Rodape links={LINKS} podeTer3d={aparelho?.webgl ?? false} />
    </>
  );
}
