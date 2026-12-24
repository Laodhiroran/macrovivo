"""Generate crisp 4x-supersampled MacroVivo Android launcher icons, Material You monochrome
icons, and botanical forest splash screens for all Android densities.
"""

import math
import os
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RES_DIR = os.path.join(ROOT, "android", "app", "src", "main", "res")

BG_FOREST = (17, 59, 40, 255)      # #113B28
ALABASTER = (245, 249, 246, 255)   # #F5F9F6
TRACK_RING = (245, 249, 246, 56)   # subtle ring track
CARBS_GOLD = (249, 200, 92, 255)   # #F9C85C
FAT_MINT = (132, 227, 162, 255)    # #84E3A2
PROT_CORAL = (255, 154, 122, 255)  # #FF9A7A
PURE_WHITE = (255, 255, 255, 255)
MONO_TRACK = (255, 255, 255, 90)


def draw_thick_arc_with_caps(draw, cx, cy, r, width, start_deg, end_deg, color):
    """Draw a smooth round-capped circular arc by sampling circles along the arc."""
    half_w = width / 2.0
    steps = max(48, int(abs(end_deg - start_deg) * 2.5))
    for i in range(steps + 1):
        t = i / steps
        ang = math.radians(start_deg + (end_deg - start_deg) * t)
        px = cx + r * math.cos(ang)
        py = cy + r * math.sin(ang)
        draw.ellipse((px - half_w, py - half_w, px + half_w, py + half_w), fill=color)


def render_mark(size, scale_ratio=0.58, bg_mode="rounded", monochrome=False):
    """Render supersampled MacroVivo emblem with clean alpha compositing.

    bg_mode: 'rounded' | 'circle' | 'transparent'
    scale_ratio: diameter of outer macro ring relative to canvas size
    """
    ss = 4
    s = size * ss
    img = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    bg_draw = ImageDraw.Draw(img)

    if bg_mode == "rounded":
        radius = int(s * 0.22)
        bg_draw.rounded_rectangle((0, 0, s - 1, s - 1), radius=radius, fill=BG_FOREST)
    elif bg_mode == "circle":
        bg_draw.ellipse((0, 0, s - 1, s - 1), fill=BG_FOREST)

    cx = s / 2.0
    cy = s / 2.0
    r = (s * scale_ratio) / 2.0
    stroke = max(4.0, r * 0.30)

    # Full subtle base track ring on its own alpha-composited layer
    track_layer = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    track_draw = ImageDraw.Draw(track_layer)
    track_col = MONO_TRACK if monochrome else TRACK_RING
    draw_thick_arc_with_caps(track_draw, cx, cy, r, stroke, 0, 360, track_col)
    img = Image.alpha_composite(img, track_layer)

    # Three deliberate macro arcs + center dot on crisp foreground layer
    fg_layer = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    fg_draw = ImageDraw.Draw(fg_layer)
    if monochrome:
        draw_thick_arc_with_caps(fg_draw, cx, cy, r, stroke, -85, 5, PURE_WHITE)
        draw_thick_arc_with_caps(fg_draw, cx, cy, r, stroke, 32, 136, PURE_WHITE)
        draw_thick_arc_with_caps(fg_draw, cx, cy, r, stroke, 162, 248, PURE_WHITE)
        core_col = PURE_WHITE
    else:
        draw_thick_arc_with_caps(fg_draw, cx, cy, r, stroke, -85, 5, CARBS_GOLD)
        draw_thick_arc_with_caps(fg_draw, cx, cy, r, stroke, 32, 136, FAT_MINT)
        draw_thick_arc_with_caps(fg_draw, cx, cy, r, stroke, 162, 248, PROT_CORAL)
        core_col = ALABASTER

    dot_r = r * 0.30
    fg_draw.ellipse((cx - dot_r, cy - dot_r, cx + dot_r, cy + dot_r), fill=core_col)
    img = Image.alpha_composite(img, fg_layer)

    return img.resize((size, size), Image.Resampling.LANCZOS)


def render_splash(width, height):
    """Render botanical forest #113B28 splash with centered MacroVivo mark."""
    img = Image.new("RGBA", (width, height), BG_FOREST)
    emblem_size = max(96, int(min(width, height) * 0.28))
    mark = render_mark(emblem_size, scale_ratio=0.72, bg_mode="transparent", monochrome=False)
    x = (width - emblem_size) // 2
    y = (height - emblem_size) // 2
    img.alpha_composite(mark, (x, y))
    return img.convert("RGB")


def main():
    densities = {
        "mdpi": (48, 108),
        "hdpi": (72, 162),
        "xhdpi": (96, 216),
        "xxhdpi": (144, 324),
        "xxxhdpi": (192, 432),
    }

    for dens, (legacy_sz, adaptive_sz) in densities.items():
        dpath = os.path.join(RES_DIR, f"mipmap-{dens}")
        os.makedirs(dpath, exist_ok=True)
        render_mark(legacy_sz, scale_ratio=0.58, bg_mode="rounded").save(
            os.path.join(dpath, "ic_launcher.png"), "PNG"
        )
        render_mark(legacy_sz, scale_ratio=0.58, bg_mode="circle").save(
            os.path.join(dpath, "ic_launcher_round.png"), "PNG"
        )
        # Adaptive icon safe zone is 66/108 (0.61); ring at 0.44 fits comfortably inside safe zone
        render_mark(adaptive_sz, scale_ratio=0.44, bg_mode="transparent", monochrome=False).save(
            os.path.join(dpath, "ic_launcher_foreground.png"), "PNG"
        )
        render_mark(adaptive_sz, scale_ratio=0.44, bg_mode="transparent", monochrome=True).save(
            os.path.join(dpath, "ic_launcher_monochrome.png"), "PNG"
        )

    # Splash screens (portrait, landscape, and default fallback)
    splashes = {
        "drawable": (480, 480),
        "drawable-port-mdpi": (320, 480),
        "drawable-port-hdpi": (480, 800),
        "drawable-port-xhdpi": (720, 1280),
        "drawable-port-xxhdpi": (960, 1600),
        "drawable-port-xxxhdpi": (1280, 1920),
        "drawable-land-mdpi": (480, 320),
        "drawable-land-hdpi": (800, 480),
        "drawable-land-xhdpi": (1280, 720),
        "drawable-land-xxhdpi": (1600, 960),
        "drawable-land-xxxhdpi": (1920, 1280),
    }

    for folder, (w, h) in splashes.items():
        fpath = os.path.join(RES_DIR, folder)
        os.makedirs(fpath, exist_ok=True)
        render_splash(w, h).save(os.path.join(fpath, "splash.png"), "PNG", optimize=True)

    # Also copy high-res 512px PNG icon for PWA/web manifest fallback
    os.makedirs(os.path.join(ROOT, "icons"), exist_ok=True)
    render_mark(192, scale_ratio=0.58, bg_mode="rounded").save(
        os.path.join(ROOT, "icons", "icon-192.png"), "PNG"
    )
    render_mark(512, scale_ratio=0.58, bg_mode="rounded").save(
        os.path.join(ROOT, "icons", "icon-512.png"), "PNG"
    )

    print("Generated all Android adaptive icons, Material You monochrome icons, splash screens, and PWA PNG icons.")


if __name__ == "__main__":
    main()
