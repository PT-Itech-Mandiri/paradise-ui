// What the window needs besides the page: light and dark together with the system, and the bar with its buttons. It stands in the
// head, after paradise.js, so the page never shows in the wrong colours first.
(() => {
  const root = document.documentElement;
  const KEY = "paradise-follows";
  const dark = matchMedia("(prefers-color-scheme: dark)");
  const system = () => (dark.matches ? "dark" : "light");
  // An app made dark starts dark, any other starts as the system is.
  const follows = () => (localStorage.getItem(KEY) ?? (root.classList.contains("dark") ? "no" : "yes")) === "yes";
  const follow = () => follows() && Paradise.wearing().mode !== system() && Paradise.look({ mode: system() });
  follow();
  dark.addEventListener("change", follow);
  // Somebody chose: another mode than the system's stays, the same one goes along with the system again.
  root.addEventListener("pd:look", (e) => localStorage.setItem(KEY, e.detail.mode === system() ? "yes" : "no"));

  // In a browser there is no Tauri, and the bar stays away.
  const tauri = window.__TAURI__;
  if (!tauri) return;
  const win = tauri.window.getCurrentWindow();
  const os = /Mac/.test(navigator.userAgent) ? "mac" : /Windows/.test(navigator.userAgent) ? "windows" : "linux";
  root.dataset.window = os;
  addEventListener("DOMContentLoaded", () => {
    const bar = document.querySelector(".window-bar");
    const size = bar.querySelector('[data-window="toggleMaximize"]');
    bar.querySelector(".window-title").textContent = document.title;
    bar.addEventListener("click", (e) => {
      const button = e.target.closest("[data-window]");
      if (button) void win[button.dataset.window]();
    });
    // Read again when the window changes its size or the person goes to another one.
    const read = async () => {
      const [max, full] = await Promise.all([win.isMaximized(), win.isFullscreen()]);
      bar.hidden = full;
      bar.toggleAttribute("data-idle", !document.hasFocus());
      size.setAttribute("aria-label", max ? "Restore" : "Maximise");
      size.toggleAttribute("data-max", max);
    };
    void read();
    for (const type of ["resize", "focus", "blur"]) addEventListener(type, read);
  });
})();
