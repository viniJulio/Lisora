import { ler, mudar } from './estado';

/** Leva a pessoa ao formulário com o caminho já escolhido. */
export function pedirPeca(tipo: string, ideia: string) {
  mudar({ pedido: { tipo, ideia, vez: ler().pedido.vez + 1 }, ampliada: false });
  document.getElementById('pedido')?.scrollIntoView();
}
