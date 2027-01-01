// The orders are invented. Ask your server for the real ones and keep the shape.
let orders = [
  { id: "SO-1042", customer: "Acme Refinery", tons: 12.4, due: "2027-01-22", state: "open" },
  { id: "SO-1041", customer: "Northwind Foods", tons: 3.2, due: "2027-01-19", state: "packed" },
  { id: "SO-1040", customer: "Contoso Water", tons: 8, due: "2027-01-15", state: "sent" },
  { id: "SO-1039", customer: "Tailspin Yard", tons: 1.6, due: "2027-01-08", state: "late" },
  { id: "SO-1038", customer: "Fabrikam Power", tons: 18.9, due: "2027-01-28", state: "open" },
  { id: "SO-1037", customer: "Acme Refinery", tons: 3.1, due: "2027-01-05", state: "late" },
  { id: "SO-1036", customer: "Northwind Foods", tons: 5.6, due: "2027-01-04", state: "sent" },
  { id: "SO-1035", customer: "Contoso Water", tons: 22, due: "2026-12-30", state: "sent" },
  { id: "SO-1034", customer: "Tailspin Yard", tons: 2.4, due: "2026-12-29", state: "sent" },
  { id: "SO-1033", customer: "Fabrikam Power", tons: 9.7, due: "2026-12-28", state: "sent" },
  { id: "SO-1032", customer: "Acme Refinery", tons: 14.2, due: "2026-12-22", state: "sent" },
  { id: "SO-1031", customer: "Northwind Foods", tons: 0.8, due: "2026-12-21", state: "sent" },
  { id: "SO-1030", customer: "Contoso Water", tons: 6.5, due: "2026-12-18", state: "sent" },
  { id: "SO-1029", customer: "Fabrikam Power", tons: 11.3, due: "2026-12-17", state: "sent" },
];
const STATE = {
  open: ["Open", "info"],
  packed: ["Packed", "warning"],
  sent: ["Sent", "success"],
  late: ["Late", "destructive"],
};
const SHOW = { all: () => true, open: (o) => o.state === "open", late: (o) => o.state === "late" };
// The page each list is on, and how many lines a page has.
const at = { all: 1, open: 1, late: 1 };
const SIZE = 6;
const $ = (id) => document.getElementById(id);
const day = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

function draw() {
  for (const [tab, fits] of Object.entries(SHOW)) {
    const all = orders.filter(fits);
    at[tab] = Math.min(at[tab], Math.max(1, Math.ceil(all.length / SIZE)));
    const table = $("table").content.cloneNode(true);
    table.querySelector("tbody").append(...all.slice((at[tab] - 1) * SIZE, at[tab] * SIZE).map(line));
    $(tab).querySelector(".pd-table-frame")?.remove();
    $(tab).prepend(table);
    // Numbered pages, once there is more than one.
    const pages = $(tab).querySelector(".pages");
    pages.hidden = all.length <= SIZE;
    const go = (page) => {
      at[tab] = page;
      draw();
    };
    Paradise.pages(pages, { page: at[tab], total: all.length, size: SIZE, noun: "orders", go });
  }
  const tons = orders.reduce((sum, o) => sum + o.tons, 0);
  $("count").textContent = `${orders.length} orders, ${tons.toFixed(1)} tons`;
}
function line(order) {
  const row = $("line").content.cloneNode(true);
  const [id, customer, tons, due, state] = row.querySelectorAll("td");
  id.firstChild.textContent = order.id;
  customer.textContent = order.customer;
  tons.textContent = order.tons.toFixed(1);
  due.textContent = day.format(new Date(order.due));
  const [word, colour] = STATE[order.state];
  state.firstChild.textContent = word;
  state.firstChild.dataset.variant = colour;
  return row;
}

// A form that is not right does not come here: Paradise UI shows the errors under the fields.
$("order").addEventListener("submit", (e) => {
  e.preventDefault();
  const form = new FormData(e.target);
  const last = Math.max(1000, ...orders.map((o) => Number(o.id.slice(3))));
  const due = new Date(Date.now() + 14 * 864e5).toISOString().slice(0, 10);
  orders = [
    { id: `SO-${last + 1}`, customer: form.get("customer").trim(), tons: Number(form.get("tons")), due, state: "open" },
    ...orders,
  ];
  at.all = 1;
  draw();
  e.target.reset();
  Paradise.close("new-order");
  Paradise.toast({ title: "Order saved", text: orders[0].id, variant: "success" });
});
$("customer").addEventListener("submit", (e) => {
  e.preventDefault();
  Paradise.toast({ title: "Customer saved", variant: "success" });
  e.target.reset();
});
$("actions").addEventListener("click", (e) => {
  const what = e.target.closest("[data-do]")?.dataset.do;
  if (what === "print") print();
  if (what === "clear") {
    orders = orders.filter((o) => o.state !== "sent");
    draw();
  }
  if (what === "download") {
    // A cell that begins with = or @ would be a formula in Excel.
    const cell = (text) => `"${String(text).replace(/^[=+\-@\t\r]/, "'$&").replaceAll('"', '""')}"`;
    const text = orders.map((o) => [o.id, o.customer, o.tons, o.due, STATE[o.state][0]].map(cell).join(",")).join("\r\n");
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([text], { type: "text/csv" }));
    link.download = "orders.csv";
    link.click();
    URL.revokeObjectURL(link.href);
  }
});
draw();
