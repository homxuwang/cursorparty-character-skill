"""Open CursorParty community skin packer, Python 3.9+. No third-party packages."""
import argparse
from pathlib import Path
import struct
import zlib

def image(path,w,h):
    if path is None:
        return b""
    data=path.read_bytes()
    if (data[:8]!=b"\x89PNG\r\n\x1a\n" or data[12:16]!=b"IHDR" or
        data[16:24]!=struct.pack(">II",w,h)):
        raise ValueError(f"{path}: expected a {w}x{h} PNG")
    return data

def pack(name,card,pointer=None,atlas=None,credit=""):
    if (not name.strip() or not name.isprintable() or
        sum(1 if c.isascii() else 2 for c in name)>10):
        raise ValueError("Name must fit 10 ASCII or 5 non-ASCII characters")
    fields=(image(card,224,224),image(pointer,96,96),image(atlas,2688,4480),
            (name+"\n"+credit).encode("utf-8"))
    sizes=list(map(len,fields))
    if sizes[0]>1048576 or sizes[1]>262144 or sizes[3]>65536 or sum(sizes)+32>12582912:
        raise ValueError("Package exceeds the size limits in FORMAT.md")
    body=struct.pack("<8s5I",b"CYIP0001",0,*sizes)+b"".join(fields)
    return body+struct.pack("<I",zlib.crc32(body))

if __name__=="__main__":
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument("name")
    cli.add_argument("card",type=Path)
    cli.add_argument("--pointer",type=Path)
    cli.add_argument("--atlas",type=Path)
    cli.add_argument("--credit",default="")
    cli.add_argument("-o","--output",type=Path,required=True)
    a=cli.parse_args()
    if a.output.suffix.lower() not in (".cursorparty", ".cursoryip"):
        cli.error("Output must end in .cursorparty (or .cursoryip)")
    try:
        data=pack(a.name,a.card,a.pointer,a.atlas,a.credit)
        with a.output.open("xb") as f:
            f.write(data)
    except (ValueError,OSError) as e:
        cli.error(str(e))
    print(a.output)
