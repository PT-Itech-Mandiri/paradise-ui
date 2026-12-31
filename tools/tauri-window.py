# tauri-window.py <program> <folder>: opens a built Tauri app in a screen of its own (Xvfb), looks at it and presses its
# buttons. Linux only, without a window manager: so no maximise here. It needs Xvfb, ffmpeg, libX11 and libXtst.
import ctypes, os, shutil, subprocess, sys, tempfile, time

program, out = sys.argv[1:3]
os.makedirs(out, exist_ok=True)
SCREEN = ":97"
home = tempfile.mkdtemp(prefix="paradise-window-")
env = {**os.environ, "DISPLAY": SCREEN, "GDK_BACKEND": "x11", "LIBGL_ALWAYS_SOFTWARE": "1", "WEBKIT_DISABLE_DMABUF_RENDERER": "1",
       "XDG_DATA_HOME": f"{home}/data", "XDG_CONFIG_HOME": f"{home}/config", "XDG_CACHE_HOME": f"{home}/cache", "NO_AT_BRIDGE": "1"}
env.pop("WAYLAND_DISPLAY", None)
screen = subprocess.Popen(["Xvfb", SCREEN, "-screen", "0", "1280x800x24", "-nolisten", "tcp"], stderr=subprocess.DEVNULL)
time.sleep(1)
x11, xtst = ctypes.CDLL("libX11.so.6"), ctypes.CDLL("libXtst.so.6")
x11.XOpenDisplay.restype = ctypes.c_void_p
display = ctypes.c_void_p(x11.XOpenDisplay(SCREEN.encode()))
bad = 0

def said(what, ok, more=""):
    global bad
    bad += not ok
    print("ok  " if ok else "BAD ", what, more, flush=True)
def picture(name):
    file = f"{out}/{name}.png"
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "x11grab", "-video_size", "1280x800", "-i", SCREEN, "-frames:v", "1", "-update", "1", file], check=True)
    return subprocess.run(["ffmpeg", "-loglevel", "error", "-i", file, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE).stdout
def press(x, y):
    xtst.XTestFakeMotionEvent(display, -1, x, y, 0)
    x11.XFlush(display); time.sleep(0.25)
    for down in (1, 0):
        xtst.XTestFakeButtonEvent(display, 1, down, 0)
        x11.XFlush(display); time.sleep(0.08)
def dot(raw, x, y):
    i = (y * 1280 + x) * 3
    return tuple(raw[i:i + 3])
def start(**more):
    p = subprocess.Popen([program], env={**env, **more}, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
    for _ in range(40):
        time.sleep(0.5)
        raw = picture("wait")
        if len(set(raw[i:i + 3] for i in range(0, len(raw), 9973 * 3))) > 4:
            break
    time.sleep(1.5)
    return p
try:
    for mode, more in (("light", {"GTK_THEME": "Adwaita"}), ("dark", {"GTK_THEME": "Adwaita:dark"})):
        t = time.time()
        p = start(**more)
        raw = picture(f"linux-window-{mode}")
        # The window stands in the middle: 1080 by 720 on a screen of 1280 by 800.
        ground = dot(raw, 700, 45)
        said(f"{mode}: opens with the ground of its style", (sum(ground) > 600) == (mode == "light") and sum(ground) != 0, f"{ground} after {time.time() - t:.1f} s")
        press(1010, 145)
        time.sleep(0.8)
        now = picture(f"linux-window-{mode}-press")
        said(f"{mode}: a press changes the page", now != raw)
        # Close is the last button of the bar.
        press(1158, 58)
        try:
            p.wait(5)
        except subprocess.TimeoutExpired:
            pass
        said(f"{mode}: Close ends the app", p.poll() == 0, str(p.poll()))
        if p.poll() is None:
            p.kill()
        print("     it said:", (p.stdout.read() or "nothing")[-600:].strip())
finally:
    screen.terminate()
    os.path.exists(f"{out}/wait.png") and os.remove(f"{out}/wait.png")
    shutil.rmtree(home, ignore_errors=True)
print(f"{bad} bad" if bad else "all good")
sys.exit(bool(bad))
