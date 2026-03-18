#!/usr/bin/env python3
import os
import math
import struct
import zlib

OUT = os.path.join(os.path.dirname(__file__), '..', 'images', 'generated')
os.makedirs(OUT, exist_ok=True)


def clamp(v):
    return max(0, min(255, int(v)))


def rgba(r, g, b, a=255):
    return (clamp(r), clamp(g), clamp(b), clamp(a))


class Canvas:
    def __init__(self, w, h, bg=(0, 0, 0, 0)):
        self.w = w
        self.h = h
        self.px = bytearray(w * h * 4)
        self.fill(bg)

    def fill(self, c):
        r, g, b, a = c
        for y in range(self.h):
            for x in range(self.w):
                i = (y * self.w + x) * 4
                self.px[i:i+4] = bytes((r, g, b, a))

    def setp(self, x, y, c):
        if x < 0 or y < 0 or x >= self.w or y >= self.h:
            return
        i = (y * self.w + x) * 4
        self.px[i:i+4] = bytes(c)

    def rect(self, x, y, w, h, c):
        x0 = max(0, int(x)); y0 = max(0, int(y))
        x1 = min(self.w, int(x + w)); y1 = min(self.h, int(y + h))
        if x1 <= x0 or y1 <= y0:
            return
        for yy in range(y0, y1):
            base = (yy * self.w + x0) * 4
            row = bytes(c) * (x1 - x0)
            self.px[base:base + (x1 - x0) * 4] = row

    def circle(self, cx, cy, r, c):
        r2 = r * r
        x0 = max(0, int(cx - r)); x1 = min(self.w - 1, int(cx + r))
        y0 = max(0, int(cy - r)); y1 = min(self.h - 1, int(cy + r))
        for y in range(y0, y1 + 1):
            dy = y - cy
            for x in range(x0, x1 + 1):
                dx = x - cx
                if dx * dx + dy * dy <= r2:
                    self.setp(x, y, c)

    def line(self, x0, y0, x1, y1, c, thickness=1):
        dx = x1 - x0
        dy = y1 - y0
        steps = int(max(abs(dx), abs(dy))) + 1
        if steps <= 1:
            self.circle(int(x0), int(y0), thickness // 2, c)
            return
        for i in range(steps + 1):
            t = i / steps
            x = int(x0 + dx * t)
            y = int(y0 + dy * t)
            self.circle(x, y, max(1, thickness // 2), c)

    def vgrad(self, top, bottom):
        for y in range(self.h):
            t = y / max(1, self.h - 1)
            c = (
                clamp(top[0] * (1 - t) + bottom[0] * t),
                clamp(top[1] * (1 - t) + bottom[1] * t),
                clamp(top[2] * (1 - t) + bottom[2] * t),
                clamp(top[3] * (1 - t) + bottom[3] * t),
            )
            self.rect(0, y, self.w, 1, c)

    def save_png(self, path):
        raw = bytearray()
        stride = self.w * 4
        for y in range(self.h):
            raw.append(0)
            s = y * stride
            raw.extend(self.px[s:s + stride])

        def chunk(tag, data):
            crc = zlib.crc32(tag + data) & 0xffffffff
            return struct.pack('!I', len(data)) + tag + data + struct.pack('!I', crc)

        ihdr = struct.pack('!IIBBBBB', self.w, self.h, 8, 6, 0, 0, 0)
        idat = zlib.compress(bytes(raw), 9)
        png = b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', ihdr) + chunk(b'IDAT', idat) + chunk(b'IEND', b'')
        with open(path, 'wb') as f:
            f.write(png)


def gen_home_bg():
    c = Canvas(1080, 1920)
    c.vgrad(rgba(213, 239, 255), rgba(242, 229, 204))
    c.rect(44, 680, 46, 880, rgba(108, 75, 53))
    c.line(70, 880, 920, 780, rgba(108, 75, 53), 20)
    for i in range(12):
        c.circle(60 + i * 70, 620 + (i % 2) * 20, 56, rgba(111, 170, 90))
    c.save_png(os.path.join(OUT, 'home_bg.png'))


def gen_tree_branch():
    c = Canvas(512, 256, rgba(0, 0, 0, 0))
    c.line(20, 170, 490, 96, rgba(110, 77, 55), 28)
    c.save_png(os.path.join(OUT, 'tree_branch.png'))


def gen_fruit():
    c = Canvas(128, 128, rgba(0, 0, 0, 0))
    c.circle(62, 72, 26, rgba(233, 120, 70))
    c.line(58, 50, 88, 30, rgba(111, 81, 56), 5)
    c.circle(90, 35, 10, rgba(134, 185, 106))
    c.save_png(os.path.join(OUT, 'fruit.png'))


def gen_grain():
    c = Canvas(160, 96, rgba(0, 0, 0, 0))
    pts = [(24, 52), (42, 58), (58, 50), (76, 60), (94, 52), (112, 58), (128, 50)]
    for x, y in pts:
        c.circle(x, y, 5, rgba(231, 196, 114))
    c.save_png(os.path.join(OUT, 'grain.png'))


def gen_portal():
    c = Canvas(280, 420, rgba(0, 0, 0, 0))
    for y in range(20, 400):
        t = (y - 20) / 380
        col = rgba(122 * (1 - t) + 66 * t, 216 * (1 - t) + 117 * t, 255 * (1 - t) + 214 * t)
        c.rect(28, y, 224, 1, col)
    c.rect(28, 20, 224, 8, rgba(217, 245, 255))
    c.rect(28, 392, 224, 8, rgba(217, 245, 255))
    c.rect(28, 20, 8, 380, rgba(217, 245, 255))
    c.rect(244, 20, 8, 380, rgba(217, 245, 255))
    c.save_png(os.path.join(OUT, 'portal.png'))


def gen_window_frame():
    c = Canvas(1080, 1600)
    c.rect(0, 0, 1080, 1600, rgba(95, 67, 46))
    c.rect(36, 36, 1008, 1528, rgba(125, 90, 61))
    c.rect(532, 36, 16, 1528, rgba(78, 53, 37))
    c.rect(36, 900, 1008, 16, rgba(78, 53, 37))
    c.save_png(os.path.join(OUT, 'window_frame.png'))


def gen_diary_page():
    c = Canvas(860, 1320)
    c.rect(0, 0, 860, 1320, rgba(249, 244, 234))
    c.rect(18, 18, 824, 2, rgba(120, 90, 65, 90))
    c.rect(18, 1300, 824, 2, rgba(120, 90, 65, 90))
    c.rect(18, 18, 2, 1284, rgba(120, 90, 65, 90))
    c.rect(840, 18, 2, 1284, rgba(120, 90, 65, 90))
    for y in range(180, 500, 56):
        c.rect(56, y, 748, 1, rgba(153, 122, 93, 55))
    c.save_png(os.path.join(OUT, 'diary_page.png'))


def gen_bubble():
    c = Canvas(860, 240, rgba(0, 0, 0, 0))
    c.rect(18, 18, 824, 180, rgba(255, 248, 238))
    c.rect(18, 18, 824, 2, rgba(130, 95, 70, 80))
    c.rect(18, 196, 824, 2, rgba(130, 95, 70, 80))
    c.rect(18, 18, 2, 180, rgba(130, 95, 70, 80))
    c.rect(840, 18, 2, 180, rgba(130, 95, 70, 80))
    c.line(120, 198, 96, 236, rgba(255, 248, 238), 18)
    c.save_png(os.path.join(OUT, 'comment_bubble.png'))


def gen_like(on=True):
    c = Canvas(96, 96, rgba(0, 0, 0, 0))
    body = rgba(255, 230, 154) if on else rgba(246, 241, 221)
    edge = rgba(188, 108, 37) if on else rgba(144, 127, 98)
    for y in range(14, 86):
        t = (y - 14) / 72
        x0 = int(26 + 10 * math.sin(t * math.pi))
        x1 = int(70 - 8 * t)
        if x1 > x0:
            c.rect(x0, y, x1 - x0, 1, body)
    c.line(30, 24, 48, 78, edge, 2)
    c.rect(24, 14, 2, 72, edge)
    c.rect(70, 14, 2, 72, edge)
    c.save_png(os.path.join(OUT, 'like_on.png' if on else 'like_off.png'))


def gen_codex_bg():
    c = Canvas(1080, 1920)
    c.rect(0, 0, 1080, 1920, rgba(214, 180, 143))
    for y in (220, 620, 1020, 1420):
        c.rect(90, y, 900, 34, rgba(138, 99, 67))
    c.save_png(os.path.join(OUT, 'codex_bg.png'))


def main():
    gen_home_bg()
    gen_tree_branch()
    gen_fruit()
    gen_grain()
    gen_portal()
    gen_window_frame()
    gen_diary_page()
    gen_bubble()
    gen_like(True)
    gen_like(False)
    gen_codex_bg()
    print('generated png assets in', OUT)


if __name__ == '__main__':
    main()
