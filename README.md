# John Radio Web

Site institucional da **John Radio Web** — rádio digital brasileira, no ar 24h.
Single-page estático, publicado no GitHub Pages.

🔗 https://queirozarthur.github.io/John-Radio-Web/

## Stack

HTML + CSS + JavaScript puro, sem build e sem dependências de runtime.
Única dependência externa: a fonte **Archivo** (Google Fonts). Os ícones são SVG
inline (sprite `<symbol>` no topo do `index.html`) — não há Font Awesome.

## Estrutura

```
index.html            página inteira
css/style.css         folha de estilo única
js/script.js          player, parallax, revelação no scroll, podcasts, modal
js/config.example.js  modelo de configuração (copiar para js/config.js)
imagens/              logos e fundos da apresentação (ver abaixo)
```

## Cores

Base **branca**, laranja como acento, e nenhum fundo chapado de preto. As
superfícies escuras (card do player, barra do player) usam carvão `#141414`.

| Seção | Fundo |
| --- | --- |
| Header | branco, logo preta |
| Hero | `fundo-hero.jpg` (prata) + véu branco |
| Banner | `fundo-banner.jpg` (vermelho) + véu 40% |
| Sobre | branco |
| Podcasts | `#F6F6F6` |
| Contato | branco |
| Footer | `fundo-footer.jpg` (preto sedoso) + véu 72% |

### Dois laranjas

`#FF491C` só dá **3,38:1** sobre branco — aprova em texto grande (3:1), reprova
em texto pequeno (4,5:1). Por isso existem dois tokens:

- `--laranja` `#FF491C` — preenchimentos, botões, ícones, títulos grandes
- `--laranja-texto` `#C7340F` — eyebrow, links e qualquer texto pequeno sobre
  fundo claro (**5,35:1** no branco, **4,95:1** no cinza claro)

O badge do hero usa texto **preto** sobre o laranja: branco a 16px daria 3,38:1
e reprovaria; preto vai a 6,22:1.

## Logos

Arquivos originais da agência em `imagens/`, em três cores (`BRANCA` /
`LARANJA` / `PRETO`) e três variantes: `_01` símbolo, `_02` lockup empilhado,
`_03` lockup horizontal.

⚠️ **Não use `JRW_LOGO_JRW_*_03.svg` na web.** Esse arquivo traz a assinatura
como texto vivo em Helvetica Neue, não como contorno — em máquinas sem essa
fonte o navegador substitui a tipografia e o logo sai errado. As variantes
`_01` e `_02` são vetor puro e podem ser usadas como SVG.

Derivados usados no site (recortados na margem certa):

- `jrw-horizontal-preto.png` — **header** (faixa branca)
- `jrw-horizontal-branco.png` — **footer** (fundo preto)
- `jrw-simbolo-laranja.svg` — **card do hero e barra do player**
- `jrw-simbolo-laranja.png` — **favicon**

Os originais vêm num canvas 1000×1000 com muita margem vazia (no lockup
horizontal o desenho ocupa só 14% da altura); por isso os derivados.

## Banner de marca (parallax)

A foto do estúdio gerada por IA foi retirada. No lugar entrou o fundo vermelho
da apresentação da marca (página 7 do PDF), extraído já **sem a logo** — no PDF
ela é vetor por cima, então as imagens embutidas são fundos limpos.

Três fundos vieram de lá:

| Arquivo | Origem | Onde |
| --- | --- | --- |
| `fundo-hero.jpg` | pág. 6, prata | hero |
| `fundo-banner.jpg` + `-mobile` | pág. 7, vermelho | banner em parallax |
| `fundo-footer.jpg` | pág. 5, preto sedoso | rodapé |

O deslocamento usa `transform: translate3d`, não `background-attachment: fixed`
— este último trava no iOS. A mídia tem 10% de folga acima e abaixo da seção
(`inset: -10% 0`) e esse excedente é o curso do movimento. O `requestAnimationFrame`
só roda enquanto um `IntersectionObserver` reporta a seção visível, e nada
disso liga se `prefers-reduced-motion` estiver ativo.

### A altura da seção vem da largura, não do texto

Com `object-fit: cover`, se a altura for definida pelo conteúdo a imagem é
recortada de forma imprevisível. A altura correta sai da proporção da imagem
mais a folga do parallax: para 16:9, `largura ÷ (1.78 × 1.20) = 46.9vw`.

### Legibilidade sobre as imagens

- **Banner vermelho** — medi o pixel mais claro: luminância 0,246. Com o véu de
  40% o texto branco fica em **5,3:1** e o vermelho continua vivo.
- **Hero prata** — a imagem tem uma região escura (luminância 0,05) onde texto
  preto daria 2,03:1. Um véu branco de 92–94% cobre a metade esquerda, onde o
  texto fica, levando o pior caso a **19,5:1**; à direita ele abre e a textura
  aparece.
- **Rodapé** — a imagem tem reflexos prateados; 72% de preto garante 5,5:1.

## Animações

- **Revelação no scroll** via `IntersectionObserver`, com escalonamento nos
  itens de uma mesma grade.
- A classe `js` entra no `<html>` por um script inline no `<head>`, antes da
  primeira pintura. Sem isso o conteúdo apareceria e só depois seria escondido
  para animar. **Se o JS falhar, a classe nunca entra e tudo nasce visível.**
- Tudo respeita `prefers-reduced-motion`.

## Transmissão

```
https://stm10.conectastreaming.com:7150/stream
```

Conecta Streaming · Shoutcast2 · 128 kbps · `audio/aacp`. Definida em
`STREAM_URL_PADRAO`, no topo de `js/script.js`.

- **Precisa ser HTTPS.** Navegadores bloqueiam áudio HTTP em página HTTPS.
- `player.conectastreaming.com/player-web/7150` é a **página** do player, não o
  áudio. O endpoint é `streamurl + streampath`, visíveis na configuração dela.

## Podcasts

Estado **"em breve"**, sem dados de exemplo. A seção é um painel de borda
tracejada (tracejado sinaliza espaço reservado, não conteúdo que falhou) com
ícone do YouTube e um CTA para o WhatsApp.

Quando o canal existir, trocar o bloco `.embreve` por um grid de cards de
vídeo — a seção já está na estrutura e no menu.

## Acessibilidade

Público mais velho — **clareza, alto contraste e alvos de toque grandes são
requisitos, não preferências**. Corpo nunca abaixo de 18px; botões primários
com `min-height: 64px` (72px no CTA do hero); nada de função essencial
dependendo de hover.

**Responsivo**: o hero empilha em 900px; todo o restante troca em 720px.

- **Header não é fixo no celular.** Com a nav em duas linhas ele ocuparia
  ~170px; somado ao player seriam ~262px de moldura fixa numa tela de ~650px.
  O `scroll-margin-top` das seções cai de 96px para 16px nessa faixa.
- **Barra do player em duas linhas no celular.** Em uma linha só, os itens de
  largura fixa consomem ~270px e sobram ~64px para o status e o nome do
  programa, que precisam de ~120px.
- **Contato sem `:hover`.** No toque ele não existe e, quando o navegador o
  simula, fica grudado. A pista de que é clicável é permanente (borda de 2px +
  barra de ação com seta) e o retorno vem do `:active`.
