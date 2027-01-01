# tauri-window.py <program> <folder> [tray] [plain]: opens a built Tauri app in a screen of its own, looks at it and presses its buttons.
# There is no window manager on that screen: so no maximise here. `tray` is an app built with that feature, `plain` one without React.
import subprocess, sys, time
from screen import Screen

program, out = sys.argv[1:3]
tray, plain = "tray" in sys.argv[3:], "plain" in sys.argv[3:]
with Screen(out) as s:
    s.env.update(GDK_BACKEND="x11", LIBGL_ALWAYS_SOFTWARE="1", WEBKIT_DISABLE_DMABUF_RENDERER="1")
    for mode, more in (("light", {"GTK_THEME": "Adwaita"}), ("dark", {"GTK_THEME": "Adwaita:dark"})):
        t = time.time()
        p = s.start(program, **more)
        raw = s.picture(f"linux-window-{mode}")
        # The window stands in the middle: 1080 by 720 on a screen of 1280 by 800.
        ground = s.dot(raw, 700, 45)
        s.said(f"{mode}: opens with the ground of its style", (sum(ground) > 600) == (mode == "light") and sum(ground) != 0, f"{ground} after {time.time() - t:.1f} s")
        # "New order". Behind its dialog the page turns darker, which shows most on the chosen line of the menu.
        s.press(*((1097, 208) if plain else (1088, 199)))
        time.sleep(1)
        now = s.picture(f"linux-window-{mode}-dialog")
        # Without React there is no menu: there the button itself turns darker.
        x, y = (1040, 215) if plain else (300, 170)
        s.said(f"{mode}: New order opens its dialog", sum(s.dot(now, x, y)) < sum(s.dot(raw, x, y)) * 0.8, f"{s.dot(raw, x, y)} {s.dot(now, x, y)}")
        # Along its left side the dialog has one colour, so that is how high it is.
        high = sum(s.dot(now, 396, y) == s.dot(now, 396, 400) for y in range(s.HIGH))
        s.said(f"{mode}: the dialog is high enough for its fields", 260 < high < 600, f"{high} pixels")
        # Close is the last button of the bar. It works while the dialog is open, unless that is the browser's own.
        if plain:
            s.key("Escape")
            time.sleep(0.5)
        s.press(1158, 58)
        try:
            p.wait(4)
        except subprocess.TimeoutExpired:
            pass
        if tray:
            gone = s.dot(s.picture(f"linux-window-{mode}-tray"), 300, 170)
            s.said(f"{mode}: Close hides the window and the app goes on", p.poll() is None and gone == (0, 0, 0), f"{p.poll()} {gone}")
        else:
            s.said(f"{mode}: Close ends the app", p.poll() == 0, str(p.poll()))
        if p.poll() is None:
            p.kill()
        print("     it said:", (p.stdout.read() or "nothing")[-600:].strip())
print(f"{s.bad} bad" if s.bad else "all good")
sys.exit(bool(s.bad))
