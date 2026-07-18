const dialog = document.querySelector("#task-dialog");
const form = document.querySelector("#task-form");
const board = document.querySelector("#task-board");
const toast = document.querySelector("#toast");
const openButton = document.querySelector("#open-task-dialog");
const closeButton = document.querySelector("#close-task-dialog");
const filters = [...document.querySelectorAll(".filter")];
let activeFilter = "all";
let toastTimer;

openButton.addEventListener("click", () => {
  dialog.showModal();
  requestAnimationFrame(() => document.querySelector("#task-title").focus());
});
closeButton.addEventListener("click", () => dialog.close());

dialog.addEventListener("close", () => {
  openButton.focus();
});

filters.forEach((button) => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    applyFilter();
  });
});

function applyFilter() {
  const cards = [...board.querySelectorAll(".task-card")];
  let visibleCount = 0;

  filters.forEach((button) => {
    const selected = button.dataset.filter === activeFilter;
    button.classList.toggle("is-active", selected);
    button.setAttribute("aria-pressed", String(selected));
  });

  cards.forEach((card) => {
    const visible = activeFilter === "all" || card.dataset.status === activeFilter;
    card.hidden = !visible;
    if (visible) visibleCount += 1;
  });

  document.querySelector("#empty-state").hidden = visibleCount !== 0;
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(form);
  const title = data.get("title").trim();
  const status = data.get("status");

  if (!title) return;

  const labels = { inbox: "待处理", doing: "进行中", done: "已完成" };
  const card = document.createElement("article");
  card.className = "task-card accent-coral";
  card.dataset.status = status;
  card.innerHTML = `
    <div class="task-meta"><span>新增</span><time datetime="2026-07-18">刚刚</time></div>
    <h3></h3>
    <p>从新建任务弹窗加入的实验任务。</p>
    <footer><span class="owner">JG</span><span class="status">${labels[status]}</span></footer>
  `;
  card.querySelector("h3").textContent = title;
  board.prepend(card);

  form.reset();
  dialog.close();
  applyFilter();
  showToast(`已添加：${title}`);
});

function showToast(message) {
  window.clearTimeout(toastTimer);
  toast.textContent = message;
  toast.classList.add("is-visible");
  toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 3000);
}
