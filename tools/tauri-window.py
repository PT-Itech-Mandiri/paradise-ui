# tauri-window.py <program> <folder> [tray]: opens a built Tauri app in a screen of its own (Xvfb), looks at it and presses its
# buttons. Linux only, without a window manager: so no maximise here. It needs Xvfb, libX11 and libXtst.
import ctypes, os, shutil, struct, subprocess, sys, tempfile, time, zlib

program, out = sys.argv[1:3]
tray = sys.argv[3:] == ["tray"]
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
x11.XGetImage.restype = ctypes.c_void_p
x11.XGetImage.argtypes = [ctypes.c_void_p, ctypes.c_ulong, ctypes.c_int, ctypes.c_int, ctypes.c_uint, ctypes.c_uint, ctypes.c_ulong, ctypes.c_int]
x11.XDefaultRootWindow.restype = ctypes.c_ulong
display = ctypes.c_void_p(x11.XOpenDisplay(SCREEN.encode()))
bad = 0

def said(what, ok, more=""):
    global bad
    bad += not ok
    print("ok  " if ok else "BAD ", what, more, flush=True)
def picture(name):
    """The whole screen as RGB, and as a PNG in the folder."""
    x11.XSync(display, 0)
    at = x11.XGetImage(display, x11.XDefaultRootWindow(display), 0, 0, 1280, 800, 2 ** 32 - 1, 2)
    raw = ctypes.string_at(ctypes.cast(at + 16, ctypes.POINTER(ctypes.c_void_p))[0], 1280 * 800 * 4)
    x11.XDestroyImage(ctypes.c_void_p(at))
    rgb = bytearray(1280 * 800 * 3)
    rgb[0::3], rgb[1::3], rgb[2::3] = raw[2::4], raw[1::4], raw[0::4]
    part = lambda kind, data: struct.pack(">I", len(data)) + kind + data + struct.pack(">I", zlib.crc32(kind + data))
    lines = b"".join(b"\0" + rgb[y * 3840:(y + 1) * 3840] for y in range(800))
    with open(f"{out}/{name}.png", "wb") as f:
        f.write(b"\x89PNG\r\n\x1a\n" + part(b"IHDR", struct.pack(">IIBBBBB", 1280, 800, 8, 2, 0, 0, 0)) + part(b"IDAT", zlib.compress(lines, 6)) + part(b"IEND", b""))
    return bytes(rgb)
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
        # "New order". Behind its dialog the page turns darker, which shows most on the chosen line of the menu.
        press(1088, 199)
        time.sleep(1)
        now = picture(f"linux-window-{mode}-dialog")
        said(f"{mode}: New order opens its dialog", sum(dot(now, 300, 170)) < sum(dot(raw, 300, 170)) * 0.8, f"{dot(raw, 300, 170)} {dot(now, 300, 170)}")
        # Close is the last button of the bar, and it works while the dialog is open.
        press(1158, 58)
        try:
            p.wait(4)
        except subprocess.TimeoutExpired:
            pass
        if tray:
            gone = dot(picture(f"linux-window-{mode}-tray"), 300, 170)
            said(f"{mode}: Close hides the window and the app goes on", p.poll() is None and gone == (0, 0, 0), f"{p.poll()} {gone}")
        else:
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
