import { useEffect, useRef, useState } from 'react';
import { mudar, useEstado } from '../lib/estado';
import { movimentoReduzido } from '../lib/aparelho';

/** Tela de abertura. O número acompanha etapas reais: fontes, página e cena 3D. */
export default function Carregamento() {
  const cenaPronta = useEstado((e) => e.cenaPronta);
  const sem3d = useEstado((e) => e.sem3d);
  const aberto = useEstado((e) => e.aberto);
  const [fontes, setFontes] = useState(false);
  const [numero, setNumero] = useState(0);
  const inicio = useRef(performance.now());
  const meta = cenaPronta || sem3d ? 100 : fontes ? 70 : 30;

  useEffect(() => {
    void document.fonts.ready.then(() => setFontes(true));
    // nunca prende a pessoa na tela de carregamento
    const limite = setTimeout(() => mudar({ aberto: true }), 8000);
    return () => clearTimeout(limite);
  }, []);

  useEffect(() => {
    if (aberto) return;
    const relogio = setInterval(() => {
      setNumero((n) => Math.min(meta, n + Math.max(1, Math.round((meta - n) * 0.12))));
    }, 40);
    return () => clearInterval(relogio);
  }, [meta, aberto]);

  useEffect(() => {
    if (numero < 100) return;
    const falta = movimentoReduzido() ? 0 : Math.max(0, 1200 - (performance.now() - inicio.current));
    const t = setTimeout(() => mudar({ aberto: true }), falta);
    return () => clearTimeout(t);
  }, [numero]);

  return (
    <div className={`carregando ${aberto ? 'fim' : ''}`} role="status" aria-hidden={aberto}>
      <svg className="ampulheta" viewBox="0 0 60 90" aria-hidden="true">
        <path className="contorno" d="M12 6h36c0 22-14 28-15 39 1 11 15 17 15 39H12c0-22 14-28 15-39C26 34 12 28 12 6Z" />
        <path className="areia-cima" d="M18 22h24c-3 9-10 13-12 20-2-7-9-11-12-20Z" />
        <path className="areia-baixo" d="M15 81c1-12 8-17 15-19 7 2 14 7 15 19Z" />
        <path className="fio" d="M30 43v30" />
      </svg>
      <strong>{numero}</strong>
      <span>semeando grãos</span>
    </div>
  );
}
