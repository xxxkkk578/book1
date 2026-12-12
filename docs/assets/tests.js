function setupTest(sheet) {
  const items = [...sheet.querySelectorAll(".test-item")];
  const fields = items.map((item) => item.querySelector("textarea"));
  const toolbar = sheet.querySelector(".test-toolbar");
  const tally = toolbar.querySelector("output");
  const menu = document.querySelector(".test-sidebar .exercise-menu");
  const numbers = [...menu.querySelectorAll(".jump-list a")];
  const switchLink = toolbar.querySelector("a:not([aria-current])");
  const destination = switchLink.href;
  const draftKey = "book1:test:" + location.pathname;

  // A and B have separate paths. Drafts stay in this tab and never include
  // the reference answers or the open/closed state of the answer panels.
  let drafts = [];
  try { drafts = JSON.parse(sessionStorage.getItem(draftKey)) || []; } catch {}

  function update() {
    let count = 0;
    fields.forEach((field, i) => {
      const filled = field.value.trim().length > 0;
      numbers[i].classList.toggle("filled", filled);
      if (filled) count++;
    });
    tally.value = count;
    tally.parentElement.hidden = false;
  }

  fields.forEach((field, i) => {
    if (typeof drafts[i] === "string") field.value = drafts[i];
    field.addEventListener("input", update);
  });
  update();
  window.addEventListener("pagehide", () => {
    try {
      if (fields.some((field) => field.value)) {
        sessionStorage.setItem(draftKey, JSON.stringify(fields.map((field) => field.value)));
      } else {
        sessionStorage.removeItem(draftKey);
      }
    } catch {}
  });
  window.addEventListener("pageshow", () => {
    for (const answer of sheet.querySelectorAll(".test-answer[open]")) answer.open = false;
    update();
  });

  // Switch at the current question, including after scrolling down a long chapter.
  let current = sheet.querySelector(".test-item:target");
  const rememberQuestion = (event) => {
    const item = event.target.closest(".test-item");
    if (item) current = item;
  };
  sheet.addEventListener("focusin", rememberQuestion);
  sheet.addEventListener("click", rememberQuestion);
  window.addEventListener("hashchange", () => { current = sheet.querySelector(".test-item:target"); });
  switchLink.addEventListener("click", () => {
    const top = toolbar.getBoundingClientRect().bottom;
    const rect = current?.getBoundingClientRect();
    const item = rect && rect.top < innerHeight && rect.bottom > top + 40
      ? current : items.find((el) => el.getBoundingClientRect().bottom > top + 40);
    switchLink.href = item && item !== items[0] ? destination + "#" + item.id : destination;
  });
  menu.addEventListener("click", (event) => {
    const link = event.target.closest(".jump-list a");
    if (link) {
      current = document.getElementById(link.hash.slice(1));
      if (window.matchMedia("(max-width: 54rem)").matches) menu.open = false;
    }
  });
}

const sheet = document.querySelector(".test-sheet");
if (sheet) setupTest(sheet);
