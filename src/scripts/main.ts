/* Page behaviour: scroll-spy nav, projects carousel (3D coverflow), project sheets. No dependencies. */

const root = document.documentElement;
const reduced = matchMedia("(prefers-reduced-motion: reduce)");

/* ---------- project sheets ---------- */

let opener: HTMLElement | null = null;

function openProject(id: string) {
  const sheet = document.getElementById(`sheet-${id}`) as HTMLDialogElement | null;
  if (!sheet || sheet.open) return;
  opener = document.activeElement as HTMLElement | null;
  document.querySelectorAll<HTMLDialogElement>("dialog.sheet[open]").forEach((d) => d.close());
  sheet.showModal();
  const body = sheet.querySelector<HTMLElement>(".sheet-in");
  if (body) {
    body.scrollTop = 0;
    /* focus the sheet itself, not the close button, so no focus ring shows on open; Tab still reaches the button */
    body.focus({ preventScroll: true });
  }
}

document.querySelectorAll<HTMLDialogElement>("dialog.sheet").forEach((sheet) => {
  sheet.addEventListener("click", (e) => {
    const t = e.target as HTMLElement;
    if (t === sheet || t.closest("[data-close]")) sheet.close();
  });
  sheet.addEventListener("close", () => {
    opener?.focus({ preventScroll: true });
    opener = null;
  });
});

/* ---------- projects carousel ---------- */

const deck = document.querySelector<HTMLElement>(".deck");
const deckIn = deck?.querySelector<HTMLElement>(".deck-in");
const cards = deck ? [...deck.querySelectorAll<HTMLAnchorElement>(".pc")] : [];
const dots = deck ? [...deck.querySelectorAll<HTMLButtonElement>(".deck-dots button")] : [];
const dotBar = deck?.querySelector<HTMLElement>(".deck-dots");
const ids = cards.map((c) => c.dataset.project!);
const n = cards.length;

let current = 0; // the card that is (or will be) in front
let shownPos = 0; // where the deck is drawn right now (fractional while moving)
let anim = 0;

const wrap = (i: number) => ((i % n) + n) % n;
/* signed distance from a card to a position, on the shortest way round the loop */
const dist = (k: number, pos: number) => {
  let d = wrap(k - pos);
  if (d > n / 2) d -= n;
  return d;
};

/* on narrow screens the front card is smaller and side cards sit further out, so they peek in from the edges */
const narrow = matchMedia("(max-width: 680px)");
narrow.addEventListener("change", () => lay(shownPos));

/* lay the deck out around a (possibly fractional) position: side cards sit behind in real 3D and fade out */
function lay(pos: number) {
  const spread = narrow.matches ? 72 : 50;
  cards.forEach((c, k) => {
    const d = dist(k, pos);
    const ad = Math.abs(d);
    c.classList.toggle("cur", ad < 0.5);
    c.style.transform = `translateX(calc(-50% + ${(d * spread).toFixed(3)}%)) translateZ(${(-Math.min(ad, 3.5) * 170).toFixed(2)}px)`;
    c.style.opacity = Math.max(0, 1 - Math.max(0, ad - 0.8) * 0.5).toFixed(3);
    /* as two cards meet, each one's inner half fades, so the swap blends instead of popping */
    const kx = Math.max(0, 1 - Math.abs(ad - 0.5) / 0.32);
    if (kx > 0 && ad > 0.02) {
      const edge = (1 - 0.8 * kx).toFixed(3);
      const m = `linear-gradient(${d > 0 ? "90deg" : "270deg"}, rgba(0,0,0,${edge}) 0%, #000 55%)`;
      c.style.webkitMaskImage = m;
      c.style.maskImage = m;
    } else {
      c.style.webkitMaskImage = "";
      c.style.maskImage = "";
    }
    c.style.setProperty("--dim", (Math.min(ad, 2) * 0.26).toFixed(3));
    c.style.pointerEvents = ad > 2.2 ? "none" : "";
    c.tabIndex = ad < 0.5 ? 0 : -1;
    c.setAttribute("aria-hidden", ad < 0.5 ? "false" : "true");
  });
}

