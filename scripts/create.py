"""Compile artwork into a CursorParty v1 community skin. Python 3.9+, Playwright, Pillow."""
import argparse, base64, io, json, os, shutil, struct, subprocess, tempfile, zlib
from pathlib import Path
from PIL import Image
from cursorparty import pack

HERE=Path(__file__).resolve().parent

def check(path):
    if path.stat().st_size>12*1024*1024: raise ValueError("Over 12 MiB")
    raw=path.read_bytes()
    if len(raw)<32: raise ValueError('Truncated header')
    magic,slot,a,b,c,n=struct.unpack_from('<8s5I',raw)
    if magic not in (b'CYIP0001',b'CPTY0001') or slot or len(raw)!=32+a+b+c+n:
        raise ValueError('Expected a v1 community file with exact section lengths')
    if not a or a>1048576 or b>262144 or n>65536: raise ValueError('Invalid section size')
    if zlib.crc32(raw[:-4])!=struct.unpack('<I',raw[-4:])[0]: raise ValueError('CRC mismatch')
    name=raw[28+a+b+c:-4].decode('utf8').split('\n')[0]
    if not name.strip() or not name.isprintable() or sum(1 if ch.isascii() else 2 for ch in name)>10:
        raise ValueError('Invalid display name')
    pos=28
    unique=[]
    for k,length,sz in [('card',a,(224,224)),('pointer',b,(96,96)),('atlas',c,(2688,4480))]:
        if not length: continue
        buf=raw[pos:pos+length];pos+=length
        with Image.open(io.BytesIO(buf)) as im:
            if im.format!='PNG' or im.size!=sz or getattr(im,'n_frames',1)!=1: raise ValueError(k+' invalid PNG')
            im.verify()
        im=Image.open(io.BytesIO(buf)).convert('RGBA')
        for y in range(20 if k=='atlas' else 1):
            frames=set()
            for x in range(12 if k=='atlas' else 1):
                cell=im if k!='atlas' else im.crop((224*x,224*y,224*x+224,224*y+224))
                alpha=cell.getchannel('A');box=alpha.getbbox()
                if not box or alpha.getextrema()[0]>0: raise ValueError(f'{k} row {y+1}, column {x+1}: empty or opaque')
                if k=='atlas': frames.add(zlib.crc32(cell.tobytes()))
            if k=='atlas':unique.append(len(frames))
    print(json.dumps(dict(name=name,bytes=len(raw),pointer=bool(b),unique_per_row=unique),ensure_ascii=False))
    return unique

def native(project,path):
    with tempfile.TemporaryDirectory() as temp:
        root=Path(temp);out=root/'animals';out.mkdir()
        exe=root/'reader'
        subprocess.run(['clang++','-std=c++20','-I'+str(project.resolve()/'src'),'-framework','Foundation',
            '-framework','ImageIO','-framework','CoreGraphics',str(HERE/'import_test.mm'),'-o',str(exe)],check=True)
        subprocess.run([str(exe),str(out),str(path.resolve())],check=True)

