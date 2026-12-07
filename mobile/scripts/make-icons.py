"""App icon, adaptive icon, splash mark and favicon from the Sofo logo (orange square, white Nunito 900 "s").

Run from mobile/: python3 scripts/make-icons.py  (needs Pillow and node_modules for the font).
"""
from PIL import Image, ImageDraw, ImageFont

ORANGE = (255, 90, 31, 255)
WHITE = (255, 255, 255, 255)
FONT = "node_modules/@expo-google-fonts/nunito/900Black/Nunito_900Black.ttf"


def glyph(size: int, box: int, color=WHITE) -> Image.Image:
    """A transparent square `size` with the "s" sized for a logo square of side `box` (logo: s ≈ 0.95 × 0.77 box)."""
    im = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    font = ImageFont.truetype(FONT, int(box * 0.74))
    # "ms" anchor = middle of the x-height baseline box; nudge up a little like the web logo (padding-bottom).
    d.text((size / 2, size / 2 + box * 0.17), "s", font=font, fill=color, anchor="ms")
    return im


def mark(size: int, radius_ratio=0.27) -> Image.Image:
    im = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    ImageDraw.Draw(im).rounded_rectangle((0, 0, size - 1, size - 1), radius=int(size * radius_ratio), fill=ORANGE)
    im.alpha_composite(glyph(size, size))
    return im


# iOS / default icon: full-bleed orange (the OS masks the corners), no transparency.
icon = Image.new("RGBA", (1024, 1024), ORANGE)
icon.alpha_composite(glyph(1024, 1024))
icon.convert("RGB").save("assets/icon.png")

# Android adaptive: background = orange; foreground = "s" kept inside the round safe zone; monochrome = same glyph.
Image.new("RGBA", (512, 512), ORANGE).save("assets/android-icon-background.png")
glyph(512, int(512 * 0.85)).save("assets/android-icon-foreground.png")
glyph(432, int(432 * 0.85)).save("assets/android-icon-monochrome.png")

# Android notification icon: the white "s" alone on transparent (the OS tints it), 96 px.
glyph(96, 150).save("assets/notification-icon.png")

# Splash: the rounded logo mark on transparent (background colour comes from app.json).
mark(1024).save("assets/splash-icon.png")

# Web favicon.
mark(48).save("assets/favicon.png")
print("ok")
