# app-window.py <program> <folder>: works in the app that `paradise-ui new --framework gpui` made, in a screen of its own.
# On Linux without a graphics card: VK_ICD_FILENAMES=/usr/share/vulkan/icd.d/lvp_icd.json
import subprocess, sys, time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parents[2] / "tools"))
from screen import Screen

program, out = sys.argv[1:3]
with Screen(out, 95, desktop=True) as s:
    t = time.time()
    p = s.start(program)
    raw = s.picture("app")
    # The window stands in the middle: 1080 by 720 on a screen of 1280 by 800. The places are those of the roomy density.
    s.said("opens", sum(s.dot(raw, 700, 750)) > 600, f"{s.dot(raw, 700, 750)} after {time.time() - t:.1f} s")
    line = lambda raw: raw[434 * 1280 * 3:435 * 1280 * 3]  # the first line of the table
    # The arrow on, at the end of the foot of the table. From there the keys go back to the last number, page 5.
    s.press(1110, 706)
    time.sleep(1)
    two = s.picture("app-page-2")
    s.said("the arrow under the table goes to page 2", line(two) != line(raw))
    for one in ("Left", "Return"):
        s.key(one)
    time.sleep(1)
    five = s.picture("app-page-5")
    s.said("left and Enter go to page 5", line(five) not in (line(two), line(raw)))
    s.press(1086, 190)
    time.sleep(1)
    now = s.picture("app-dialog")
    s.said("New order opens its dialog", sum(s.dot(now, 700, 750)) < sum(s.dot(raw, 700, 750)) * 0.8, str(s.dot(now, 700, 750)))
    # The keys are in the first field already.
    for one in (*"acme", "Return"):
        s.key(one)
    time.sleep(1.2)
    now = s.picture("app-saved")
    s.said("Enter saves it and closes the dialog", s.dot(now, 700, 750) == s.dot(raw, 700, 750) and line(now) != line(raw), str(s.dot(now, 700, 750)))
    # The second line of the menu.
    s.press(170, 214)
    time.sleep(0.8)
    now = s.picture("app-look")
    s.said("Look is another page", now != raw and p.poll() is None, str(p.poll()))
    # The moon at the end of the bar of the page.
    s.press(1134, 107)
    time.sleep(1)
    s.said("it turns dark while it runs", 0 < sum(s.dot(s.picture("app-dark"), 700, 750)) < 200)
    # Close stands at the end of the title bar, which the app draws itself.
    s.press(1160, 57)
    try:
        p.wait(4)
    except subprocess.TimeoutExpired:
        p.kill()
    s.said("Close ends it", p.poll() == 0, str(p.poll()))
    print("     it said:", (p.stdout.read() or "nothing")[-600:].strip())
print(f"{s.bad} bad" if s.bad else "all good")
sys.exit(bool(s.bad))
