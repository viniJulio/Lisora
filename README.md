# Studio Lisora

Site imersivo do estúdio: peças 3D prontas e sob encomenda.
Feito com React, TypeScript, Vite, Tailwind, Three.js (React Three Fiber + Drei) e GSAP.

## Abrir no computador

Precisa do Node.js instalado. No Terminal, dentro desta pasta:

```bash
npm install
```

```bash
npm run dev
```

O Terminal mostra um endereço (algo como `http://127.0.0.1:5173`). Abra no navegador.

> Dar dois cliques no `index.html` **não funciona**: o site precisa ser servido.

## Publicar (Render + GitHub)

No Render, crie um **Static Site** ligado ao repositório, com:

- Build Command: `npm ci && npm run build`
- Publish Directory: `dist`

Depois disso, cada `git push` publica a versão nova sozinho.

## O que preencher antes de publicar

Quase tudo fica em [src/config.ts](src/config.ts).

| O quê | Onde | Enquanto não preencher |
| --- | --- | --- |
| WhatsApp ou e-mail | `CONTATO` | O formulário monta a mensagem e oferece "Copiar", mas **não envia** |
| Depoimentos reais e autorizados | `DEPOIMENTOS` | A seção não aparece |
| Peças da vitrine | `PECAS` | Já estão as 7 peças das fotos enviadas |

Exemplos:

```ts
export const CONTATO = { whatsapp: '5511999999999', email: '' };

export const DEPOIMENTOS: Depoimento[] = [
  { nome: 'Nome da pessoa', texto: 'O que ela disse.', contexto: 'peça sob encomenda' },
];
```

### Colocar uma peça nova na vitrine

1. Salve a foto (de preferência em pé, proporção 3:4) em `public/pecas/`, em `.jpg`.
2. Salve uma cópia pequena (uns 150 px de altura), com o mesmo nome, em `public/pecas/mini/`.
3. Em `src/config.ts`, acrescente uma linha em `PECAS` com `id`, `nome`, `descricao` e `foto`.

Se um dia houver o arquivo 3D da peça: copie o `.glb` para `public/modelos/` e acrescente
`modelo: 'modelos/nome-do-arquivo.glb'`. Ele aparece na vitrine no lugar da foto, é ajustado sozinho
e só é baixado perto da galeria. Se não for encontrado, a foto continua lá.
Procure deixar cada arquivo abaixo de uns 3 MB (compressão Meshopt ou Draco; o Draco baixa um decodificador de um servidor do Google).

**Atenção:** um `.glb` publicado no site pode ser baixado por quem souber procurar. Não publique arquivos que não possam sair do estúdio.

### Outros ajustes

- Textos de cada seção: `src/sections/`
- Cores e fontes: início de `src/index.css`
- Logo: `public/logo.png` (a atual tem só 150×150 px; vale trocar por uma versão maior ou vetorial)
- Quando houver domínio: em `index.html`, troque o endereço da imagem de compartilhamento (`og:image`) pelo endereço completo

## Como o 3D se adapta

- Três níveis (alta, média, leve), escolhidos pelo aparelho; no modo automático, cai de nível se a animação engasgar.
- A pessoa pode escolher no rodapé: Automática, Alta, Leve ou Sem 3D.
- Sem WebGL, ou com falha no 3D, entra a versão estática.
- Com "reduzir movimento" ligado no sistema, as animações param.

## Pastas

```
src/
  config.ts      conteúdo editável
  sections/      as seções da página
  components/    botões, topo, carregamento, ícones
  three/         cena 3D
  lib/           rolagem, interações, qualidade
public/          arquivos copiados como estão (logo, modelos)
versao-1, versao-2, versao-3   versões anteriores, só neste computador (fora do repositório)
```
