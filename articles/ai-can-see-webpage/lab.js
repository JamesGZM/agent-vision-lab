const frame = document.querySelector("#version-frame");
const frameLabel = document.querySelector("#frame-label");
const openVersion = document.querySelector("#open-version");
const buttons = [...document.querySelectorAll(".switcher button")];

buttons.forEach((button) => {
  button.setAttribute("aria-pressed", button.classList.contains("is-active") ? "true" : "false");
  button.addEventListener("click", () => {
    buttons.forEach((item) => {
      const active = item === button;
      item.classList.toggle("is-active", active);
      item.setAttribute("aria-pressed", String(active));
    });
    frame.src = button.dataset.src;
    frame.title = button.dataset.label;
    frameLabel.textContent = button.dataset.label;
    openVersion.href = button.dataset.src;
  });
});

