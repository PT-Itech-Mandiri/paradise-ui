// The wallpaper card: the colours and the screen change the picture and the recipe. Nothing is downloaded.
(() => {
  const formats = {
    desktop: ["Desktop", "3440 × 1440", "PNG"],
    phone: ["Phone", "1080 × 2340", "PNG"],
    live: ["Live 8s", "1920 × 1080", "MP4"],
  };
  const card = document.querySelector(".wp-card");
  const at = (selector) => card.querySelector(selector);
  const hero = at(".wp-hero");
  const pair = () => at('input[name="pair"]:checked');
  const format = () => formats[at('input[name="format"]:checked').value];

  card.addEventListener("change", (e) => {
    if (e.target.name === "pair") {
      hero.style.cssText = e.target.dataset.vars;
      at(".wp-pair").textContent = e.target.getAttribute("aria-label");
      const spec = `pattern:mosaic:${e.target.value}`;
      at(".wp-spec").textContent = spec;
      at(".wp-copy").dataset.copy = spec;
    }
    if (e.target.name === "format") {
      const [, size, kind] = format();
      hero.dataset.format = e.target.value;
      at(".wp-pixels").textContent = size;
      at(".wp-kind").textContent = `· ${kind}`;
      at(".wp-tag").textContent = kind;
    }
  });
  at(".wp-save").addEventListener("click", () => {
    const [name, size, kind] = format();
    Paradise.toast({
      title: `Saved ${name} wallpaper`,
      text: `${pair().getAttribute("aria-label")} (${size} ${kind}) ready.`,
      variant: "success",
    });
  });
})();
