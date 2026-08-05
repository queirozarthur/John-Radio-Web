# -*- coding: utf-8 -*-
"""
Regera imagens/og-image.png — o card de 1200x630 que aparece ao compartilhar
o link no WhatsApp, Instagram ou Facebook.

    python scripts/gerar-og.py

Precisa de Pillow:  pip install Pillow

PNG e nao SVG de proposito: nenhuma rede social le `og:image` em SVG — o card
sai sem imagem nenhuma. O logo vem do lockup oficial branco (_02), recortado
da margem vazia do canvas 1000x1000 em que a agencia entregou os arquivos.
"""
import os
from PIL import Image, ImageDraw, ImageFont

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMAGENS = os.path.join(RAIZ, "imagens")

LARG, ALT = 1200, 630
LARANJA, LARANJA_FIM = (255, 73, 28), (198, 48, 12)   # --laranja -> mais escuro
LOGO_LARG = 620
TAGLINE = u"M\u00fasica sem fronteiras"


def gradiente():
    """Fundo diagonal (135 graus) no laranja da marca."""
    img = Image.new("RGB", (LARG, ALT))
    px = img.load()
    for y in range(ALT):
        for x in range(LARG):
            t = (x / LARG * 0.35) + (y / ALT * 0.65)
            px[x, y] = tuple(
                round(LARANJA[i] + (LARANJA_FIM[i] - LARANJA[i]) * t)
                for i in range(3)
            )
    return img


def fonte(tam):
    """Archivo e webfont, entao aqui usamos a grotesca que o sistema tiver."""
    for nome in ("seguisb.ttf", "arialbd.ttf", "DejaVuSans-Bold.ttf"):
        caminho = os.path.join(r"C:\Windows\Fonts", nome)
        if os.path.exists(caminho):
            return ImageFont.truetype(caminho, tam)
    return ImageFont.load_default()


def main():
    img = gradiente()

    logo = Image.open(
        os.path.join(IMAGENS, "JOHN_RADIO_WEB_LOGO_JRW_BRANCA_02.png")
    ).convert("RGBA")
    logo = logo.crop(logo.getchannel("A").getbbox())          # tira a margem vazia
    logo = logo.resize(
        (LOGO_LARG, round(LOGO_LARG * logo.height / logo.width)), Image.LANCZOS
    )

    d = ImageDraw.Draw(img)
    f = fonte(38)
    _, _, larg_tag, alt_tag = d.textbbox((0, 0), TAGLINE, font=f)

    ESPACO = 40
    topo = (ALT - (logo.height + ESPACO + alt_tag)) // 2

    img.paste(logo, ((LARG - logo.width) // 2, topo), logo)

    y_tag = topo + logo.height + ESPACO
    d.text(((LARG - larg_tag) // 2, y_tag), TAGLINE, font=f, fill=(255, 255, 255))
    d.rounded_rectangle(
        [(LARG - 120) // 2, y_tag + alt_tag + 26,
         (LARG + 120) // 2, y_tag + alt_tag + 31],
        radius=3, fill=(255, 255, 255),
    )

    destino = os.path.join(IMAGENS, "og-image.png")
    img.save(destino, "PNG", optimize=True)
    print("gerado: %s  %dx%d  %.1f KB"
          % (destino, LARG, ALT, os.path.getsize(destino) / 1024))


if __name__ == "__main__":
    main()
