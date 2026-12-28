# gifs.py <films.json> <folder>: draws what gifs.mjs wrote down as GIFs, each with the colours it needs and no dots in between. It needs Pillow.
import json, os, sys
from multiprocessing import Pool
from PIL import Image, ImageChops, ImageDraw, ImageFont
src, folder = sys.argv[1], sys.argv[2]
BACK, BOX, EDGE, TEXT, FAINT = '#191919', '#2b2b2b', '#3a3a3a', '#d6d3cc', '#8d8a84'
SMOOTH = 4  # Letters and round corners are drawn this much larger and then made smaller.
font = lambda size: ImageFont.load_default(size)

def rounded(im, box, radius, fill, outline=None, width=0):
    x0, y0, x1, y1 = (round(v) for v in box)
    big = Image.new('L', ((x1 - x0) * SMOOTH, (y1 - y0) * SMOOTH))
    ImageDraw.Draw(big).rounded_rectangle([0, 0, big.width - 1, big.height - 1], radius * SMOOTH, fill=255)
    im.paste(Image.new('RGB', (x1 - x0, y1 - y0), outline or fill), (x0, y0), big.resize((x1 - x0, y1 - y0), Image.LANCZOS))
    if outline: rounded(im, (x0 + width, y0 + width, x1 - width, y1 - width), radius - width, fill)

def parts(d, film, frame, left, top):
    k = film['scale']
    for x, y, w, h, c in frame['parts']:
        a, b = left + round((x - film['from']) * k), top + round(y * k)
        a2, b2 = left + round((x - film['from'] + w) * k) - 1, top + round((y + h) * k) - 1
        if a2 >= a and b2 >= b: d.rectangle([a, b, a2, b2], fill=c)

def tile(film):
    k, f = film['scale'], film['floor']
    w, top, h = film['wide'] * k, 6 * k, film['high'] * k
    base = Image.new('RGB', (w, top + h + (3 * k if f else 0)), BACK)
    d = ImageDraw.Draw(base)
    # What he stands on is the top edge of the message box.
    if f: d.rectangle([0, top + h, w, base.height], fill=BOX); d.rectangle([0, top + h, w, top + h + 1], fill=EDGE)
    for x, y, text in film['labels']: d.text((x * k, top + y * k), text, font=font(22), fill=TEXT, anchor='mm')
    def draw(frame):
        im = base.copy(); parts(ImageDraw.Draw(im), film, frame, 0, top); return im
    return draw

def app(film):
    k = film['scale']; W, top = 1200, 8 * k; floor = top + film['high'] * k
    base = Image.new('RGB', (W, floor + 128), BACK)
    rounded(base, (24, floor, W - 24, floor + 100), 28, BOX, EDGE, 2)
    d = ImageDraw.Draw(base)
    d.text((60, floor + 50), 'Type a message', font=font(30), fill=FAINT, anchor='lm')
    rounded(base, (W - 100, floor + 26, W - 52, floor + 74), 24, film['accent'])
    d.line([(W - 76, floor + 62), (W - 76, floor + 40)], fill='#ffffff', width=4); d.line([(W - 86, floor + 49), (W - 76, floor + 39), (W - 66, floor + 49)], fill='#ffffff', width=4, joint='curve')
    left = W - 60 - film['wide'] * k
    def draw(frame):
        im = base.copy(); d = ImageDraw.Draw(im)
        if frame.get('status'):
            on = frame['at'] // 6 % 3
            for i in range(3): d.ellipse([60 + i * 16, floor - 44, 68 + i * 16, floor - 36], fill=film['accent'] if i == on else EDGE)
            d.text((120, floor - 40), frame['status'], font=font(28), fill=FAINT, anchor='lm')
        parts(d, film, frame, left, top); return im
    return draw

