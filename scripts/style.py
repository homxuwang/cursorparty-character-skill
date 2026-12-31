"""Automated visual checks for v1 rig builds. Human review covers identity and motion."""
import json
from pathlib import Path
from PIL import Image, ImageColor

STANDARD = json.loads((Path(__file__).resolve().parents[1]/'standards/v1.json').read_text())


def require(ok, reason):
    if not ok:
        raise ValueError('CursorParty style v1: '+reason)


def sheet(file, cols, count):
    with Image.open(file) as im:
        size = im.width // cols
        require(size*cols == im.width and im.height*cols == size*count, file.name+' grid')
        unique = set()
        for i in range(count):
            x,y = (i%cols)*size, (i//cols)*size
            tile = im.crop((x,y,x+size,y+size)).convert('RGBA')
            box = tile.getchannel('A').getbbox()
            require(box and min(box)>0 and max(box)<size, f'{file.name} view {i+1} empty or clipped')
            unique.add(tile.tobytes())
        require(len(unique)==count, file.name+' repeated views')


def verify(folder, spec, rows):
    s = STANDARD
    base = spec['base']
    if base not in s['species']:
        return
    with Image.open(folder/'card.png') as card:
        left,top,right,bottom = card.getchannel('A').getbbox()
        lo,hi = s['card_extent']
        require(lo<=max(right-left,bottom-top)<=hi, 'card scale')
        lo,hi = s['card_bottom']
        require(lo<=bottom<=hi, 'ground alignment')
        colors = card.getcolors(card.width*card.height)
    def hits(color):
        target = ImageColor.getrgb(color)
        return sum(n for n,p in colors if p[3]>=245 and max(abs(a-b) for a,b in zip(p,target))<=4)
    require(hits(s['sticker'])>=s['min_sticker_pixels'], 'light outline missing')
    for key in s['anchors'][base]:
        require(hits(spec['colors'][key])>=8, 'missing '+key+' on card')
    if rows:
        require(len(rows)==s['action_rows'] and min(rows)>=s['min_distinct_frames'], 'motion coverage')
    sheet(folder/'views.png',4,s['view_count'])
    sheet(folder/'angles.png',6,s['direction_count'])
