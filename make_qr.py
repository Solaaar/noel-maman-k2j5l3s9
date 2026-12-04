"""Génère le QR code imprimable vers la page du cadeau.

Usage : pip install "qrcode[pil]"
        python make_qr.py https://ton-adresse.fr
Crée "QR code cadeau.png" dans le dossier courant.
"""
import sys
import qrcode
from PIL import Image, ImageDraw, ImageFont

url = sys.argv[1]
qr = qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_H, box_size=20, border=2)
qr.add_data(url)
qr.make(fit=True)
img = qr.make_image(fill_color="#7a0f16", back_color="white").convert("RGB")
w, h = img.size
card = Image.new("RGB", (w + 120, h + 260), "white")
card.paste(img, (60, 160))
d = ImageDraw.Draw(card)
try:
    f1 = ImageFont.truetype("DejaVuSerif-Bold.ttf", 64)
    f2 = ImageFont.truetype("DejaVuSans.ttf", 38)
except OSError:
    f1 = f2 = ImageFont.load_default()


def ctext(y, t, f, c):
    tw = d.textlength(t, font=f)
    d.text(((card.width - tw) / 2, y), t, font=f, fill=c)


ctext(50, "Joyeux Noël Maman", f1, "#a3161f")
ctext(h + 180, "Scanne pour ouvrir ton cadeau", f2, "#2a1214")
card.save("QR code cadeau.png")
print("QR code créé pour", url)
