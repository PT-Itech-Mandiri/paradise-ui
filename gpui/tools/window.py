# window.py <program> <folder>: opens the built gallery in a screen of its own, types in it and turns it dark.
# On Linux without a graphics card: VK_ICD_FILENAMES=/usr/share/vulkan/icd.d/lvp_icd.json
import sys, time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parents[2] / "tools"))
from screen import Screen

program, out = sys.argv[1:3]
with Screen(out, 96) as s:
    t = time.time()
    p = s.start(program)
    raw = s.picture("window-light")
    # The window stands in the middle: 1180 by 720 on a screen of 1280 by 800.
    ground = s.dot(raw, 60, 740)
    s.said("opens with the ground of its style", sum(ground) > 600, f"{ground} after {time.time() - t:.1f} s")
    s.press(300, 240)
    for one in "acme":
        s.key(one)
    time.sleep(0.8)
    now = s.picture("window-typed")
    field = lambda raw: raw[230 * 1280 * 3:250 * 1280 * 3]
    s.said("the field takes the keys", field(now) != field(raw))
    # "Dark" is the last button of the bar.
    s.press(1172, 76)
    time.sleep(1)
    dark = s.dot(s.picture("window-dark"), 60, 740)
    s.said("the look changes while it runs", 0 < sum(dark) < 200, str(dark))
    s.said("it still runs", p.poll() is None, str(p.poll()))
    if p.poll() is None:
        print("     memory:", next(l for l in open(f"/proc/{p.pid}/status") if l.startswith("VmRSS")).split(":")[1].strip())
        p.kill()
    print("     it said:", (p.stdout.read() or "nothing")[-600:].strip())
print(f"{s.bad} bad" if s.bad else "all good")
sys.exit(bool(s.bad))
