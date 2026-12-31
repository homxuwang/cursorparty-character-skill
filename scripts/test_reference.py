"""Check that vector paths match the illustrated examples and re-import neutrally."""
import base64
from pathlib import Path
import tempfile
import unittest
from rig_input import guides

ROOT = Path(__file__).resolve().parents[1]


class ReferenceTests(unittest.TestCase):
    def test_guide_roundtrip(self):
        for base in ('fox', 'dino', 'sheep'):
            src = ROOT / 'assets' / (base + '-views.svg')
            self.assertEqual(guides(src, base), dict.fromkeys(('front','side','back'), [1.,1.]))
            with self.assertRaises(ValueError):
                guides(src, 'wrong')
            with tempfile.TemporaryDirectory() as tmp:
                out = Path(tmp) / 'edited.svg'
                a, b = src.read_text().split('id="measure-front"')
                before, rest = b.split(' rx="', 1)
                radius, after = rest.split('"', 1)
                out.write_text(a+'id="measure-front"'+before+' rx="'+str(float(radius)*1.1)+'"'+after)
                self.assertAlmostEqual(guides(out, base)['front'][0], 1.1)

    def test_render(self):
        from playwright.sync_api import sync_playwright
        with sync_playwright() as pw:
            browser = pw.chromium.launch(channel='chromium' if Path(pw.chromium.executable_path).exists() else 'chrome')
            page = browser.new_page()
            page.route('**/*',lambda route:route.abort())
            for base in ('fox', 'dino', 'sheep'):
                files = [ROOT/'assets'/(base+'-views.svg'), ROOT/'examples'/base/'views.png']
                urls = ['data:image/'+mime+';base64,'+base64.b64encode(p.read_bytes()).decode()
                        for mime,p in zip(['svg+xml','png'],files)]
                errors = page.evaluate("""async urls=>{
                  const pixels = await Promise.all(urls.map(async url=>{
                    const im=new Image();im.src=url;await im.decode()
                    const c=document.createElement('canvas');c.width=896;c.height=448
                    const g=c.getContext('2d')
                    g.drawImage(im,0,0)
                    return g.getImageData(0,0,896,448).data
                  }))
                  return Array.from({length:8},(_,i)=>{
                    let delta=0,total=0
                    for(let y=0;y<224;y++)for(let x=0;x<224;x++){
                      const k=4*((y+224*Math.floor(i/4))*896+x+224*(i%4))
                      const [a,b]=pixels.map(data=>data[k+3]/255)
                      total+=b
                      for(let j=0;j<3;j++)delta+=Math.abs(a*pixels[0][k+j]-b*pixels[1][k+j])
                    }
                    return delta/(total*3*255)
                  })
                }""",urls)
                print(base, 'max normalized color error', max(errors))
                self.assertLess(max(errors), .025)
            browser.close()


if __name__ == '__main__':
    unittest.main()
