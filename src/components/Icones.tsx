const DESENHOS = {
  seta: 'M4 12h16m-6-6 6 6-6 6',
  diagonal: 'M5 19 19 5M8 5h11v11',
  voltar: 'M20 12H4m6-6-6 6 6 6',
  fechar: 'M6 6l12 12M18 6 6 18',
  ampliar: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5',
  cubo: 'M12 3 21 8v8l-9 5-9-5V8l9-5Zm0 0v18M3 8l9 5 9-5',
  sol: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2',
  tempo: 'M6 3h12M6 21h12M7 3c0 5 5 6 5 9s-5 4-5 9M17 3c0 5-5 6-5 9s5 4 5 9',
  conversa: 'M4 5h16v11H10l-5 4v-4H4V5Z',
  gota: 'M12 3s7 7 7 12a7 7 0 0 1-14 0c0-5 7-12 7-12Z',
  caixa: 'M3 8h18v12H3V8Zm0 0 3-4h12l3 4M12 4v8',
  estrela: 'm12 3 2.4 6.6L21 12l-6.6 2.4L12 21l-2.4-6.6L3 12l6.6-2.4L12 3Z',
  lirio: 'M12 21v-7M12 14C7 13 5 9 5 5c4 0 6 3 7 9Zm0 0c5-1 7-5 7-9-4 0-6 3-7 9Zm0 0C9 10 10 6 12 3c2 3 3 7 0 11Z',
} as const;

export type NomeIcone = keyof typeof DESENHOS;

export function Icone({ nome, className = 'size-6' }: { nome: NomeIcone; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`icone ${className}`} aria-hidden="true">
      <path d={DESENHOS[nome]} />
    </svg>
  );
}
