// The orders are invented. Ask your server for the real ones and keep the shape.
let orders = [
  { id: "SO-1042", customer: "Acme Refinery", tons: 12.4, due: "2027-01-22", state: "open" },
  { id: "SO-1041", customer: "Northwind Foods", tons: 3.2, due: "2027-01-19", state: "packed" },
  { id: "SO-1040", customer: "Contoso Water", tons: 8, due: "2027-01-15", state: "sent" },
  { id: "SO-1039", customer: "Tailspin Yard", tons: 1.6, due: "2027-01-08", state: "late" },
  { id: "SO-1038", customer: "Fabrikam Power", tons: 18.9, due: "2027-01-28", state: "open" },
  { id: "SO-1037", customer: "Acme Refinery", tons: 3.1, due: "2027-01-05", state: "late" },
];
const STATE = {
  open: ["Open", "info"],
  packed: ["Packed", "warning"],
  sent: ["Sent", "success"],
  late: ["Late", "destructive"],
};
const SHOW = { all: () => true, open: (o) => o.state === "open", late: (o) => o.state === "late" };
const $ = (id) => document.getElementById(id);
const day = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

function draw() {
  for (const [tab, fits] of Object.entries(SHOW)) {
    const table = $("table").content.cloneNode(true);
    table.querySelector("tbody").append(...orders.filter(fits).map(line));
    $(tab).replaceChildren(table);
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
  draw();
  e.target.reset();
  Paradise.close("new-order");
});
$("customer").addEventListener("submit", (e) => {
  e.preventDefault();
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
    const cell = (text) => `"${String(text).replaceAll('"', '""')}"`;
    const text = orders.map((o) => [o.id, o.customer, o.tons, o.due, STATE[o.state][0]].map(cell).join(",")).join("\r\n");
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([text], { type: "text/csv" }));
    link.download = "orders.csv";
    link.click();
    URL.revokeObjectURL(link.href);
  }
});
draw();
