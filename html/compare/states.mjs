// The states of states.tsx with class names
const VARIANTS = ["default", "secondary", "outline", "ghost", "destructive", "link"];
const plus = '<span class="pd-icon" data-icon="plus"></span>';
const button = (v, name, more, inside) =>
  `<button class="pd-button" type="button" data-variant="${v}" data-c="${v}-${name}" ${more}>${inside}</button>`;
export const html = `<div style="display:grid;gap:16px;padding:24px">
${VARIANTS.map(
  (v) => `<div style="display:flex;flex-wrap:wrap;align-items:center;gap:12px">
  ${["sm", "default", "lg"].map((s) => button(v, s, `data-size="${s}"`, `${plus} Save`)).join("")}
  ${["icon-sm", "icon", "icon-lg"].map((s) => button(v, s, `data-size="${s}" aria-label="Add"`, plus)).join("")}
  ${button(v, "disabled", "disabled", "Save")}${button(v, "loading", 'aria-busy="true"', "Save")}
</div>`,
).join("")}
<div style="display:flex;flex-wrap:wrap;gap:12px">${[
  "default",
  "neutral",
  "outline",
  "success",
  "warning",
  "info",
  "destructive",
]
  .map((t) => `<span class="pd-badge" data-dot data-variant="${t}" data-c="badge-${t}">${t}</span>`)
  .join("")}</div>
<div style="display:grid;gap:12px;width:320px">
  <div class="pd-field"><label class="pd-label" data-c="label">Remark <span class="pd-optional">(optional)</span></label>
    <input class="pd-input" data-c="input" placeholder="Words"><p class="pd-help" data-c="help">On the delivery note</p></div>
  <input class="pd-input" data-c="input-readonly" readonly value="Fixed">
  <input class="pd-input" data-c="input-disabled" disabled>
  <div class="pd-field"><input class="pd-input" data-c="input-wrong" aria-invalid="true"></div>
</div></div>`;
