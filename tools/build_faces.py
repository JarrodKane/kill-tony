#!/usr/bin/env python3
"""
Cuts every face out of its reference photo and gives it a lightly painted look,
so it sits well next to the inked bodies in js/toons/.

  /Library/Frameworks/Python.framework/Versions/3.12/bin/python3 tools/build_faces.py

Writes assets/art/faces/*.webp. Each face is an outline traced around the head,
in photo pixels. To tweak a cut, change its outline here and re-run. Where each
mouth opens is set in js/toons/faces.js.
"""
import os

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageEnhance, ImageFilter, ImageOps

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
REFERENCE = os.path.join(ROOT, 'reference')
OUT = os.path.join(ROOT, 'assets', 'art', 'faces')
FACE_HEIGHT = 480
PADDING = 6


def grid(box, scale, pts):
    """Polygon traced on a scaled grid crop -> photo pixels."""
    return [(x / scale + box[0], y / scale + box[1]) for x, y in pts]


# ---------------------------------------------------------------- face cut-outs
FACES = {
    'pat': ('PatONeill.jpg', [
        (37, 113), (47, 153), (67, 200), (73, 250), (84, 290), (98, 316), (110, 338), (122, 354), (140, 364),
        (163, 366), (188, 360), (214, 347), (238, 327), (254, 303), (262, 293), (287, 267), (297, 240), (293, 220),
        (307, 173), (313, 120), (300, 60), (253, 13), (187, 0), (107, 7), (60, 40)]),
    'william': ('WilliamMontgomery.jpg', grid((140, 10), 1.3043, [
        (40, 190), (40, 260), (70, 330), (110, 350), (140, 420), (170, 455), (205, 462), (205, 470), (290, 470),
        (300, 455), (330, 420), (380, 330), (410, 300), (440, 240), (440, 170), (420, 100), (370, 45), (300, 25),
        (230, 30), (170, 35), (120, 60), (60, 120)])),
    'dedrick': ('DedrickFlynn.jpg', [
        (97, 69), (102, 95), (115, 133), (115, 170), (114, 196), (117, 216), (121, 238), (129, 260), (142, 277),
        (162, 287), (190, 286), (219, 277), (246, 245), (267, 213), (278, 186), (283, 170), (294, 117), (294, 85),
        (273, 53), (230, 29), (177, 23), (134, 31), (102, 58)]),
    'donnell': ('DonnellRawlings3.jpg', [
        (202, 110), (201, 150), (200, 180), (207, 208), (218, 222), (226, 238), (240, 250), (262, 253), (285, 249),
        (305, 237), (322, 216), (335, 192), (344, 175), (352, 168), (357, 152), (358, 130), (355, 124), (356, 105),
        (353, 85), (345, 68), (330, 54), (310, 43), (285, 38), (260, 41), (238, 49), (221, 64), (209, 88)]),
    'donnell_angry': ('DonnellRawlings1.jpg', [
        (230, 60), (227, 77), (207, 73), (206, 84), (209, 97), (219, 98), (218, 105), (214, 115), (213, 130),
        (216, 150), (217, 158), (224, 167), (234, 173), (250, 172), (262, 164), (273, 152), (281, 141), (287, 131),
        (297, 127), (307, 120), (314, 106), (316, 90), (314, 75), (305, 59), (290, 50), (265, 47), (244, 51)]),
    'rogan': ('JoeRogan3.jpg', [
        (468, 331), (444, 326), (443, 300), (432, 270), (432, 244), (443, 226), (462, 215), (466, 200), (467, 180),
        (475, 166), (490, 152), (520, 139), (560, 131), (600, 136), (616, 150), (632, 168), (645, 188), (654, 210),
        (662, 232), (676, 230), (678, 250), (672, 274), (661, 290), (657, 318), (650, 345), (644, 368), (634, 388),
        (620, 401), (605, 409), (580, 413), (545, 414), (512, 406), (484, 390), (466, 365), (462, 342)]),
    'rogan_rage': ('JoeRogan2.jpg', [
        (207, 455), (214, 482), (240, 498), (285, 506), (330, 511), (390, 510), (430, 502), (465, 484), (487, 468),
        (496, 430), (502, 373), (512, 373), (526, 350), (535, 325), (545, 290), (548, 258), (542, 244), (528, 244),
        (518, 252), (519, 200), (512, 140), (498, 102), (470, 74), (430, 50), (390, 39), (350, 37), (310, 44),
        (262, 74), (232, 107), (214, 147), (205, 190), (202, 252), (191, 232), (182, 236), (185, 262), (194, 300),
        (200, 340), (207, 400)]),
    'fiona': ('FionaCauley3.jpg', [
        (100, 334), (103, 300), (102, 285), (110, 262), (108, 235), (114, 205), (110, 185), (118, 155), (122, 125),
        (130, 95), (140, 70), (157, 50), (180, 34), (206, 26), (240, 26), (266, 34), (290, 54), (310, 77), (326, 104),
        (340, 132), (353, 160), (359, 195), (365, 225), (372, 250), (378, 275), (376, 300), (374, 322), (368, 334)]),
    'frankie_1': ('Frankie_3panel.png', [
        (83, 139), (94, 167), (117, 190), (108, 196), (111, 218), (128, 241), (145, 244), (151, 258), (163, 276),
        (182, 292), (208, 303), (236, 308), (262, 305), (283, 294), (298, 276), (307, 250), (311, 225), (313, 195),
        (309, 156), (304, 116), (281, 77), (247, 48), (202, 34), (145, 34), (105, 48), (86, 77), (83, 116)]),
    'frankie_2': ('Frankie_3panel.png', grid((380, 0), 1.5789, [
        (55, 250), (45, 300), (50, 330), (90, 390), (130, 410), (140, 430), (170, 480), (240, 530), (300, 540),
        (360, 510), (420, 450), (450, 380), (460, 280), (470, 200), (520, 160), (500, 120), (480, 80), (420, 30),
        (300, 0), (150, 5), (80, 40), (45, 100), (40, 180)])),
    'frankie_3': ('Frankie_3panel.png', [
        (776, 164), (788, 188), (785, 212), (788, 242), (812, 266), (836, 272), (854, 284), (876, 302), (905, 314),
        (935, 322), (965, 323), (985, 315), (999, 298), (1006, 276), (1010, 250), (1011, 215), (1007, 180),
        (1002, 150), (998, 104), (980, 68), (938, 44), (890, 38), (830, 44), (788, 68), (764, 110), (764, 140)]),
    'adam_ray': ('AdamRay.png', grid((200, 10), 1.818, [
        (70, 300), (90, 360), (110, 420), (140, 480), (180, 520), (240, 540), (290, 515), (315, 491), (355, 444),
        (383, 377), (398, 309), (405, 242), (398, 175), (375, 115), (343, 66), (300, 36), (240, 28), (180, 42),
        (128, 80), (94, 126), (74, 178), (62, 250)])),
    'tony': ('TonyRoast.jpg', grid((110, 30), 2.727, [
        (85, 150), (70, 210), (80, 240), (100, 250), (120, 310), (160, 360), (200, 380), (250, 370), (280, 330),
        (290, 280), (300, 230), (305, 200), (300, 140), (290, 70), (220, 40), (140, 45), (90, 90)])),
    'nicole': ('NicoleTran.jpg', grid((80, 90), 1.935, [
        (40, 170), (40, 250), (50, 320), (60, 390), (90, 460), (140, 530), (200, 560), (270, 550), (320, 500),
        (350, 420), (380, 360), (430, 330), (440, 260), (430, 190), (400, 120), (330, 70), (200, 55), (90, 70),
        (60, 110)])),
    'timmy': ('TimmyNoBrakes2.jpg', [
        (174, 155), (165, 150), (164, 135), (166, 120), (171, 114), (170, 95), (172, 80), (177, 63), (186, 50),
        (196, 39), (210, 29), (225, 24), (240, 25), (255, 32), (270, 39), (282, 48), (291, 58), (296, 68), (299, 80),
        (299, 95), (297, 115), (296, 127), (303, 128), (305, 133), (302, 145), (298, 160), (292, 169), (287, 169),
        (283, 166), (278, 172), (275, 182), (271, 194), (265, 201), (255, 205), (235, 205), (215, 204), (203, 200),
        (192, 192), (184, 180), (178, 168)]),
    'ari': ('AriMatti3.webp', [
        (540, 520), (546, 470), (560, 435), (590, 405), (640, 385), (700, 377), (750, 383), (790, 397), (830, 420), (855, 450),
        (868, 490), (878, 520), (871, 545), (869, 600), (872, 640), (868, 680), (852, 722), (838, 725), (824, 760), (819, 795),
        (800, 820), (760, 838), (710, 844), (665, 837), (630, 817), (605, 790), (585, 755), (574, 720), (556, 720), (540, 690),
        (526, 660), (524, 625), (538, 608), (545, 600), (540, 560)]),
    'hans': ('HansKim4.jpg', [
        (178, 153), (170, 150), (163, 130), (162, 119), (168, 116), (166, 95), (163, 75), (166, 55), (174, 42), (188, 32),
        (205, 24), (225, 20), (243, 26), (257, 38), (268, 52), (273, 68), (273, 90), (270, 112), (273, 118), (271, 130),
        (266, 142), (262, 142), (261, 155), (256, 172), (249, 186), (240, 196), (228, 200), (218, 200), (206, 193), (196, 182),
        (187, 168), (181, 156)]),
    'jd': ('JDMcCann1.jpg', [
        (120, 110), (122, 95), (130, 85), (140, 75), (152, 63), (165, 57), (180, 50), (200, 46), (215, 48), (235, 53),
        (250, 60), (258, 68), (259, 82), (266, 95), (273, 112), (277, 130), (278, 160), (284, 163), (289, 172), (288, 185),
        (284, 200), (283, 225), (283, 245), (285, 262), (283, 285), (276, 302), (262, 313), (240, 320), (220, 320), (200, 316),
        (180, 308), (160, 295), (150, 280), (145, 262), (140, 240), (134, 215), (126, 212), (119, 198), (114, 183), (116, 178),
        (124, 178), (120, 150), (119, 130)]),
    'shane': ('ShaneGillis.jpg', [
        (154, 226), (153, 200), (155, 170), (160, 148), (171, 133), (184, 121), (201, 111), (216, 101), (232, 92), (250, 87),
        (268, 87), (284, 95), (298, 103), (311, 112), (320, 124), (331, 142), (341, 160), (345, 180), (345, 205), (345, 226),
        (351, 228), (355, 238), (354, 258), (350, 276), (345, 289), (340, 293), (337, 312), (330, 330), (322, 345), (310, 360),
        (295, 375), (280, 386), (262, 393), (248, 392), (232, 386), (215, 374), (200, 361), (187, 346), (177, 328), (171, 310),
        (167, 296), (158, 289), (151, 277), (146, 258), (145, 242), (149, 230)]),
    'heidi': ('HeidiRegina3.jpg', [
        (112, 226), (120, 220), (130, 212), (134, 205), (131, 195), (128, 185), (129, 172), (128, 163), (125, 155), (124, 147),
        (128, 138), (135, 132), (141, 129), (143, 118), (146, 108), (153, 101), (160, 94), (168, 87), (180, 83), (192, 81),
        (205, 81), (213, 86), (218, 92), (226, 102), (235, 108), (239, 116), (237, 123), (238, 130), (236, 138), (232, 141),
        (235, 150), (236, 162), (236, 175), (233, 188), (231, 200), (236, 206), (245, 208), (246, 218), (244, 228), (236, 233),
        (226, 229), (220, 218), (217, 208), (213, 209), (208, 218), (203, 228), (195, 236), (185, 241), (175, 241), (165, 237),
        (157, 230), (151, 221), (147, 211), (143, 215), (138, 222), (128, 227), (115, 229)]),
    'dmadness': ('DMadness3.jpg', grid((100, 0), 4, [
        (125, 440), (140, 380), (175, 320), (200, 285), (205, 240), (250, 200), (350, 183), (425, 205), (490, 250),
        (545, 290), (565, 350), (558, 395), (525, 410), (522, 470), (512, 540), (505, 610), (498, 660), (470, 700),
        (420, 728), (360, 738), (300, 720), (258, 680), (230, 620), (214, 560), (205, 505), (180, 470), (140, 462)])),
    'redban': ('Redban.png', [
        (22, 415), (28, 385), (45, 360), (70, 335), (105, 312), (146, 297), (146, 270), (150, 240), (170, 210), (200, 170),
        (225, 140), (260, 113), (300, 101), (350, 99), (400, 102), (460, 108), (500, 128), (550, 158), (600, 195), (620, 230),
        (635, 265), (640, 310), (638, 350), (645, 385), (664, 402), (673, 440), (676, 490), (670, 540), (655, 565), (625, 568),
        (614, 600), (612, 640), (600, 675), (575, 700), (540, 725), (500, 750), (460, 775), (430, 800), (390, 825), (350, 845),
        (310, 852), (280, 845), (255, 825), (240, 795), (220, 770), (203, 745), (190, 720), (170, 700), (162, 665), (162, 620),
        (158, 560), (155, 520), (153, 480), (150, 450), (60, 460), (35, 447)]),
}

