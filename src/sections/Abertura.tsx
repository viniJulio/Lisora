import { Etiqueta, LinkBotao, Titulo } from '../components/Basicos';
import { useEstado } from '../lib/estado';

export default function Abertura() {
  const sem3d = useEstado((e) => e.sem3d);
  return (
    <section id="abertura" data-cena className="capitulo flex flex-col justify-end gap-5 pb-20 lg:grid lg:grid-cols-[1fr_20rem] lg:items-end lg:gap-10">
      <p className="fundo-palavra" aria-hidden="true">tempo</p>
      <div data-palco="abertura" className="palco min-h-[36svh] flex-1 lg:absolute lg:top-[15svh] lg:right-[18%] lg:bottom-[12svh] lg:left-[36%] lg:min-h-0 lg:max-xl:right-[24%] lg:max-xl:bottom-[33svh] lg:max-xl:left-[30%]">
        {sem3d && <img src="./logo.png" alt="Símbolo do Studio Lisora" className="reserva" />}
      </div>
      <div className="relative">
        <Etiqueta>Estúdio de peças 3D</Etiqueta>
        <Titulo nivel={1} texto="O tempo" destaque="ganha forma" />
      </div>
      <div className="vidro-fosco inclina revela relative p-6 lg:p-7">
        <p className="mb-5">Peças prontas e sob encomenda, feitas grão por grão.</p>
        <div className="flex flex-wrap gap-2.5">
          <LinkBotao cheio icone="diagonal" href="#pedido">Encomendar</LinkBotao>
          <LinkBotao href="#galeria">Ver peças</LinkBotao>
        </div>
      </div>
      {!sem3d && <div className="descer" aria-hidden="true"><i />role para virar a ampulheta</div>}
    </section>
  );
}
