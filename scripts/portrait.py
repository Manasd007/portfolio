"""
Turns public/me.png into the plate the About portrait is engraved from:

    python scripts/portrait.py        needs numpy, scipy, opencv-python and Pillow

The plate is data, not a picture. The top holds how dark the line should print. Under it, at
half size, are a rough relief of the head so it can turn, and where the person ends.
It also draws a still for each light, for browsers without scripts or WebGL.

A new photo needs a transparent background, and the landmarks below measured again. If the
nose moves, change NOSE in src/components/engraving/ruling.ts too.
"""
import cv2
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter

SOURCE = "public/me.png"
PLATE = "public/portrait-plate.webp"
STILL = "public/portrait-{}.webp"

# Landmarks in pixels of the source photo: (x, y)
NOSE = (430, 566)
EYES = [(340, 487), (513, 477)]
MOUTH = (432, 652)
CHIN = (432, 770)
HEAD = (428, 500, 262, 350)  # centre x, centre y, half width, half height
CROP_BOTTOM = 1040
OUT_WIDTH = 720

photo = np.asarray(Image.open(SOURCE).convert("RGBA")).astype(np.float32)[:CROP_BOTTOM]
h, w = photo.shape[:2]
y, x = np.mgrid[0:h, 0:w].astype(np.float32)
alpha = np.clip(photo[..., 3] / 255 * 1.2, 0, 1)

# --- tone: even out the lighting, then lift local contrast so features survive as line
grey = cv2.cvtColor(photo[..., :3].astype(np.uint8), cv2.COLOR_RGB2LAB)[..., 0]
grey = cv2.bilateralFilter(grey, 9, 28, 7)
local = cv2.createCLAHE(clipLimit=2.6, tileGridSize=(7, 8)).apply(grey).astype(np.float32) / 255
broad = gaussian_filter(local, 34)
light = np.clip(local + 0.35 * (local - broad), 0, 1)
light = np.clip(light + 0.9 * (light - gaussian_filter(light, 3.2)), 0, 1)
dark = gaussian_filter(1 - light, 1.5)

# --- relief: a head-shaped dome with the features that stand out or sit back
def dome(cx, cy, rx, ry):
    return np.sqrt(np.clip(1 - ((x - cx) / rx) ** 2 - ((y - cy) / ry) ** 2, 0, None))

def bump(cx, cy, sx, sy):
    return np.exp(-(((x - cx) / sx) ** 2 + ((y - cy) / sy) ** 2) / 2)

ridge_y = np.clip((y - 430) / (NOSE[1] - 430), 0, 1)
nose = np.exp(-(((x - NOSE[0]) / (20 + 20 * ridge_y)) ** 2) / 2) * ridge_y * np.where(y > NOSE[1], np.exp(-(((y - NOSE[1]) / 20) ** 2) / 2), 1)
# The nose stays low: the lines bend over this, and a tall nose would pull them into rings.
face = dome(*HEAD) * 0.86 + 0.11 * nose + 0.04 * bump(*MOUTH, 62, 26) + 0.05 * bump(*CHIN, 60, 34)
for ex, ey in EYES:
    face -= 0.03 * bump(ex, ey, 42, 20)
body = 0.34 * np.sqrt(np.clip(1 - ((x - 440) / 620) ** 2, 0, None)) * np.clip((y - 760) / 200, 0, 1)
# Kept gentle: where it is steep the ruled lines close into rings.
relief = gaussian_filter(np.maximum(face, body) * gaussian_filter(alpha, 5), 26)
relief = np.clip(relief, 0, 1.05) / 1.05

# --- mask: the person, fading out where the photo itself was cut off
edge = np.clip(np.minimum(x, w - 1 - x) / 150, 0, 1)
mask = gaussian_filter(alpha, 1.2) * np.where(y > 860, edge ** 0.8, 1)

def shrink(layer, width):
    height = round(h * OUT_WIDTH / w) * width // OUT_WIDTH
    return cv2.resize(layer.astype(np.float32), (width, height), interpolation=cv2.INTER_AREA)

tone, half = shrink(dark, OUT_WIDTH), OUT_WIDTH // 2
plate = np.vstack([tone, np.hstack([shrink(relief, half), shrink(mask, half)])])
Image.fromarray((np.clip(plate, 0, 1) * 255).astype(np.uint8)).save(PLATE, quality=90, method=6)
print(PLATE, plate.shape[::-1], "tone", tone.shape[::-1], "nose", round(NOSE[0] / w, 4), round(NOSE[1] / h, 4))

# --- stills: the same lines, standing still. Light ink has to print the highlights instead.
rows = (0.57 * x + 0.82 * y - relief * w * 0.07) / 5.8
soft = np.hypot(*np.gradient(rows)) + 1e-4
rule = np.abs(rows % 1 - 0.5) * 2
for name, ink, shade in [("day", (16, 33, 27), dark), ("uv", (238, 235, 255), (1 - dark) ** 1.25)]:
    cover = np.clip((0.05 + 0.84 * shade + soft - rule) / (2 * soft), 0, 1) * mask
    still = np.dstack([np.full_like(cover, c) for c in ink] + [cover * 255]).astype(np.uint8)
    Image.fromarray(still).save(STILL.format(name), quality=60, method=6)