# What the microphone (or a hand) hides. It is filled in from the skin around it.
HIDDEN = {
    'dedrick': [(80, 208), (118, 208), (130, 224), (146, 240), (148, 258), (138, 276), (112, 285), (80, 285)],
    'rogan': [(658, 322), (642, 326), (626, 338), (612, 358), (610, 378), (618, 395), (640, 425), (700, 425), (700, 322)],
    'frankie_1': [(240, 320), (239, 292), (248, 276), (262, 268), (282, 268), (296, 277), (304, 292), (306, 320)],
}
FILL_PASSES = 4000
ERODE = {'tony': 9, 'timmy': 3, 'jd': 3, 'shane': 3}
BRIGHTEN = {'fiona': 1.22, 'dedrick': 1.5, 'frankie_1': 1.5, 'frankie_2': 1.2, 'frankie_3': 1.15, 'pat': 1.1, 'timmy': .88, 'redban': 2.3, 'dmadness': 1.35}
FADE_BOTTOM = {'fiona': 40}  # photo pixels that fade out, so drawn hair can take over
UNPAINTED = {'fiona'}
# Skin tones for a black and white photo: shadows, middle, highlights.
COLOURED_IN = {'hans': ('#0d0a0b', '#b27a5c', '#ffe9d6')}
# Takes the red stage light off a face.
RELIGHT = {'ari': (.95, .08, .04, 6, .14, .9, .08, 8, .1, .12, .92, 8)}
FURY = (1.04, .05, 0, 6, 0, .88, .04, 4, 0, 0, .84, 4)


