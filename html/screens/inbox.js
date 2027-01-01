// The inbox: who is found, which conversation is open, and what is written into it.
(() => {
  const $ = (id) => document.getElementById(id);
  const box = $("inbox");
  const talks = [...box.querySelectorAll(".ib-talk")];
  const threads = [...box.querySelectorAll(".ib-thread")];
  const messages = box.querySelector(".ib-messages");
  const form = $("ib-write");
  const field = $("ib-text");
  const send = $("ib-send");
  const find = $("ib-find");
  const first = talks[0].dataset.id;
  let now = first;

  const down = () => (messages.scrollTop = messages.scrollHeight);

  function select(id) {
    now = id;
    const talk = talks.find((t) => t.dataset.id === id);
    for (const t of talks) t.toggleAttribute("aria-current", t === talk);
    talk.setAttribute("aria-current", "true");
    for (const t of threads) t.hidden = t.dataset.of !== id;
    $("ib-name").textContent = talk.dataset.name;
    $("ib-about").textContent = talk.dataset.about;
    $("ib-face").replaceChildren(talk.querySelector(".pd-avatar").cloneNode(true));
    box
      .querySelector(".ib-talking")
      .setAttribute("aria-label", `Conversation with ${talk.dataset.name}`);
    down();
  }
  function filter() {
    const words = find.value.toLowerCase();
    const unread = box.querySelector('input[name="which"]:checked').value === "unread";
    for (const t of talks)
      t.hidden =
        (unread && t.dataset.unread === undefined) || !t.dataset.name.toLowerCase().includes(words);
    $("ib-nobody").hidden = talks.some((t) => !t.hidden);
  }
  const ready = () => (send.disabled = !field.value.trim());

  for (const t of talks)
    t.addEventListener("click", () => {
      select(t.dataset.id);
      box.dataset.open = "";
      down();
      if (matchMedia("(width < 48rem)").matches) $("ib-back").focus();
    });
  $("ib-back").addEventListener("click", () => {
    const was = talks.find((t) => t.dataset.id === now);
    delete box.dataset.open;
    // On a wide screen the first one is open again, as when nothing was chosen.
    select(first);
    was.focus();
  });
  find.addEventListener("input", filter);
  box.querySelector(".ib-which").addEventListener("change", filter);

  field.addEventListener("input", ready);
  field.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" || e.shiftKey || e.isComposing) return;
    e.preventDefault();
    form.requestSubmit();
  });
  for (const face of box.querySelectorAll(".ib-face"))
    face.addEventListener("click", () => {
      field.value += face.textContent.trim();
      ready();
    });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const words = field.value.trim();
    if (!words) return;
    const thread = threads.find((t) => t.dataset.of === now);
    if (!thread.querySelector(".pd-chat-bubble")) {
      const day = box.querySelector(".ib-day").cloneNode(true);
      thread.replaceChildren(day);
    }
    const bubble = $("ib-mine").content.firstElementChild.cloneNode(true);
    const before = [...thread.querySelectorAll(".pd-chat-bubble")].at(-1);
    if (before?.hasAttribute("data-mine")) bubble.setAttribute("data-follow", "");
    bubble.querySelector(".pd-chat-text").textContent = words;
    thread.append(bubble);
    for (const t of box.querySelectorAll(".ib-typing")) t.remove();
    field.value = "";
    ready();
    down();
  });

  box.dataset.ready = "";
  // The list and the messages come from somewhere: the page says so for a moment.
  box.dataset.loading = "";
  setTimeout(() => {
    delete box.dataset.loading;
    down();
  }, 450);
})();
