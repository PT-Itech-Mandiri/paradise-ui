/**
 * Works the loading screen that stands in the page before the app: the HTML of a `loading-*` block, or its React
 * component when a server draws it. Does nothing when there is none.
 */
const ID = "pd-loading";
const find = () => (typeof document === "undefined" ? null : document.getElementById(ID));

/** How far it is, 0 to 100, and what is being done. The bar never goes back. */
export function loadingAt(value: number, says?: string) {
  const el = find();
  if (!el) return;
  const now = Math.max(
    Number(el.dataset.value ?? 0),
    Math.min(100, Math.max(0, Math.round(value))),
  );
  el.dataset.value = String(now);
  el.style.setProperty("--p-value", String(now));
  // Some screens hold the words twice, dark on the page and light on what covers it.
  if (says) for (const line of el.querySelectorAll(".pd-says")) line.textContent = says;
}
/**
 * Fades the screen into the app. Call it when the first page is drawn. It waits for the browser to paint that page, fills the
 * bar and then leaves. The element stays in the page, hidden, because React may own it.
 */
export function loadingDone(): Promise<void> {
  const el = find();
  if (!el || el.dataset.done !== undefined) return Promise.resolve();
  return new Promise((ready) => {
    const leave = () => {
      if (el.dataset.value !== undefined) loadingAt(100);
      el.dataset.done = "";
      el.removeAttribute("role");
      el.setAttribute("aria-hidden", "true");
      setTimeout(() => {
        el.hidden = true;
        ready();
      }, 600);
    };
    // A page in the background paints nothing, and then no frame comes.
    if (document.visibilityState === "hidden") leave();
    else requestAnimationFrame(() => requestAnimationFrame(leave));
  });
}