def render(args):
    from playwright.sync_api import sync_playwright
    spec=json.loads(args.spec.read_text(encoding='utf8'))
    if not isinstance(spec,dict) or not isinstance(spec.get('name'),str):raise ValueError('Set name in spec')
    mode='rig' if args.studio else 'custom' if args.draw else 'sheets'
    poses=None
    if (args.reference or args.party) and not args.studio:
        raise ValueError('--reference and --party require the original --studio renderer')
    if args.reference:
        from rig_input import guides
        spec['guides']=guides(args.reference,spec['base'])
    if args.party:
        from rig_input import sample
        poses=sample(args.party)
    images={}
    def add(k,p):
        if p.stat().st_size>32*1024*1024 or p.read_bytes()[:8]!=b'\x89PNG\r\n\x1a\n':raise ValueError(str(p)+' expected PNG')
        images[k]='data:image/png;base64,'+base64.b64encode(p.read_bytes()).decode()
    if args.sheets:
        add('hero',args.sheets/'hero.png')
        if not args.static:
            for i in range(1,6):add('sheet'+str(i),args.sheets/f'sheet{i}.png')
        if not args.token and (args.sheets/'token.png').exists():args.token=args.sheets/'token.png'
    if args.token:add('token',args.token)
    out=args.out
    if out.exists() and any(out.iterdir()):raise ValueError('Use a fresh output directory')
    with sync_playwright() as pw:
        opts={'channel':'chromium'} if Path(pw.chromium.executable_path).exists() else {'channel':'chrome'}
        browser=pw.chromium.launch(**opts)
        page=browser.new_page()
        page.route('**/*',lambda route:route.abort())
        def script(file):page.add_script_tag(content=file.read_text(encoding='utf8'))
        if args.studio:
            for file in ['runtime/lib/pose','runtime/lib/rig','runtime/lib/clips','runtime/lib/dog',
                    'runtime/lib/hamster','runtime/lib/rabbit','runtime/animals/cats','runtime/animals/spiders',
                    'runtime/animals/mouse','dino','creator','star']:
                script(args.studio/(file+'.js'))
            script(HERE/'reference.js')
            if spec.get('base')=='sheep':script(HERE.parent/'assets/sheep.js')
        if args.draw:script(args.draw)
        if args.hooks:
            if not args.studio:raise ValueError('--hooks requires --studio')
            script(args.hooks)
        result=page.evaluate((HERE/'atlas.js').read_text(encoding='utf8'),
            dict(config=spec,poses=poses,mode=mode,images=images,staticOnly=args.static,pixel=args.pixel))
        browser.close()
    with tempfile.TemporaryDirectory() as temp:
        w=Path(temp)
        for k in ('card','pointer','preview','atlas','views','angles'):
            if result.get(k):(w/(k+'.png')).write_bytes(base64.b64decode(result[k]))
        if result.get('svg'):(w/'views.svg').write_text(result['svg'],encoding='utf8')
        (w/'design.json').write_text(json.dumps(result['spec'],ensure_ascii=False,indent=2),encoding='utf8')
        target=w/'character.cursorparty'
        target.write_bytes(pack(spec['name'],w/'card.png',w/'pointer.png',None if args.static else w/'atlas.png',args.credit))
        rows=check(target)
        if args.studio:
            from style import verify
            verify(w,result['spec'],rows)
        if rows and min(rows)<2:raise ValueError('Static rows in animated output: '+str([i+1 for i,n in enumerate(rows) if n<2]))
        out.mkdir(parents=True,exist_ok=True)
        for p in w.iterdir():shutil.copyfile(p,out/p.name)
    return out/target.name

def main():
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--check',type=Path)
    cli.add_argument('--native',type=Path,help='CursorParty repo on macOS for isolated C++ import test')
    cli.add_argument('--spec',type=Path)
    cli.add_argument('--out',type=Path)
    sources=cli.add_mutually_exclusive_group()
    for option in ('studio','draw','sheets'):sources.add_argument('--'+option,type=Path)
    cli.add_argument('--party',type=Path,help='Native CursorParty clip source for --studio')
    cli.add_argument('--reference',type=Path,help='Calibrated views.svg for --studio')
    cli.add_argument('--token',type=Path)
    cli.add_argument('--hooks',type=Path)
    cli.add_argument('--credit',default='')
    cli.add_argument('--static',action='store_true')
    cli.add_argument('--pixel',action='store_true')
    a=cli.parse_args()
    if a.check:
        path=a.check;check(path)
    else:
        if not a.spec or not a.out or not (a.studio or a.draw or a.sheets):cli.error('need --spec FILE --out DIR and one source')
        path=render(a)
    if a.native:native(a.native,path)
    print(path)
if __name__=='__main__':main()