def fade_bottom(mask, bottom, pixels):
    ramp = Image.new('L', mask.size, 255)
    draw = ImageDraw.Draw(ramp)
    for row in range(pixels):
        draw.line([(0, bottom - row), (mask.width, bottom - row)], fill=round(255 * row / pixels))
    draw.rectangle([0, bottom, mask.width, mask.height], fill=0)
    return ImageChops.multiply(mask, ramp)


def face_mask(name, size):
    outline = FACES[name][1]
    mask = Image.new('L', size, 0)
    ImageDraw.Draw(mask).polygon(outline, fill=255)
    if name in ERODE:   # pull the edge in where the photo backdrop shows through
        mask = mask.filter(ImageFilter.MinFilter(ERODE[name]))
    mask = mask.filter(ImageFilter.GaussianBlur(1.2))
    if name in FADE_BOTTOM:
        mask = fade_bottom(mask, max(y for _, y in outline), FADE_BOTTOM[name])
    return mask


def polygon_mask(outline, size):
    mask = Image.new('L', size, 0)
    ImageDraw.Draw(mask).polygon(outline, fill=255)
    return np.array(mask) > 0


def fill_hidden(face, hidden, inside):
    """Spreads the visible skin smoothly across the hidden part of the head."""
    pixels = np.array(face, dtype=float)
    rows, columns = np.where(hidden & inside)
    nearby = (slice(max(rows.min() - 1, 0), rows.max() + 2), slice(max(columns.min() - 1, 0), columns.max() + 2))
    pixels[nearby] = spread_skin(pixels[nearby], hidden[nearby], inside[nearby])
    return Image.fromarray(pixels.round().astype('uint8'))


