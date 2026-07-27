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
index.html            página inteira (header, hero, sobre, contato, footer, player, modal)
css/style.css         folha de estilo única
js/script.js          player de áudio + modal + navegação
js/config.example.js  modelo de configuração (copiar para js/config.js)
imagens/logo.png      monograma JRW
```

## Configurar a transmissão

O player não toca sem uma URL de stream. Há dois caminhos:

1. **Para o site publicado** (recomendado): preencha `STREAM_URL_PADRAO` no topo de
   `js/script.js`. `js/config.js` está no `.gitignore` e por isso **não é publicado**
   no GitHub Pages.
2. **Para testes locais**: copie `js/config.example.js` para `js/config.js` e
   preencha `streamUrl`. Esse arquivo, quando existe, tem prioridade.

A URL de um stream público fica visível no navegador de qualquer forma — não há
ganho de segurança em mantê-la fora do repositório.

## Seções

Header (fixo) → Hero com card do player → Sobre → Contato → Footer, mais a
**barra de player fixa** no rodapé, visível em toda a página. O modal de
Política de Privacidade e Termos de Uso abre pelos links do rodapé e também por
link direto: `/#politica` e `/#termos`.

**Podcasts / YouTube ainda não implementado.** O design prevê uma seção de
episódios entre Sobre e Contato, alimentada pelo canal do YouTube da rádio.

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

**Responsivo**: o hero empilha em 900px (duas colunas deixam de caber antes do
resto); todo o restante troca na quebra principal de 720px.

## Comportamento do player

- **Sem autoplay** — só toca depois do clique.
- Play do card e da barra fixa compartilham o mesmo `<audio>` e o mesmo estado.
- O estado visual segue os eventos do elemento de áudio (`playing`, `pause`,
  `error`), não o clique — um erro de rede não deixa a interface mentindo.
- Volume em passos de 10, de 0 a 100 (padrão 50). A barra também aceita clique
  direto e as setas do teclado.
