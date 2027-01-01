# fonts.py: the font files of the crate, cut from the variable fonts of google/fonts (all SIL OFL 1.1, no reserved names).
# uv run --with fonttools ui/gpui/tools/fonts.py
# GPUI picks a face by its weight on Linux, so every weight is its own file. Latin and Latin Extended are in, with the
# signs an interface needs.
from pathlib import Path
from urllib.parse import quote
from urllib.request import urlopen
import io

from fontTools.subset import Options, Subsetter
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

REF = "main"
BASE = f"https://raw.githubusercontent.com/google/fonts/{REF}/ofl"
OUT = Path(__file__).resolve().parents[1] / "assets/fonts"
FONTS = {
    "PlusJakartaSans": ("plusjakartasans", "PlusJakartaSans[wght].ttf", {}, [400, 500, 600, 700, 800]),
    "Archivo": ("archivo", "Archivo[wdth,wght].ttf", {"wdth": 100}, [500, 600, 700, 800]),
    "GeistMono": ("geistmono", "GeistMono[wght].ttf", {}, [400, 500, 700]),
}
KEEP = [*range(0x20, 0x250), 0x2BC, 0x2C6, 0x2DA, 0x2DC, *range(0x1E00, 0x1F00), *range(0x2010, 0x2028), 0x202F, 0x2032, 0x2033,
        0x2039, 0x203A, 0x2044, 0x20AC, 0x2122, 0x2190, 0x2191, 0x2192, 0x2193, 0x2212, 0x2248, 0x2260, 0x2264, 0x2265]
OUT.mkdir(parents=True, exist_ok=True)
for name, (folder, file, fixed, weights) in FONTS.items():
    data = urlopen(f"{BASE}/{folder}/{quote(file)}").read()
    (OUT / f"{name}-OFL.txt").write_bytes(urlopen(f"{BASE}/{folder}/OFL.txt").read())
    for w in weights:
        font = instantiateVariableFont(TTFont(io.BytesIO(data)), {**fixed, "wght": w}, updateFontNames=True)
        o = Options(layout_features=["*"], name_IDs=["*"], notdef_outline=True, hinting=False)
        s = Subsetter(o)
        s.populate(unicodes=KEEP)
        s.subset(font)
        font.save(OUT / f"{name}-{w}.ttf")
        n = font["name"]
        print(name, w, font["OS/2"].usWeightClass, n.getDebugName(16) or n.getDebugName(1), (OUT / f"{name}-{w}.ttf").stat().st_size)
