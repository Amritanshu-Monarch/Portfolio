const $ = (selector) => document.querySelector(selector);
const root = document.documentElement;
const theme = $("#theme");
theme.setAttribute("aria-pressed", root.classList.contains("dark"));
theme.onclick = () => {
  const enabled = root.classList.toggle("dark");
  theme.setAttribute("aria-pressed", enabled);
  try {
    localStorage.setItem("portfolio-theme", enabled ? "dark" : "light");
  } catch {}
};

const menu = $("#menu"),
  links = $("#links"),
  slider = $("#slider");
const items = [...links.querySelectorAll("a")];
const sections = items.map((a) => $(a.hash));
const mobile = matchMedia("(max-width: 800px)");

const logo = $("header .brand");
let active, hover, focusLink, destination, shown, settle;
function paint(allowSlide = false) {
  const target = mobile.matches
    ? null
    : hover || focusLink || destination || active;
  if (!target) {
    slider.className = "";
    slider.style.cssText = "";
    shown = null;
    return;
  }
  const adjacent =
    shown && Math.abs(items.indexOf(target) - items.indexOf(shown)) === 1;
  const fresh = target !== shown && !(allowSlide && adjacent);
  if (fresh) slider.className = "";
  slider.style.left = target.offsetLeft + "px";
  slider.style.width = target.offsetWidth + "px";
  if (fresh) {
    // Commit the new geometry while invisible. Only scale and opacity animate on entry.
    void slider.offsetWidth;
    slider.className = "visible";
  }
  shown = target;
}
function sync() {
  logo.classList.toggle("glass", window.scrollY > 8);
  const bottom = window.scrollY + innerHeight >= root.scrollHeight - 2;
  const index = bottom
    ? items.length - 1
    : sections.findLastIndex(
        (s) =>
          s.getBoundingClientRect().top <= Math.max(125, innerHeight * 0.32),
      );
  const next = items[index];
  if (next !== active) {
    active?.removeAttribute("aria-current");
    active = next;
    active?.setAttribute("aria-current", "location");
    paint();
  }
}
function release() {
  clearTimeout(settle);
  destination = null;
  sync();
  paint();
}
function scheduleRelease() {
  clearTimeout(settle);
  settle = setTimeout(release, 180);
}
function expand(open) {
  menu.setAttribute("aria-expanded", open);
  links.classList.toggle("open", open);
}
menu.onclick = () => expand(!links.classList.contains("open"));
document.addEventListener("click", (e) => {
  if (!menu.contains(e.target)) expand(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && links.classList.contains("open")) {
    expand(false);
    menu.focus();
  }
});
document.addEventListener("focusin", (e) => {
  if (!e.target.closest("nav")) expand(false);
});
for (const a of items) {
  a.onpointerenter = (e) => {
    if (e.pointerType === "mouse") {
      hover = a;
      paint(true);
    }
  };
  a.onfocus = () => {
    if (a.matches(":focus-visible")) {
      hover = null;
      focusLink = a;
      paint(true);
    }
  };
  a.onblur = (event) => {
    focusLink = null;
    if (!items.includes(event.relatedTarget)) paint();
  };
  a.onclick = (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    hover = focusLink = null;
    destination = a;
    expand(false);
    paint(true);
    scheduleRelease();
  };
}
links.onpointerleave = () => {
  hover = null;
  paint();
};
window.addEventListener(
  "scroll",
  () => {
    if (hover) {
      hover = null;
      paint();
    }
    sync();
    if (destination) scheduleRelease();
  },
  { passive: true },
);
window.addEventListener(
  "wheel",
  () => {
    if (destination) release();
  },
  { passive: true },
);
mobile.onchange = () => {
  hover = focusLink = null;
  expand(false);
  release();
};
new ResizeObserver(() => {
  sync();
  paint();
}).observe(links);
window.addEventListener("resize", sync);
window.addEventListener("pageshow", sync);
sync();

// Reuse the local icons already present in the skills and projects sections.
const highlights = [
  ["2nd Prize", "CDAC Project Showcase", "trophy"],
  ["Cyber Security Intern", "Alwar Police", "shield-check"],
  ["Research Intern", "IIT Patna", "cpu"],
  ["Student Ambassador", "Former · UGC NEP SAARTHI", "users"],
  ["Network Intern", "IP Global Services", "layers"],
  ["AI Data Contributor", "Deccan AI Experts", "brain-circuit"],
  ["Technical Trainer", "mPower Training Services", "users"],
  ["Cyber Security", "Google Certificate", "shield-check"],
  ["Project Management", "Google Certificate", "layers"],
  ["8.6 CGPA", "IILM University", "cpu"],
  ["CCNA", "IPGS · In Progress", "layers"],
];
const badge = $(".award");
const trophy = $(".award svg");
const rotation = $("#rotation");
const motion = matchMedia("(prefers-reduced-motion: reduce)");
let paused = motion.matches,
  current = 0,
  interval;
function advance() {
  current = (current + 1) % highlights.length;
  const [title, detail, icon] = highlights[current];
  $(".award strong").textContent = title;
  $(".award small").textContent = detail;
  const symbol = icon === "trophy" ? trophy : $(".lucide-" + icon);
  $(".award svg").replaceWith(symbol.cloneNode(true));
  if (!motion.matches) {
    $(".highlight").animate(
      [
        { opacity: 0, transform: "translateY(4px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 270 },
    );
  }
}
function schedule() {
  clearInterval(interval);
  rotation.textContent = paused ? "▶" : "Ⅱ";
  rotation.setAttribute(
    "aria-label",
    paused ? "Play highlights" : "Pause highlights",
  );
  $(".highlight").setAttribute("aria-live", paused ? "polite" : "off");
  if (!paused && !document.hidden) interval = setInterval(advance, 4500);
}
rotation.onclick = () => {
  paused = !paused;
  schedule();
};
$("#next").onclick = () => {
  advance();
  schedule();
};
motion.onchange = () => {
  paused = motion.matches;
  schedule();
};
document.addEventListener("visibilitychange", schedule);
schedule();
let timer;
$("#copy").onclick = async () => {
  const status = $("[role=status]");
  clearTimeout(timer);
  try {
    await navigator.clipboard.writeText($("#contact a").textContent);
    status.textContent = "Email copied";
  } catch {
    status.textContent = "Select the address to copy it manually.";
  }
  timer = setTimeout(() => (status.textContent = ""), 3000);
};