def spread_skin(pixels, hidden, inside):
    gap, known = hidden & inside, inside & ~hidden
    pixels = pixels.copy()
    pixels[gap] = pixels[known].mean(axis=0)
    weights = np.pad(inside, 1).astype(float)[..., None]
    neighbours = [(slice(0, -2), slice(1, -1)), (slice(2, None), slice(1, -1)),
                  (slice(1, -1), slice(0, -2)), (slice(1, -1), slice(2, None))]
    total = np.maximum(sum(weights[spot] for spot in neighbours), 1)
    for _ in range(FILL_PASSES):
        spread = np.pad(pixels, ((1, 1), (1, 1), (0, 0))) * weights
        pixels[gap] = (sum(spread[spot] for spot in neighbours) / total)[gap]
    return pixels


def cut_out(name):
    filename, outline = FACES[name]
    photo = Image.open(os.path.join(REFERENCE, filename)).convert('RGB')
    xs, ys = zip(*outline)
    box = (int(min(xs)) - PADDING, int(min(ys)) - PADDING, int(max(xs)) + PADDING, int(max(ys)) + PADDING)
    size = (round((box[2] - box[0]) * FACE_HEIGHT / (box[3] - box[1])), FACE_HEIGHT)
    face = photo.crop(box).resize(size, Image.LANCZOS)
    if name in HIDDEN:
        scale = FACE_HEIGHT / (box[3] - box[1])
        hidden, inside = (polygon_mask([((x - box[0]) * scale, (y - box[1]) * scale) for x, y in points], size)
                          for points in (HIDDEN[name], outline))
        face = fill_hidden(face, hidden, inside)
    face.putalpha(face_mask(name, photo.size).crop(box).resize(size, Image.LANCZOS))
    return face


