#!/usr/bin/env python3
import os
import math
import struct
import zlib

ROOT = os.path.join(os.path.dirname(__file__), '..')


def mk(*parts):
    p = os.path.join(ROOT, *parts)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    return p


def clamp(v):
    return max(0, min(255, int(v)))


def rgba(r, g, b, a=255):
    return (clamp(r), clamp(g), clamp(b), clamp(a))


class C:
    def __init__(self, w, h, bg=(0, 0, 0, 0)):
        self.w, self.h = w, h
        self.px = bytearray(w * h * 4)
        self.rect(0, 0, w, h, bg)

    def setp(self, x, y, c):
        if x < 0 or y < 0 or x >= self.w or y >= self.h:
            return
        i = (y * self.w + x) * 4
        self.px[i:i + 4] = bytes(c)

    def rect(self, x, y, w, h, c):
        x0 = max(0, int(x)); y0 = max(0, int(y))
        x1 = min(self.w, int(x + w)); y1 = min(self.h, int(y + h))
        if x1 <= x0 or y1 <= y0:
            return
        row = bytes(c) * (x1 - x0)
        for yy in range(y0, y1):
            i = (yy * self.w + x0) * 4
            self.px[i:i + (x1 - x0) * 4] = row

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

    def line(self, x0, y0, x1, y1, c, t=1):
        dx = x1 - x0
        dy = y1 - y0
        n = int(max(abs(dx), abs(dy))) + 1
        for i in range(n + 1):
            u = i / max(1, n)
            x = int(x0 + dx * u)
            y = int(y0 + dy * u)
            self.circle(x, y, max(1, t // 2), c)

    def vgrad(self, top, bot):
        for y in range(self.h):
            t = y / max(1, self.h - 1)
            c = rgba(
                top[0] * (1 - t) + bot[0] * t,
                top[1] * (1 - t) + bot[1] * t,
                top[2] * (1 - t) + bot[2] * t,
                top[3] * (1 - t) + bot[3] * t,
            )
            self.rect(0, y, self.w, 1, c)

    def save(self, path):
        raw = bytearray()
        stride = self.w * 4
        for y in range(self.h):
            raw.append(0)
            s = y * stride
            raw.extend(self.px[s:s + stride])

        def ck(tag, data):
            return struct.pack('!I', len(data)) + tag + data + struct.pack('!I', zlib.crc32(tag + data) & 0xffffffff)

        ihdr = struct.pack('!IIBBBBB', self.w, self.h, 8, 6, 0, 0, 0)
        idat = zlib.compress(bytes(raw), 9)
        data = b'\x89PNG\r\n\x1a\n' + ck(b'IHDR', ihdr) + ck(b'IDAT', idat) + ck(b'IEND', b'')
        with open(path, 'wb') as f:
            f.write(data)


def gen_common():
    c = C(1080, 1920); c.vgrad(rgba(248, 240, 226), rgba(239, 226, 204)); c.save(mk('images/common/bg_paper.png'))
    c = C(1080, 1920); c.rect(0, 0, 1080, 1920, rgba(196, 161, 120));
    for y in range(120, 1800, 260): c.line(0, y, 1080, y + (y % 70) - 35, rgba(139, 99, 65, 80), 6)
    c.save(mk('images/common/bg_wood.png'))


def gen_birth():
    c = C(1080, 1920); c.vgrad(rgba(19, 17, 25), rgba(56, 34, 53)); c.circle(540, 780, 290, rgba(255, 240, 210, 20)); c.save(mk('images/birth/bg_dark_gradient.png'))


def gen_home():
    c = C(1080, 1920); c.vgrad(rgba(207, 238, 255), rgba(246, 234, 213)); c.rect(40, 690, 95, 940, rgba(110, 77, 55));
    c.line(95, 920, 850, 840, rgba(110, 77, 55), 32)
    for i in range(12): c.circle(110 + i * 70, 620 + (i % 2) * 16, 54, rgba(115, 173, 93))
    c.save(mk('images/home/bg_nest_day.png'))

    c = C(512, 256, rgba(0, 0, 0, 0)); c.line(20, 170, 492, 95, rgba(110, 77, 55), 34); c.save(mk('images/home/tree_branch.png'))
    c = C(128, 128, rgba(0, 0, 0, 0)); c.circle(62, 72, 26, rgba(233, 120, 70)); c.line(60, 46, 88, 30, rgba(111, 81, 56), 6); c.circle(88, 36, 10, rgba(134, 185, 106)); c.save(mk('images/home/food_fruit.png'))
    c = C(160, 96, rgba(0, 0, 0, 0));
    for x, y in [(24,52),(42,58),(58,50),(76,60),(94,52),(112,58),(128,50)]: c.circle(x, y, 6, rgba(231, 196, 114))
    c.save(mk('images/home/food_grain.png'))

    c = C(280, 420, rgba(0, 0, 0, 0))
    for y in range(20, 400):
        t = (y - 20) / 380
        c.rect(28, y, 224, 1, rgba(122*(1-t)+66*t, 216*(1-t)+117*t, 255*(1-t)+214*t))
    c.rect(28, 20, 224, 8, rgba(217, 245, 255)); c.rect(28, 392, 224, 8, rgba(217, 245, 255)); c.rect(28, 20, 8, 380, rgba(217, 245, 255)); c.rect(244, 20, 8, 380, rgba(217, 245, 255))
    c.save(mk('images/home/portal_idle.png'))


def gen_window():
    c = C(1080, 1600); c.rect(0,0,1080,1600,rgba(95,67,46)); c.rect(36,36,1008,1528,rgba(125,90,61)); c.rect(532,36,16,1528,rgba(78,53,37)); c.rect(36,900,1008,16,rgba(78,53,37)); c.save(mk('images/window/frame_common.png'))
    c = C(860,1320); c.rect(0,0,860,1320,rgba(249,244,234)); c.rect(18,18,824,2,rgba(120,90,65,90)); c.rect(18,1300,824,2,rgba(120,90,65,90)); c.rect(18,18,2,1284,rgba(120,90,65,90)); c.rect(840,18,2,1284,rgba(120,90,65,90));
    for y in range(180, 500, 56): c.rect(56, y, 748, 1, rgba(153, 122, 93, 55)); c.save(mk('images/window/diary_page.png'))


def gen_comment():
    c = C(860,240,rgba(0,0,0,0)); c.rect(18,18,824,180,rgba(255,248,238)); c.rect(18,18,824,2,rgba(130,95,70,80)); c.rect(18,196,824,2,rgba(130,95,70,80)); c.rect(18,18,2,180,rgba(130,95,70,80)); c.rect(840,18,2,180,rgba(130,95,70,80)); c.line(120,198,96,236,rgba(255,248,238),18); c.save(mk('images/comment/bubble_feather.png'))
    c = C(96,96,rgba(0,0,0,0));
    for y in range(14,86):
        t=(y-14)/72; x0=int(26+10*math.sin(t*math.pi)); x1=int(70-8*t)
        if x1>x0: c.rect(x0,y,x1-x0,1,rgba(255,230,154))
    c.line(30,24,48,78,rgba(188,108,37),2); c.save(mk('images/comment/icon_like_on.png'))
    c = C(96,96,rgba(0,0,0,0));
    for y in range(14,86):
        t=(y-14)/72; x0=int(26+10*math.sin(t*math.pi)); x1=int(70-8*t)
        if x1>x0: c.rect(x0,y,x1-x0,1,rgba(246,241,221))
    c.line(30,24,48,78,rgba(144,127,98),2); c.save(mk('images/comment/icon_like_off.png'))


def gen_codex():
    c=C(1080,1920); c.rect(0,0,1080,1920,rgba(214,180,143));
    for y in (220,620,1020,1420): c.rect(90,y,900,34,rgba(138,99,67))
    c.save(mk('images/codex/bg_bookshelf.png'))


def main():
    gen_common(); gen_birth(); gen_home(); gen_window(); gen_comment(); gen_codex()
    print('mvp png pack generated')


if __name__ == '__main__':
    main()