/* cubic-bezier easing, solved with Newton's method */
const bezier = (x1: number, y1: number, x2: number, y2: number) => (t: number) => {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const X = (u: number) => ((ax * u + bx) * u + cx) * u;
  const Y = (u: number) => ((ay * u + by) * u + cy) * u;
  const dX = (u: number) => (3 * ax * u + 2 * bx) * u + cx;
  let u = t;
  for (let k = 0; k < 8; k++) {
    const e = X(u) - t, d = dX(u);
    if (Math.abs(e) < 1e-5 || !d) break;
    u -= e / d;
  }
  return Y(Math.min(1, Math.max(0, u)));
};
const DURATION = 700;
const bouncy = bezier(0.32, 1.18, 0.52, 1);

const status = deck?.querySelector<HTMLElement>("[data-deck-status]");
function markDots() {
  dots.forEach((b, k) => b.classList.toggle("on", k === current));
  if (status) status.textContent = `Project ${current + 1} of ${n}: ${cards[current].querySelector("h3")?.textContent ?? ""}`;
}

/* scrubbing: one continuous follower that glides toward the latest target (no restarts, no overshoot) */
let chaseTo: number | null = null, chaseRaf = 0, chaseT = 0;
function chase(i: number) {
  cancelAnimationFrame(anim);
  current = wrap(i);
  const base = chaseTo ?? shownPos;
  chaseTo = base + dist(current, base);
  markDots();
  if (chaseRaf) return;
  chaseT = performance.now();
  const step = (now: number) => {
    const dt = Math.min(0.05, (now - chaseT) / 1000);
    chaseT = now;
    shownPos += (chaseTo! - shownPos) * (1 - Math.exp(-dt * 12));
    if (Math.abs(chaseTo! - shownPos) < 0.002) {
      shownPos = chaseTo!;
      lay(shownPos);
      chaseRaf = 0;
      chaseTo = null;
      return;
    }
    lay(shownPos);
    chaseRaf = requestAnimationFrame(step);
  };
  chaseRaf = requestAnimationFrame(step);
}

function animateTo(to: number) {
  cancelAnimationFrame(anim);
  cancelAnimationFrame(chaseRaf);
  chaseRaf = 0;
  chaseTo = null;
  if (reduced.matches) {
    shownPos = to;
    lay(shownPos);
    return;
  }
  const from = shownPos, t0 = performance.now();
  const step = (now: number) => {
    const t = Math.min(1, (now - t0) / DURATION);
    shownPos = from + (to - from) * bouncy(t);
    lay(shownPos);
    if (t < 1) anim = requestAnimationFrame(step);
  };
  anim = requestAnimationFrame(step);
}

function go(i: number) {
  if (!n) return;
  current = wrap(i);
  animateTo(shownPos - dist(shownPos, current));
  markDots();
}

/* 3D hit-testing can hand a click to the wrong card: pick the one visually on top under the pointer */
function hit(x: number, y: number) {
  let best: HTMLAnchorElement | null = null, bd = Infinity;
  cards.forEach((c, k) => {
    if (+c.style.opacity < 0.05) return;
    const r = c.getBoundingClientRect();
    if (x < r.left || x > r.right || y < r.top || y > r.bottom) return;
    const d = Math.abs(dist(k, current));
    if (d < bd) { bd = d; best = c; }
  });
  return best as HTMLAnchorElement | null;
}

