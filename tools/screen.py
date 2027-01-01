"""A screen of its own for a check of a real window: Xvfb, read through XGetImage and pressed through XTest. Linux only and
without a window manager. It needs Xvfb, libX11 and libXtst."""
import ctypes, os, shutil, struct, subprocess, tempfile, time, zlib


class Screen:
    WIDE, HIGH = 1280, 800

    def __init__(self, out, number=97, desktop=False):
        os.makedirs(out, exist_ok=True)
        self.out, self.bad, name = out, 0, f":{number}"
        self.home = tempfile.mkdtemp(prefix="paradise-window-")
        self.env = {**os.environ, "DISPLAY": name, "NO_AT_BRIDGE": "1", "XDG_DATA_HOME": f"{self.home}/data",
                    "XDG_CONFIG_HOME": f"{self.home}/config", "XDG_CACHE_HOME": f"{self.home}/cache"}
        self.env.pop("WAYLAND_DISPLAY", None)
        self.x = subprocess.Popen(["Xvfb", name, "-screen", "0", f"{self.WIDE}x{self.HIGH}x24", "-nolisten", "tcp"], stderr=subprocess.DEVNULL)
        time.sleep(1)
        self.x11, self.xtst = ctypes.CDLL("libX11.so.6"), ctypes.CDLL("libXtst.so.6")
        self.x11.XOpenDisplay.restype = ctypes.c_void_p
        self.x11.XGetImage.restype = ctypes.c_void_p
        self.x11.XGetImage.argtypes = [ctypes.c_void_p, ctypes.c_ulong, ctypes.c_int, ctypes.c_int, ctypes.c_uint, ctypes.c_uint, ctypes.c_ulong, ctypes.c_int]
        self.x11.XDefaultRootWindow.restype = ctypes.c_ulong
        self.x11.XStringToKeysym.restype = ctypes.c_ulong
        self.x11.XKeysymToKeycode.argtypes = [ctypes.c_void_p, ctypes.c_ulong]
        self.display = ctypes.c_void_p(self.x11.XOpenDisplay(name.encode()))
        if desktop:
            self.desktop()
        # A new screen has its pointer in the middle, where something in the window would look hovered.
        self.over(2, self.HIGH - 2)

    def desktop(self):
        """Says what a desktop says that lets an app draw its own title bar. Nothing manages the windows."""
        x11, root = self.x11, self.x11.XDefaultRootWindow(self.display)
        x11.XInternAtom.restype = x11.XCreateSimpleWindow.restype = ctypes.c_ulong
        x11.XCreateSimpleWindow.argtypes = [ctypes.c_void_p, ctypes.c_ulong, *[ctypes.c_int] * 2, *[ctypes.c_uint] * 3, *[ctypes.c_ulong] * 2]
        x11.XChangeProperty.argtypes = [ctypes.c_void_p, *[ctypes.c_ulong] * 3, ctypes.c_int, ctypes.c_int, ctypes.c_void_p, ctypes.c_int]
        atom = lambda name: x11.XInternAtom(self.display, name, 0)
        owner = x11.XCreateSimpleWindow(self.display, root, 0, 0, 1, 1, 0, 0, 0)
        for name, kind, value in ((b"_NET_SUPPORTING_WM_CHECK", b"WINDOW", owner), (b"_NET_SUPPORTED", b"ATOM", atom(b"_GTK_FRAME_EXTENTS"))):
            x11.XChangeProperty(self.display, root, atom(name), atom(kind), 32, 0, (ctypes.c_ulong * 1)(value), 1)
        x11.XSync(self.display, 0)

    def __enter__(self):
        return self

    def __exit__(self, *_):
        self.x.terminate()
        os.path.exists(f"{self.out}/wait.png") and os.remove(f"{self.out}/wait.png")
        shutil.rmtree(self.home, ignore_errors=True)

    def said(self, what, ok, more=""):
        self.bad += not ok
        print("ok  " if ok else "BAD ", what, more, flush=True)

    def picture(self, name):
        """The whole screen as RGB, and as a PNG in the folder."""
        wide, high, x11 = self.WIDE, self.HIGH, self.x11
        x11.XSync(self.display, 0)
        at = x11.XGetImage(self.display, x11.XDefaultRootWindow(self.display), 0, 0, wide, high, 2 ** 32 - 1, 2)
        raw = ctypes.string_at(ctypes.cast(at + 16, ctypes.POINTER(ctypes.c_void_p))[0], wide * high * 4)
        x11.XDestroyImage(ctypes.c_void_p(at))
        rgb = bytearray(wide * high * 3)
        rgb[0::3], rgb[1::3], rgb[2::3] = raw[2::4], raw[1::4], raw[0::4]
        part = lambda kind, data: struct.pack(">I", len(data)) + kind + data + struct.pack(">I", zlib.crc32(kind + data))
        lines = b"".join(b"\0" + rgb[y * wide * 3:(y + 1) * wide * 3] for y in range(high))
        with open(f"{self.out}/{name}.png", "wb") as f:
            f.write(b"\x89PNG\r\n\x1a\n" + part(b"IHDR", struct.pack(">IIBBBBB", wide, high, 8, 2, 0, 0, 0)) + part(b"IDAT", zlib.compress(lines, 6)) + part(b"IEND", b""))
        return bytes(rgb)

    def until(self, name, test, seconds=10):
        """Takes the picture again until it passes the test: a busy computer needs longer. Gives the last one."""
        end = time.time() + seconds
        while True:
            time.sleep(0.4)
            raw = self.picture(name)
            if test(raw) or time.time() > end:
                return raw

    def dot(self, raw, x, y):
        i = (y * self.WIDE + x) * 3
        return tuple(raw[i:i + 3])

    def over(self, x, y):
        self.xtst.XTestFakeMotionEvent(self.display, -1, x, y, 0)
        self.x11.XFlush(self.display)

    def press(self, x, y):
        self.over(x, y)
        time.sleep(0.25)
        for down in (1, 0):
            self.xtst.XTestFakeButtonEvent(self.display, 1, down, 0)
            self.x11.XFlush(self.display)
            time.sleep(0.08)

    def wheel(self, x, y, turns):
        """Down for a number over 0, up for one under it."""
        self.over(x, y)
        for _ in range(abs(turns)):
            for down in (1, 0):
                self.xtst.XTestFakeButtonEvent(self.display, 5 if turns > 0 else 4, down, 0)
            self.x11.XFlush(self.display)
            time.sleep(0.03)
        time.sleep(0.7)

    def key(self, name):
        code = self.x11.XKeysymToKeycode(self.display, self.x11.XStringToKeysym(name.encode()))
        for down in (1, 0):
            self.xtst.XTestFakeKeyEvent(self.display, code, down, 0)
            self.x11.XFlush(self.display)
            time.sleep(0.05)

    def start(self, program, **more):
        """Starts a program and waits until something is on the screen."""
        p = subprocess.Popen([program], env={**self.env, **more}, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
        for _ in range(40):
            time.sleep(0.5)
            raw = self.picture("wait")
            if len(set(raw[i:i + 3] for i in range(0, len(raw), 9973 * 3))) > 4 or p.poll() is not None:
                break
        time.sleep(1.5)
        return p
