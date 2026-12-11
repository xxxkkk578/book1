const exerciseMenu = document.querySelector(".exercise-menu");

if (exerciseMenu) {
  const smallScreen = window.matchMedia("(max-width: 54rem)");
  const syncMenu = ({ matches }) => { exerciseMenu.open = !matches; };
  syncMenu(smallScreen);
  smallScreen.addEventListener("change", syncMenu);
}

function revealSection() {
  const section = document.getElementById(location.hash.slice(1));
  if (section instanceof HTMLDetailsElement) section.open = true;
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
