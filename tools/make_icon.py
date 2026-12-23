#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""生成「咩咩音编」应用图标：浅紫渐变圆角背景 + 卡通羊 + 音符。"""
import os
import numpy as np
from PIL import Image, ImageDraw

W = H = 512
SS = 2  # 超采样倍数（先画大图再缩小，边缘更平滑）
w, h = W * SS, H * SS

# ---- 背景：对角浅紫渐变 ----
top = np.array([150, 135, 255], dtype=np.float32)
bot = np.array([190, 178, 255], dtype=np.float32)
ys = np.linspace(0, 1, h)[:, None]
grad = top[None, :] * (1 - ys) + bot[None, :] * ys          # (h,3)
grad = np.tile(grad[:, None, :], (1, w, 1)).astype(np.uint8)
img = Image.fromarray(grad, 'RGB').convert('RGBA')

# 圆角遮罩
mask = Image.new('L', (w, h), 0)
ImageDraw.Draw(mask).rounded_rectangle([0, 0, w - 1, h - 1], radius=int(118 * SS), fill=255)
img.putalpha(mask)
d = ImageDraw.Draw(img)

def S(v):
    return int(v * SS)

WHITE = (255, 255, 255, 255)
CREAM = (255, 250, 244, 255)
DARK = (58, 52, 78, 255)
PINK = (255, 178, 196, 210)

cx, cy = S(256), S(268)

# ---- 羊毛：环绕的白色小圆 + 中心圆，形成蓬松感 ----
import math
for i in range(9):
    ang = math.radians(i * 40 - 90)
    px = cx + int(math.cos(ang) * S(96))
    py = cy + int(math.sin(ang) * S(96))
    r = S(60)
    d.ellipse([px - r, py - r, px + r, py + r], fill=WHITE)
d.ellipse([cx - S(112), cy - S(112), cx + S(112), cy + S(112)], fill=WHITE)

# ---- 耳朵 ----
d.ellipse([cx - S(150), cy - S(70), cx - S(96), cy + S(6)], fill=WHITE)
d.ellipse([cx + S(96), cy - S(70), cx + S(150), cy + S(6)], fill=WHITE)

# ---- 脸 ----
fl = S(84)
d.ellipse([cx - fl, cy - S(70), cx + fl, cy + S(86)], fill=CREAM)

# ---- 眼睛 ----
for ex in (-S(34), S(34)):
    d.ellipse([cx + ex - S(10), cy - S(20), cx + ex + S(10), cy + S(14)], fill=DARK)
    d.ellipse([cx + ex - S(4), cy - S(14), cx + ex + S(3), cy - S(4)], fill=WHITE)
# 腮红
for ex in (-S(58), S(58)):
    d.ellipse([cx + ex - S(18), cy + S(16), cx + ex + S(18), cy + S(38)], fill=PINK)
# 鼻子（小三角/圆）
d.ellipse([cx - S(9), cy + S(34), cx + S(9), cy + S(50)], fill=(120, 110, 150, 255))

# ---- 音符（右上角，白色）----
nx, ny = S(392), S(120)
d.ellipse([nx - S(22), ny + S(30), nx + S(6), ny + S(58)], fill=WHITE)  # 符头
d.rounded_rectangle([nx - S(2), ny - S(52), nx + S(8), ny + S(44)], radius=S(4), fill=WHITE)  # 符杆
d.polygon([(nx + S(8), ny - S(52)), (nx + S(40), ny - S(38)), (nx + S(40), ny - S(20)), (nx + S(8), ny - S(34))], fill=WHITE)  # 符尾

# 缩小到目标尺寸
img = img.resize((W, H), Image.LANCZOS)

out_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'tauri-app', 'src-tauri', 'icons')
out_dir = os.path.abspath(out_dir)
os.makedirs(out_dir, exist_ok=True)
png_path = os.path.join(out_dir, 'icon.png')
ico_path = os.path.join(out_dir, 'icon.ico')
img.save(png_path)
img.save(ico_path, sizes=[(16, 16), (24, 24), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)])
# 附带标准尺寸，兼容部分打包场景
img.resize((32, 32), Image.LANCZOS).save(os.path.join(out_dir, '32x32.png'))
img.resize((128, 128), Image.LANCZOS).save(os.path.join(out_dir, '128x128.png'))
img.resize((256, 256), Image.LANCZOS).save(os.path.join(out_dir, '128x128@2x.png'))
print('saved:', png_path)
print('saved:', ico_path)
print('done')