def terminal(film):
    k = film['scale']; W, bar, top = 1100, 44, 110; floor = top + film['high'] * k
    base = Image.new('RGB', (W, floor + 130), '#111111'); d = ImageDraw.Draw(base)
    d.rectangle([0, 0, W, bar], fill='#262626')
    for i in range(3): rounded(base, (20 + i * 26, 15, 34 + i * 26, 29), 7, '#555555')
    d.text((W / 2, bar / 2), 'claude', font=font(20), fill=FAINT, anchor='mm')
    for y in (floor, floor + 60): d.line([(16, y), (W - 16, y)], fill='#666666', width=2)
    d.line([(24, floor + 22), (32, floor + 30), (24, floor + 38)], fill=TEXT, width=3); d.rectangle([46, floor + 17, 58, floor + 43], fill=TEXT)
    d.text((24, floor + 92), '? for shortcuts', font=font(20), fill=FAINT, anchor='lm')
    left = W - 24 - film['wide'] * k
    def draw(frame):
        im = base.copy(); d = ImageDraw.Draw(im)
        if frame.get('status'): d.text((24, floor - 40), frame['status'], font=font(24), fill=film['accent'], anchor='lm')
        parts(d, film, frame, left, top); return im
    return draw

# The number of each dot's colour, as something that can be reckoned with.
numbers = lambda im: Image.frombytes('L', im.size, im.tobytes())

def save(film):
    draw = {'tile': tile, 'app': app, 'terminal': terminal}[film['look']](film)
    pictures = []
    for frame in film['frames']:
        im = draw(frame)
        if pictures and pictures[-1][0].tobytes() == im.tobytes(): pictures[-1][1] += 1
        else: pictures.append([im, 1])
    colours = {}
    for im, _ in pictures:
        for n, c in im.getcolors(1 << 24): colours[c] = colours.get(c, 0) + n
    # 256 is all a GIF has, one of them for whatever stays as it was. Only the edges of letters may ask for more: those take the nearest.
    kept = sorted(colours, key=colours.get, reverse=True)[:255]
    palette = Image.new('P', (1, 1)); palette.putpalette(sum((list(c) for c in kept), []) + list(kept[0]) * (256 - len(kept)))
    exact = [im.quantize(palette=palette, dither=Image.Dither.NONE) for im, _ in pictures]
    frames = exact[:1]
    for before, im in zip(exact, exact[1:]):
        same = ImageChops.difference(numbers(before), numbers(im)).point(lambda v: 255 if v == 0 else 0)
        frames.append(im.copy()); frames[-1].paste(255, mask=same)
    # A GIF counts in hundredths of a second, so what is rounded off one is given to the next.
    at, times = 0, []
    for _, n in pictures: times.append(10 * (round((at + n) * 100 / film['fps']) - round(at * 100 / film['fps']))); at += n
    path = os.path.join(folder, film['name'] + '.gif')
    frames[0].save(path, save_all=True, append_images=frames[1:], duration=times, loop=0, optimize=False, disposal=1, transparency=255)
    # What anyone sees is what was drawn: every picture of it, and for as long.
    with Image.open(path) as gif:
        shown = []
        for i in range(gif.n_frames): gif.seek(i); shown.append((gif.convert('RGB').tobytes(), gif.info['duration']))
    if shown != [(im.convert('RGB').tobytes(), time) for im, time in zip(exact, times)]: raise SystemExit(path + ' came out wrong')
    return f"{film['name']:16}{frames[0].width}x{frames[0].height}  {sum(times) / 1000:.1f}s  {len(frames)} pictures  {os.path.getsize(path) // 1024} kB"

os.makedirs(folder, exist_ok=True)
if __name__ == '__main__':
    # The longest first, half as many at once as the computer has cores, so that it stays usable.
    films = sorted(json.load(open(src)), key=lambda film: -film['wide'] * film['high'] * len(film['frames']))
    with Pool(max(1, (os.cpu_count() or 2) // 2)) as pool:
        for line in pool.imap(save, films, chunksize=1): print(line)
