import { useEffect, useState } from 'react';

export default function Topo({ links, ativo }: { links: { id: string; nome: string }[]; ativo: string }) {
  const [aberto, setAberto] = useState(false);

  useEffect(() => {
    const tecla = (e: KeyboardEvent) => e.key === 'Escape' && setAberto(false);
    addEventListener('keydown', tecla);
    return () => removeEventListener('keydown', tecla);
  }, []);

  return (
    <header className="topo">
      <a className="marca magnetico" href="#abertura" aria-label="Studio Lisora, início">
        <img src="./logo.png" alt="" width={46} height={46} />
        <span>
          Lisora<small>Studio</small>
        </span>
      </a>
      <nav id="nav" aria-label="Principal" className={aberto ? 'aberto' : ''}>
        {links.map((l) => (
          <a key={l.id} href={`#${l.id}`} className={ativo === l.id ? 'ativo' : ''} aria-current={ativo === l.id ? 'location' : undefined} onClick={() => setAberto(false)}>
            {l.nome}
          </a>
        ))}
      </nav>
      <button type="button" className="menu" aria-expanded={aberto} aria-controls="nav" aria-label="Menu" onClick={() => setAberto(!aberto)}>
        <i />
        <i />
      </button>
    </header>
  );
}
