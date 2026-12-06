from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter
import colorsys
import random

ROOT = Path(__file__).resolve().parents[1] / "public" / "assets" / "images"
random.seed(2026)

CREAM = (244, 240, 232)
WARM = (214, 196, 165)
CHARCOAL = (41, 39, 37)
GOLD = (185, 150, 101)


def gradient(size, top, bottom):
    w, h = size
    image = Image.new("RGB", size)
    pixels = image.load()
    for y in range(h):
        t = y / max(1, h - 1)
        color = tuple(int(top[i] * (1 - t) + bottom[i] * t) for i in range(3))
        for x in range(w):
            pixels[x, y] = color
    return image


def cornice(draw, w, h, y, accent=GOLD, thickness=16):
    draw.rectangle((0, y - thickness, w, y), fill=(232, 225, 213))
    draw.line((0, y - thickness, w, y - thickness), fill=accent, width=3)
    draw.line((0, y - 5, w, y - 5), fill=(170, 156, 133), width=2)
    draw.line((0, y, w, y), fill=(202, 190, 171), width=2)


def room_scene(path, size=(1200, 900), variant=0, title=""):
    w, h = size
    image = gradient(size, CREAM, (209, 199, 184))
    draw = ImageDraw.Draw(image)

    ceiling_y = int(h * (0.18 + (variant % 3) * 0.015))
    wall_y = int(h * 0.34)
    draw.rectangle((0, 0, w, ceiling_y), fill=(232, 226, 215))
    draw.rectangle((0, wall_y, w, h), fill=(224, 216, 202))
    cornice(draw, w, h, wall_y, GOLD, 18)

    # Floor and architectural panels
    draw.polygon([(0, int(h * .78)), (w, int(h * .78)), (w, h), (0, h)], fill=(174, 151, 119))
    for x in range(0, w, int(w / 6)):
        draw.line((x, int(h * .78), x - int(w * .09), h), fill=(145, 123, 94), width=2)
    draw.line((0, int(h * .78), w, int(h * .78)), fill=(112, 92, 67), width=4)

    panel_y = int(h * .46)
    panel_h = int(h * .22)
    panel_w = int(w * .22)
    left = int(w * (.12 + (variant % 2) * .06))
    right = left + panel_w
    for inset in (0, 1, 2):
        box = (left - inset * 8, panel_y - inset * 8, right + inset * 8, panel_y + panel_h + inset * 8)
        draw.rectangle(box, outline=(156, 138, 112), width=3)
    for inset in (0, 1):
        box = (w - right - inset * 8, panel_y - inset * 8, w - left + inset * 8, panel_y + panel_h + inset * 8)
        draw.rectangle(box, outline=(156, 138, 112), width=3)

    # Light fixture
    cx = int(w * (.72 - (variant % 3) * .08))
    cy = int(h * .18)
    draw.line((cx, 0, cx, int(h * .29)), fill=(91, 78, 64), width=5)
    draw.ellipse((cx - 35, int(h * .27), cx + 35, int(h * .31)), fill=(74, 68, 61), outline=GOLD, width=3)

    # Low furniture silhouettes
    sofa_y = int(h * .64)
    draw.rounded_rectangle((int(w*.44), sofa_y, int(w*.88), int(h*.82)), radius=18, fill=(111, 103, 92), outline=(75, 70, 64), width=3)
    draw.rectangle((int(w*.47), sofa_y+12, int(w*.85), int(h*.72)), fill=(132, 124, 111))
    draw.rectangle((int(w*.45), int(h*.79), int(w*.48), int(h*.86)), fill=CHARCOAL)
    draw.rectangle((int(w*.84), int(h*.79), int(w*.87), int(h*.86)), fill=CHARCOAL)

    # Soft decorative shadow
    image = image.filter(ImageFilter.GaussianBlur(radius=.45))
    image.save(path, quality=88, optimize=True, progressive=True)


def hero_scene(path):
    w, h = 2000, 1200
    image = gradient((w, h), (87, 79, 71), (41, 39, 37))
    draw = ImageDraw.Draw(image)
    draw.rectangle((0, 0, w, 250), fill=(55, 52, 48))
    cornice(draw, w, h, 250, GOLD, 30)

    # Modern ceiling relief
    for offset in range(0, 950, 95):
        draw.arc((offset - 220, 40, offset + 220, 320), 180, 360, fill=(211, 198, 174), width=8)
    for x in (360, 760, 1160, 1560):
        draw.ellipse((x - 18, 165, x + 18, 201), fill=GOLD)

    # Main architectural wall
    draw.rectangle((180, 330, w - 180, 1000), fill=(232, 225, 213), outline=(202, 187, 160), width=5)
    draw.rectangle((260, 410, 960, 920), fill=(198, 185, 163), outline=GOLD, width=8)
    draw.rectangle((1080, 410, 1720, 920), fill=(218, 209, 194), outline=(157, 143, 121), width=8)
    draw.rectangle((1130, 460, 1670, 870), outline=GOLD, width=5)

    # Ornamental ceiling band
    band_y = 980
    draw.rectangle((0, band_y - 30, w, band_y), fill=(229, 220, 205))
    draw.line((0, band_y - 30, w, band_y - 30), fill=GOLD, width=5)
    draw.polygon([(0, band_y), (w, band_y), (w, h), (0, h)], fill=(91, 82, 71))

    # Floor planks
    for x in range(0, w, 180):
        draw.line((x, band_y, x - 240, h), fill=(123, 112, 97), width=3)

    image.save(path, quality=88, optimize=True, progressive=True)


def create_set():
    (ROOT / "hero").mkdir(parents=True, exist_ok=True)
    (ROOT / "about").mkdir(parents=True, exist_ok=True)
    (ROOT / "services").mkdir(parents=True, exist_ok=True)
    (ROOT / "projects").mkdir(parents=True, exist_ok=True)
    (ROOT / "gallery").mkdir(parents=True, exist_ok=True)

    hero_scene(ROOT / "hero" / "hero.jpg")
    room_scene(ROOT / "about" / "about.jpg", (1200, 900), 1, "About")

    services = [
        "plaster-cornice-installation",
        "decorative-ceiling-mouldings",
        "gypsum-cornice-work",
        "custom-plasterwork",
        "wall-mouldings-panels",
        "cornice-repair-restoration",
    ]
    for i, slug in enumerate(services):
        room_scene(ROOT / "services" / f"{slug}.jpg", (1200, 900), i)
        room_scene(ROOT / "services" / f"{slug}-banner.jpg", (2000, 800), i + 3)

    categories = [
        "living-room-cornice",
        "bedroom-cornice",
        "decorative-ceiling",
        "modern-cornice-designs",
        "traditional-cornice-designs",
        "commercial-projects",
        "custom-plasterwork",
    ]
    for i, category in enumerate(categories):
        for number in (1, 2):
            room_scene(ROOT / "projects" / f"{category}-{number}.jpg", (1000, 750), i + number)
            room_scene(ROOT / "gallery" / f"{category}-{number}.jpg", (1200, 900), i + number + 2)


if __name__ == "__main__":
    create_set()
    print("Generated original architectural artwork in public/assets/images")
