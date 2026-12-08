import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Botao, Etiqueta, Simbolo, Titulo } from '../components/Basicos';
import { CONTATO } from '../config';
import { useEstado } from '../lib/estado';

const TIPOS = ['Sob encomenda', 'Peça da galeria', 'Outra ideia'];
const PASSOS = ['Caminho', 'A peça', 'Você'];

export default function Pedido() {
  const pedido = useEstado((e) => e.pedido);
  const [passo, setPasso] = useState(0);
  const [dados, setDados] = useState({ tipo: TIPOS[0], ideia: '', tamanho: '', nome: '', contato: '' });
  const [aviso, setAviso] = useState('');
  const [mensagem, setMensagem] = useState('');
  const form = useRef<HTMLFormElement>(null);
  const mudou = useRef(false);

  // pedido iniciado por outra seção chega preenchido
  useEffect(() => {
    if (!pedido.vez) return;
    setDados((d) => ({ ...d, tipo: pedido.tipo, ideia: pedido.ideia }));
    mudou.current = true;
    setPasso(1);
    setMensagem('');
    setAviso('');
  }, [pedido]);

  useEffect(() => {
    if (!mudou.current) return;
    form.current?.querySelector<HTMLElement>('[data-foco]')?.focus({ preventScroll: true });
  }, [passo, pedido.vez]);

  const ir = (n: number) => {
    mudou.current = true;
    setPasso(n);
    setAviso('');
    setMensagem('');
  };
  const campo = (nome: keyof typeof dados) => ({
    name: nome,
    value: dados[nome],
    onChange: (e: { target: { value: string } }) => setDados({ ...dados, [nome]: e.target.value }),
  });

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    if (passo < 2) return ir(passo + 1);
    const texto = `Pedido Studio Lisora\nCaminho: ${dados.tipo}\nPeça: ${dados.ideia}\nTamanho: ${dados.tamanho || 'a combinar'}\nNome: ${dados.nome}\nContato: ${dados.contato}`;
    setMensagem(texto);
    if (CONTATO.whatsapp) {
      window.open(`https://wa.me/${CONTATO.whatsapp}?text=${encodeURIComponent(texto)}`, '_blank', 'noopener');
      setAviso('Abrimos o WhatsApp. É só enviar a mensagem.');
    } else if (CONTATO.email) {
      location.href = `mailto:${CONTATO.email}?subject=${encodeURIComponent('Pedido de peça')}&body=${encodeURIComponent(texto)}`;
      setAviso('Abrimos seu e-mail. É só confirmar o envio.');
    } else {
      setAviso('O envio direto ainda não está ativo. Copie sua mensagem para não perdê-la.');
    }
  };

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(mensagem);
      setAviso('Mensagem copiada.');
    } catch {
      setAviso('Não consegui copiar. Selecione o texto abaixo e copie.');
    }
  };

  return (
    <section id="pedido" data-cena className="capitulo grid content-center items-center gap-8 lg:grid-cols-[1.1fr_1fr]">
      <div className="max-w-xl">
        <Etiqueta>Sua peça</Etiqueta>
        <Titulo texto="Sua peça começa" destaque="aqui" />
        <form ref={form} onSubmit={enviar} className="vidro-fosco revela p-6 lg:p-8">
          <ol className="passos" aria-label="Etapas do pedido">
            {PASSOS.map((p, i) => (
              <li key={p}>
                <button type="button" disabled={i > passo} aria-current={i === passo ? 'step' : undefined} onClick={() => ir(i)}>
                  <i style={{ transform: `scaleX(${i <= passo ? 1 : 0})` }} />
                  {p}
                </button>
              </li>
            ))}
          </ol>

          <div key={passo} className="passo">
            {passo === 0 && (
              <fieldset className="grid gap-2">
                <legend className="mb-3">Qual caminho combina com você?</legend>
                {TIPOS.map((t) => (
                  <label key={t} className="opcao">
                    <input type="radio" name="tipo" value={t} checked={dados.tipo === t} onChange={() => setDados({ ...dados, tipo: t })} data-foco={dados.tipo === t || undefined} />
                    <span>{t}</span>
                  </label>
                ))}
              </fieldset>
            )}
            {passo === 1 && (
              <>
                <label className="campo">O que você quer criar?<textarea rows={4} required data-foco {...campo('ideia')} /></label>
                <label className="campo">Tamanho aproximado (opcional)<input {...campo('tamanho')} /></label>
              </>
            )}
            {passo === 2 && (
              <>
                <label className="campo">Seu nome<input autoComplete="name" required data-foco {...campo('nome')} /></label>
                <label className="campo">WhatsApp ou e-mail<input required {...campo('contato')} /></label>
              </>
            )}
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            {passo > 0 && <Botao icone="voltar" onClick={() => ir(passo - 1)}>Voltar</Botao>}
            <Botao cheio type="submit" icone="seta">{passo < 2 ? 'Continuar' : 'Enviar pedido'}</Botao>
          </div>

          <p className="mt-3 min-h-6 text-sm text-coral" role="status">{aviso}</p>
          {mensagem && (
            <div className="grid justify-items-start gap-3">
              <pre className="mensagem">{mensagem}</pre>
              <Botao onClick={copiar}>Copiar mensagem</Botao>
            </div>
          )}
        </form>
      </div>
      <div data-palco="pedido" className="palco order-first h-[34svh] lg:order-none lg:h-[74svh]">
        <Simbolo nome="tempo" />
      </div>
    </section>
  );
}
