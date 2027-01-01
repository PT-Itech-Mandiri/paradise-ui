// Sign in: the password can be shown, the button waits a moment, and then the code is asked for. Nothing is sent.
(() => {
  const $ = (id) => document.getElementById(id);
  const first = $("si-first");
  const second = $("si-second");
  const seen = $("si-seen");
  const password = $("si-password");

  seen.addEventListener("click", () => {
    const show = password.type === "password";
    password.type = show ? "text" : "password";
    seen.setAttribute("aria-pressed", String(show));
    seen.setAttribute("aria-label", show ? "Hide the password" : "Show the password");
    seen.querySelector(".pd-icon").dataset.icon = show ? "eye-off" : "eye";
  });

  // Our own words for a mail address that is wrong. Before the script of the parts, which shows what stands there.
  addEventListener(
    "invalid",
    (e) => {
      if (e.target.name !== "mail") return;
      const error = e.target.closest(".pd-field").querySelector(".pd-error");
      delete error.dataset.own;
      error.textContent = e.target.validity.valueMissing
        ? "Your mail address is missing"
        : "That is not a mail address";
    },
    true,
  );

  /** Waits as a server would, then goes on. A second press while it waits does nothing. */
  function wait(form, then) {
    const button = form.querySelector('[type="submit"]');
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (button.getAttribute("aria-busy") === "true") return;
      button.setAttribute("aria-busy", "true");
      setTimeout(() => {
        button.removeAttribute("aria-busy");
        then();
      }, 700);
    });
  }
  function step(to, from) {
    from.hidden = true;
    to.hidden = false;
    // The keys go on in the step that came, not at the top of the page.
    to.querySelector("input:not([type='hidden'])").focus();
  }
  wait(first, () => {
    second.reset();
    step(second, first);
  });
  wait(second, () => location.assign(second.dataset.next));
  $("si-back").addEventListener("click", () => {
    first.reset();
    step(first, second);
  });
  // All six numbers are in: no press is needed.
  const code = second.querySelector(".pd-otp-value");
  code.addEventListener("input", () => {
    if (code.value.length === code.maxLength) second.requestSubmit();
  });
})();
