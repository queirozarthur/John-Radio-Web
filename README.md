# John Radio Web

Site institucional da **John Radio Web** — rádio digital brasileira, no ar 24h.
Single-page estático, publicado no GitHub Pages.

🔗 https://queirozarthur.github.io/John-Radio-Web/

## Stack

HTML + CSS + JavaScript puro, sem build e sem dependências de runtime.
Única dependência externa: a fonte **Archivo** (Google Fonts). Os ícones são SVG
inline (sprite `<symbol>` no topo do `index.html`) — não há mais Font Awesome.

## Estrutura

```
index.html            página inteira (header, hero, sobre, podcasts, contato, footer, player, modal)
css/style.css         folha de estilo única
js/script.js          player de áudio + modal + navegação
js/config.example.js  modelo de configuração (copiar para js/config.js)
imagens/              logos (ver abaixo)
```

## Logos

Os arquivos originais da agência estão em `imagens/`, em três cores
(`BRANCA` / `LARANJA` / `PRETO`) e três variantes:

| Sufixo | Variante | Formato seguro |
| --- | --- | --- |
| `_01` | símbolo JRW sozinho | SVG (vetor puro) |
| `_02` | lockup empilhado (símbolo + John/Radio/Web) | SVG (vetor puro) |
| `_03` | lockup horizontal (símbolo + JohnRadioWeb) | **só PNG** |

⚠️ **Não use `JRW_LOGO_JRW_*_03.svg` na web.** Esse arquivo traz a assinatura
como texto vivo em Helvetica Neue, não como contorno. Em máquinas sem essa fonte
— Windows, Android, a maioria dos Linux — o navegador substitui a tipografia e o
logo sai errado. As variantes `_01` e `_02` são vetor puro e podem ser usadas
como SVG.

Derivados usados no site (gerados a partir dos originais, já recortados na
margem certa):

- `jrw-horizontal-branco.png` — lockup horizontal branco. **Header e footer.**
- `jrw-simbolo-laranja.svg` — símbolo laranja. **Card do hero e barra do player.**
- `jrw-simbolo-laranja.png` — mesmo símbolo em raster. **Favicon.**

Os originais vêm num canvas 1000×1000 com muita margem vazia (no lockup
horizontal o desenho ocupa só 14% da altura). Usá-los direto faria o logo
aparecer minúsculo — por isso os derivados acima têm o recorte ajustado.

`imagens/logo.png` é o logo antigo, não é mais referenciado e pode ser apagado.

## Transmissão

```
https://stm10.conectastreaming.com:7150/stream
```

Conecta Streaming · Shoutcast2 · 128 kbps · `audio/aacp`. Definida em
`STREAM_URL_PADRAO`, no topo de `js/script.js`.

Atenção a dois pontos ao trocar de servidor:

- **Precisa ser HTTPS.** O site é servido por HTTPS e navegadores bloqueiam áudio
  em HTTP (mixed content) — o player simplesmente não toca.
- `https://player.conectastreaming.com/player-web/7150` é a **página** do player,
  não o áudio. O endpoint que o `<audio>` consome é `streamurl + streampath`,
  visíveis na configuração daquela página.

Para sobrescrever localmente sem tocar no `script.js`, copie
`js/config.example.js` para `js/config.js` e ajuste `streamUrl`. Esse arquivo
está no `.gitignore` e **não é publicado** no GitHub Pages, então ele serve para
testes — não para produção.

## Seções

Header (fixo) → Hero com card do player → Sobre → Podcasts → Contato → Footer,
mais a **barra de player fixa** no rodapé, visível em toda a página. O modal de
Política de Privacidade e Termos de Uso abre pelos links do rodapé e também por
link direto: `/#politica` e `/#termos`.

**Podcasts está em estado "em breve".** A seção existe e é navegável, com um
painel tracejado no lugar do grid. Quando o canal do YouTube estiver no ar,
substituir o bloco `.embreve` por um grid de cards de vídeo.

## Design

Público-alvo mais velho — **clareza, alto contraste e alvos de toque grandes são
requisitos, não preferências**. Corpo nunca abaixo de 18px; botões primários com
`min-height: 64px`; nada de função essencial dependendo de hover.

**Cores** (brandbook)

| Token | Valor | Uso |
| --- | --- | --- |
| Preto | `#000000` | fundo predominante |
| Branco | `#FFFFFF` | texto de leitura |
| Fire Orange | `#FF491C` | CTA e destaque |
| Mid Gray | `#808080` | **apenas decorativo** — nunca em texto de leitura |

Superfícies: `#111111` / `#161616` / `#0a0a0a`. Hover laranja: `#ff6033`.

**Tipografia**: Archivo, pesos 400–900. H1 `clamp(44px, 6.2vw, 76px)`/900;
H2 `clamp(32px, 4.6vw, 48px)`/900; corpo 19–22px/500.

**Responsivo**: três quebras.

- **900px** — o hero empilha. Duas colunas deixam de caber antes do resto do
  layout: o card quadrado do player era espremido.
- **720px** — quebra principal. O header deixa de ser fixo e a barra do player
  passa a duas linhas (ver abaixo).
- **460px** — ajustes finos: o símbolo sai da barra do player para o nome do
  programa caber inteiro.

### Por que o header não é fixo no celular

Com a nav quebrando em duas linhas, o header grudado no topo ocupa ~170px. Somado
à barra do player, seriam ~262px de moldura fixa numa tela de ~650px — quase
metade. No celular o header rola junto com a página; o player, que é o controle
essencial, continua fixo. Isso devolve ~117px de área útil.

Como não há header fixo nessa faixa, o `scroll-margin-top` das seções cai de
96px para 16px — senão as âncoras parariam com um vão vazio no topo.

### Por que a barra do player tem duas linhas no celular

Em uma linha só, os itens de largura fixa (play 64px + dois botões de 52px + a
barra) consomem ~270px. A 360px de tela sobram ~64px para o status e o nome do
programa, que precisam de ~120px só para "NO AR AGORA" — o conteúdo simplesmente
não aparecia.

Empilhado, a linha 1 leva play + identificação e a linha 2 leva o volume em toda
a largura. Tudo fica visível, o valor em % volta a aparecer e os alvos de toque
continuam grandes. A barra passa a ter 145px de altura, reservados em
`--playerbar-espaco: 156px`.

## Comportamento do player

- **Sem autoplay** — só toca depois do clique.
- Play do card e da barra fixa compartilham o mesmo `<audio>` e o mesmo estado.
- O estado visual segue os eventos do elemento de áudio (`playing`, `pause`,
  `error`), não o clique — um erro de rede não deixa a interface mentindo.
- Volume em passos de 10, de 0 a 100 (padrão 50). A barra também aceita clique
  direto e as setas do teclado.
