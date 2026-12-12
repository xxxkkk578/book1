function trackDrafts(sheet, menu) {
  const fields = [...sheet.querySelectorAll("textarea")];
  if (!fields.length) return;
  const tally = sheet.querySelector("output");
  const numbers = [...menu.querySelectorAll(".jump-list a")];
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
}

function setupTest(sheet) {
  const items = [...sheet.querySelectorAll(".test-item")];
  const toolbar = sheet.querySelector(".test-toolbar");
  const menu = document.querySelector(".test-sidebar .exercise-menu");
  trackDrafts(sheet, menu);

  // Switch at the current question, including after scrolling down a long chapter.
  let current = sheet.querySelector(".test-item:target");
  const rememberQuestion = (event) => {
    const item = event.target.closest(".test-item");
    if (item) current = item;
  };
  sheet.addEventListener("focusin", rememberQuestion);
  sheet.addEventListener("click", rememberQuestion);
  window.addEventListener("hashchange", () => {
    const item = sheet.querySelector(".test-item:target");
    if (item) current = item;
  });
  function activeQuestion() {
    const top = toolbar.getBoundingClientRect().bottom + 40;
    const rect = current?.getBoundingClientRect();
    if (rect && rect.top < innerHeight && rect.bottom > top) return current;
    // Reading the shared explanation in C should keep the originating question.
    const basis = [...sheet.querySelectorAll(".test-basis")].find((section) => {
      const box = section.getBoundingClientRect();
      return box.top <= top && box.bottom > top;
    });
    if (basis) {
      const group = basis.closest(".reference-group");
      return group.contains(current) ? current : group.querySelector(".test-item");
    }
    return items.find((el) => el.getBoundingClientRect().bottom > top);
  }
  for (const link of toolbar.querySelectorAll("a:not([aria-current])")) {
    link.addEventListener("click", () => {
      const item = activeQuestion();
      link.hash = item && (item !== items[0] || item === current) ? item.id : "";
    });
  }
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