def grade(face, name):
    colours = face.convert('RGB')
    if name in COLOURED_IN:
        colours = ImageOps.colorize(colours.convert('L'), *COLOURED_IN[name][::2], mid=COLOURED_IN[name][1])
    if name in RELIGHT:
        colours = colours.convert('RGB', RELIGHT[name])
    colours = ImageEnhance.Brightness(colours).enhance(BRIGHTEN.get(name, 1))
    colours = ImageEnhance.Contrast(colours).enhance(1.1)
    return ImageEnhance.Color(colours).enhance(1.12)


def paint(colours):
    """Flattens skin into patches of colour, like gouache."""
    smooth = colours.filter(ImageFilter.MedianFilter(5))
    return Image.blend(smooth, ImageOps.posterize(smooth, 3), .22)


def build_face(name):
    face = cut_out(name)
    colours = grade(face, name)
    if name not in UNPAINTED:
        colours = paint(colours)
    if name == 'rogan_rage':
        colours = colours.convert('RGB', FURY)
    save(name, colours, face)
    if name == 'pat':
        save('pat_skinwalker', drain(colours), face)


def drain(colours):
    """Pat's face with the life gone out of it."""
    return ImageEnhance.Contrast(ImageEnhance.Color(colours).enhance(.35)).enhance(1.25)


def save(name, colours, face):
    colours = colours.copy()
    colours.putalpha(face.getchannel('A'))
    colours.save(os.path.join(OUT, name + '.webp'), quality=88, method=6)
    print(name, colours.size)


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for face_name in FACES:
        build_face(face_name)