if (deck && deckIn && n) {
  lay(0);
  let lastSwipe = 0;

  deck.addEventListener("click", (e) => {
    const t = e.target as HTMLElement;
    const nav = t.closest<HTMLElement>("[data-deck]");
    if (nav) return go(current + Number(nav.dataset.deck));
    const dot = t.closest<HTMLElement>("[data-dot]");
    if (dot) return go(Number(dot.dataset.dot));
    if (!t.closest(".deck-in")) return;
    e.preventDefault();
    if (Date.now() - lastSwipe < 350) return;
    /* keyboard "click" (Enter on the focused front card) has no pointer position */
    const card = e.detail === 0 ? cards[current] : hit(e.clientX, e.clientY);
    if (!card) return;
    if (card.classList.contains("cur")) openProject(card.dataset.project!);
    else go(Number(card.dataset.i));
  });

  deck.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { e.preventDefault(); go(current + 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); go(current - 1); }
  });
  deck.addEventListener("dragstart", (e) => e.preventDefault());

  /* drag: cards follow the finger or mouse live, then snap to the nearest card */
  let sx: number | null = null, dragging = false, dragW = 1;
  deckIn.addEventListener("pointerdown", (e) => {
    sx = e.clientX;
    dragging = false;
    dragW = cards[0].offsetWidth * 0.52;
  });
  addEventListener("pointermove", (e) => {
    if (sx === null) return;
    const dx = e.clientX - sx;
    if (!dragging && Math.abs(dx) < 6) return;
    if (!dragging) { dragging = true; deckIn.classList.add("drag"); }
    cancelAnimationFrame(anim);
    shownPos = current - dx / dragW;
    lay(shownPos);
  });
  const dragEnd = (e: PointerEvent) => {
    if (sx === null) return;
    const dx = e.clientX - sx;
    sx = null;
    deckIn.classList.remove("drag");
    if (!dragging) return;
    dragging = false;
    lastSwipe = Date.now();
    const steps = Math.abs(dx) < 40 ? 0 : -Math.sign(dx) * Math.max(1, Math.round(Math.abs(dx) / dragW));
    go(current + steps);
  };
  addEventListener("pointerup", dragEnd);
  addEventListener("pointercancel", dragEnd);

  /* page dots scrub like iOS: press and slide, the deck follows the dot under the pointer */
  let scrub = false;
  const scrubTo = (x: number) => {
    let k = 0, bd = Infinity;
    dots.forEach((b, i) => {
      const r = b.getBoundingClientRect();
      const d = Math.abs(x - (r.left + r.width / 2));
      if (d < bd) { bd = d; k = i; }
    });
    if (k !== current) chase(k);
  };
  dotBar?.addEventListener("pointerdown", (e) => {
    scrub = true;
    dotBar.classList.add("scrub");
    scrubTo(e.clientX);
    e.preventDefault();
  });
  addEventListener("pointermove", (e) => { if (scrub) scrubTo(e.clientX); });
  const scrubEnd = () => {
    if (!scrub) return;
    scrub = false;
    dotBar?.classList.remove("scrub");
  };
  addEventListener("pointerup", scrubEnd);
  addEventListener("pointercancel", scrubEnd);
}

/* ---------- projects banner: hover moves the carousel, click opens the sheet ---------- */

document.querySelectorAll<HTMLAnchorElement>(".shelf-icons a").forEach((a) => {
  const k = ids.indexOf(a.dataset.project!);
  const move = () => { if (k > -1 && k !== current) go(k); };
  a.addEventListener("mouseenter", move);
  a.addEventListener("focus", move);
  a.addEventListener("click", (e) => {
    e.preventDefault();
    openProject(a.dataset.project!);
  });
});

/* a shared link like oemurlu.dev/#pautopia opens that project */
const fromHash = () => {
  const id = decodeURIComponent(location.hash.slice(1));
  if (ids.includes(id)) {
    go(ids.indexOf(id));
    openProject(id);
  }
};
fromHash();
addEventListener("hashchange", fromHash);

/* ---------- scroll-spy: highlight the band in the middle of the screen ---------- */

const links = [...document.querySelectorAll<HTMLAnchorElement>(".fnav a")];
const mark = (id: string) =>
  links.forEach((l) => l.classList.toggle("on", (l.dataset.s || l.getAttribute("href")!.slice(1)) === id));
/* near the top of the page the home link (oemurlu) is the active one */
const pick = (id: string) => mark(scrollY < innerHeight * 0.35 ? "top" : id);
const io = new IntersectionObserver(
  (entries) => entries.forEach((en) => { if (en.isIntersecting) pick(en.target.id); }),
  { rootMargin: "-45% 0px -50% 0px" },
);
document.querySelectorAll(".band").forEach((b) => io.observe(b));
addEventListener("scroll", () => { if (scrollY < innerHeight * 0.35) mark("top"); }, { passive: true });
mark("top");

root.classList.add("js");
