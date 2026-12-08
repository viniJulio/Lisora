/*
 * CONTEÚDO DO ESTÚDIO: edite aqui sem mexer no resto do site.
 */

/** Preencha pelo menos um para o pedido ser enviado. WhatsApp: só números, com país e DDD. */
export const CONTATO = { whatsapp: '', email: '' };

export type Depoimento = { nome: string; texto: string; contexto?: string };

/** Só depoimentos reais e autorizados. Com a lista vazia, a seção não aparece. */
export const DEPOIMENTOS: Depoimento[] = [];

export type Peca = {
  id: string;
  nome: string;
  descricao: string;
  /** Nome do arquivo em public/pecas/ (com uma cópia pequena em public/pecas/mini/). */
  foto: string;
  /** Opcional: arquivo .glb dentro de public/ (ex.: 'modelos/vaso.glb'). Aparece no lugar da foto na vitrine. */
  modelo?: string;
};

export const PECAS: Peca[] = [
  { id: 'noel', nome: 'Noel facetado', descricao: 'Papai Noel em faces geométricas, com presente na mão.', foto: 'noel-geometrico.jpg' },
  { id: 'rena', nome: 'Rena de tricô', descricao: 'Rena com textura que imita pontos de tricô.', foto: 'rena-trico.jpg' },
  { id: 'esqueleto', nome: 'Esqueleto Noel', descricao: 'Figura esguia em traje natalino.', foto: 'esqueleto-noel.jpg' },
  { id: 'refugio', nome: 'Refúgio de Natal', descricao: 'Cena de mesa com pinheiro curvado, poltrona vermelha e placas.', foto: 'cantinho-verde.jpg' },
  { id: 'mao', nome: 'Mão travessa', descricao: 'Enfeite de parede: uma mão verde segurando a bola de Natal.', foto: 'mao-verde.jpg' },
  { id: 'cantora', nome: 'Cantora de inverno', descricao: 'Miniatura pintada, com adorno azul florido e microfone.', foto: 'boneca-inverno.jpg' },
  { id: 'enfeites', nome: 'Carta e bolo', descricao: 'Dois enfeites para pendurar: carta com lacre e bolo de aniversário.', foto: 'enfeites-carta.jpg' },
];

export const fotoDe = (p: Peca) => `./pecas/${p.foto}`;
export const miniDe = (p: Peca) => `./pecas/mini/${p.foto}`;
