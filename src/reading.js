const exerciseMenu = document.querySelector(".exercise-menu");

if (exerciseMenu) {
  const smallScreen = window.matchMedia("(max-width: 54rem)");
  const syncMenu = ({ matches }) => { exerciseMenu.open = !matches; };
  syncMenu(smallScreen);
  smallScreen.addEventListener("change", syncMenu);
  exerciseMenu.addEventListener("click", (event) => {
    if (smallScreen.matches && event.target.closest('.side-group a[href^="#"]')) exerciseMenu.open = false;
  });
}

function revealSection() {
  const section = document.getElementById(location.hash.slice(1));
  if (section instanceof HTMLDetailsElement) section.open = true;
  const notes = section?.closest(".statement-notes");
  if (notes && !notes.open) {
    notes.open = true;
    section.scrollIntoView();
  }

  // Exercise links and individual references both highlight their parent unit.
  if (!exerciseMenu) return;
  const chapter = section?.closest(".foundation-section, .reference-chapter, #appendix");
  const previous = exerciseMenu.querySelector('[aria-current="location"]');
  previous?.removeAttribute("aria-current");
  if (chapter) {
    const link = exerciseMenu.querySelector(`a[href="#${chapter.id}"]`);
    link?.setAttribute("aria-current", "location");
  }
  const current = exerciseMenu.querySelector("[aria-current]");
  const sidebar = exerciseMenu.closest(".exercise-sidebar");
  if (current && sidebar.scrollHeight > sidebar.clientHeight) {
    sidebar.scrollTop = current.offsetTop - sidebar.clientHeight / 2;
  }
}

revealSection();
window.addEventListener("hashchange", revealSection);

function setScrollFocus(box) {
  const overflows = box.clientWidth > 0 && box.scrollWidth > box.clientWidth + 1;
  if (overflows) {
    box.tabIndex = 0;
    box.setAttribute("role", "group");
    box.setAttribute("aria-label", "可左右滚动的公式");
  } else {
    box.removeAttribute("tabindex");
    box.removeAttribute("role");
    box.removeAttribute("aria-label");
  }
}

if ("ResizeObserver" in window) {
  const observer = new ResizeObserver((entries) => {
    for (const { target } of entries) setScrollFocus(target.closest(".math-scroll"));
  });
  for (const box of document.querySelectorAll(".math-scroll")) {
    observer.observe(box);
    if (box.firstElementChild) observer.observe(box.firstElementChild);
  }
}

const readingSections = [...document.querySelectorAll("details.reading-section")];
let closedForPrint = [];

window.addEventListener("beforeprint", () => {
  closedForPrint = readingSections.filter((section) => !section.open);
  for (const section of closedForPrint) section.open = true;
});

window.addEventListener("afterprint", () => {
  for (const section of closedForPrint) section.open = false;
  closedForPrint = [];
});
