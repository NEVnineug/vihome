#!/usr/bin/env python3
"""Flatten light studio backgrounds of product card images to pure white so that
`mix-blend-mode: multiply` blends them seamlessly into the warm tile colour."""
import glob, sys
import numpy as np
from PIL import Image

def normalize(path):
    im = Image.open(path).convert('RGB')
    a = np.asarray(im).astype(float)
    h, w, _ = a.shape
    s = max(6, min(h, w) // 25)
    corners = np.concatenate([a[:s, :s].reshape(-1, 3), a[:s, -s:].reshape(-1, 3), a[-s:, :s].reshape(-1, 3), a[-s:, -s:].reshape(-1, 3)])
    lum = corners.mean()
    if lum >= 250 or lum < 200 or corners.std() > 14:
        return False  # already white, dark or a busy (interior) photo
    k = 255 / (lum - 3)
    out = Image.fromarray(np.clip(a * k, 0, 255).astype('uint8'))
    out.save(path, 'WEBP', quality=80, method=6)
    return True

if __name__ == '__main__':
    files = [f for f in glob.glob(sys.argv[1] if len(sys.argv) > 1 else 'src/img/p/*.webp') if not f.endswith('-2.webp')]
    print('normalized', sum(normalize(f) for f in files), 'of', len(files))
