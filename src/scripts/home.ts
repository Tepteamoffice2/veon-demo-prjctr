// Interactions: menu, active anchor, level tabs, faculties, sticky CTA. Everything works as plain HTML without this script.
const root = document.documentElement;
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const phone = window.matchMedia("(max-width: 47.99em)");

// header: compact state + burger
const header = document.querySelector<HTMLElement>("[data-header]");
const burger = document.querySelector<HTMLButtonElement>(".burger");
const setOpen = (open: boolean) => {
  root.classList.toggle("nav-open", open);
  burger?.setAttribute("aria-expanded", String(open));
  document.body.style.overflow = open ? "hidden" : "";
};
burger?.addEventListener("click", () => setOpen(!root.classList.contains("nav-open")));
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && root.classList.contains("nav-open")) { setOpen(false); burger?.focus(); } });
document.querySelectorAll<HTMLAnchorElement>("#nav a[href^='#']").forEach((a) => a.addEventListener("click", () => setOpen(false)));
window.matchMedia("(min-width: 75em)").addEventListener("change", () => setOpen(false));
const onScroll = () => header?.classList.toggle("is-compact", window.scrollY > 40);
onScroll();
window.addEventListener("scroll", onScroll, { passive: true });

// active anchor in the nav
const links = new Map<string, HTMLElement[]>();
document.querySelectorAll<HTMLElement>("[data-nav]").forEach((l) => {
  const k = l.dataset.nav as string;
  links.set(k, [...(links.get(k) ?? []), l]);
});
if ("IntersectionObserver" in window) {
  const spy = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      links.forEach((els, id) => els.forEach((el) => el.setAttribute("aria-current", String(id === e.target.id))));
    }
  }, { rootMargin: "-35% 0px -60% 0px" });
  links.forEach((_, id) => { const s = document.getElementById(id); if (s) spy.observe(s); });
}

// level tabs (phone) + hero entries
const tabs = [...document.querySelectorAll<HTMLButtonElement>(".tab")];
const panels = [...document.querySelectorAll<HTMLElement>(".path")];
const select = (key: string, focus = false) => {
  tabs.forEach((t) => { const on = t.dataset.path === key; t.setAttribute("aria-selected", String(on)); t.tabIndex = on ? 0 : -1; if (on && focus) t.focus(); });
  panels.forEach((p) => {
    const on = p.id === `path-${key}`;
    const was = p.dataset.active === "true";
    p.dataset.active = String(on);
    if (on && !was && !reduce) { p.classList.remove("is-wipe"); void p.offsetWidth; p.classList.add("is-wipe"); }
  });
};
tabs.forEach((t, i) => {
  t.addEventListener("click", () => select(t.dataset.path as string));
  t.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); select(tabs[(i + 1) % tabs.length].dataset.path as string, true); }
  });
});
document.querySelectorAll<HTMLElement>(".entry[data-path]").forEach((a) => a.addEventListener("click", () => select(a.dataset.path as string)));

// faculties: desktop shows a line of description, phone expands the row
const facs = [...document.querySelectorAll<HTMLElement>(".fac")];
const note = document.querySelector<HTMLElement>("[data-fac-note]");
const idle = note?.textContent ?? "";
let t: number | undefined;
const show = (text: string, hot: boolean) => {
  if (!note) return;
  if (reduce) { note.textContent = text; note.classList.toggle("is-hot", hot); return; }
  note.classList.add("is-swap");
  window.clearTimeout(t);
  t = window.setTimeout(() => { note.textContent = text; note.classList.toggle("is-hot", hot); note.classList.remove("is-swap"); }, 120);
};
facs.forEach((f) => {
  const on = () => { if (!phone.matches) show(f.dataset.desc ?? "", true); };
  const off = () => { if (!phone.matches) show(idle, false); };
  f.addEventListener("mouseenter", on); f.addEventListener("focusin", on);
  f.addEventListener("mouseleave", off); f.addEventListener("focusout", off);
  const toggle = () => { if (phone.matches) f.classList.toggle("is-open"); };
  f.addEventListener("click", toggle);
  f.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); } });
});

// sticky CTA on phone after the first screen, hidden over the contact block
const sticky = document.querySelector<HTMLElement>("[data-sticky]");
const hero = document.getElementById("hero");
const contact = document.getElementById("contact");
if (sticky && hero && contact && "IntersectionObserver" in window) {
  let heroOut = false, contactIn = false;
  const apply = () => {
    const on = heroOut && !contactIn;
    sticky.classList.toggle("is-on", on);
    sticky.tabIndex = on ? 0 : -1;
    sticky.setAttribute("aria-hidden", String(!on));
  };
  new IntersectionObserver(([e]) => { heroOut = !e.isIntersecting; apply(); }).observe(hero);
  new IntersectionObserver(([e]) => { contactIn = e.isIntersecting; apply(); }, { rootMargin: "0px 0px -20% 0px" }).observe(contact);
}
