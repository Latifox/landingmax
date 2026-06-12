/* ════════════════════════════════════════════
   MAXPERTISE — motion, 3D & transitions
   ════════════════════════════════════════════ */

gsap.registerPlugin(ScrollTrigger);

const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ── Smooth scroll (Lenis) ───────────────── */
let lenis = null;
if (!prefersReduced && window.Lenis) {
  lenis = new Lenis({ lerp: 0.08, wheelMultiplier: 0.9 });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

/* ── Text splitting ──────────────────────── */
function splitChars(el) {
  const text = el.textContent;
  el.textContent = "";
  el.setAttribute("aria-label", text);
  [...text].forEach((c) => {
    const s = document.createElement("span");
    s.className = "ch";
    s.textContent = c === " " ? " " : c;
    s.setAttribute("aria-hidden", "true");
    el.appendChild(s);
  });
  return el.querySelectorAll(".ch");
}

function splitWords(el) {
  const nodes = [...el.childNodes];
  el.textContent = "";
  nodes.forEach((node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      node.textContent.split(/(\s+)/).forEach((w) => {
        if (!w) return;
        if (/^\s+$/.test(w)) { el.appendChild(document.createTextNode(" ")); return; }
        const s = document.createElement("span");
        s.className = "w";
        s.textContent = w;
        el.appendChild(s);
      });
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      const wrap = node.cloneNode(false);
      wrap.textContent = "";
      node.textContent.split(/(\s+)/).forEach((w) => {
        if (!w) return;
        if (/^\s+$/.test(w)) { wrap.appendChild(document.createTextNode(" ")); return; }
        const s = document.createElement("span");
        s.className = "w";
        s.textContent = w;
        wrap.appendChild(s);
      });
      el.appendChild(wrap);
    }
  });
  return el.querySelectorAll(".w");
}

/* ── Preloader → hero entrance ───────────── */
const preloader = document.getElementById("preloader");
const progressBar = document.getElementById("preloaderProgress");
const counter = document.getElementById("preloaderCounter");
const veil = document.getElementById("veil");

const heroChars = document.querySelectorAll(".hero .split-chars");
heroChars.forEach(splitChars);

const load = { v: 0 };
gsap.to(load, {
  v: 100,
  duration: prefersReduced ? 0.1 : 2.2,
  ease: "power2.inOut",
  onUpdate() {
    progressBar.style.width = load.v + "%";
    counter.textContent = String(Math.round(load.v)).padStart(2, "0");
  },
  onComplete: introSequence,
});

function introSequence() {
  const tl = gsap.timeline();
  tl.to(preloader.querySelector(".preloader__inner"), { opacity: 0, y: -30, duration: 0.6, ease: "power2.in" })
    .set(veil, { transformOrigin: "top", scaleY: 1 })
    .set(preloader, { display: "none" })
    .to(veil, { scaleY: 0, transformOrigin: "top", duration: 1.1, ease: "power4.inOut" })
    .from(".hero__eyebrow", { opacity: 0, y: 24, duration: 0.8, ease: "power3.out" }, "-=0.5")
    .from(".hero .split-chars .ch", {
      yPercent: 120, opacity: 0, rotateX: -50,
      stagger: 0.025, duration: 1.1, ease: "power4.out",
    }, "-=0.6")
    .from(".hero__sub", { opacity: 0, y: 26, duration: 0.9, ease: "power3.out" }, "-=0.7")
    .from(".hero__actions .btn", { opacity: 0, y: 22, stagger: 0.12, duration: 0.7, ease: "power3.out" }, "-=0.6")
    .from(".hero__scroll-hint", { opacity: 0, duration: 1 }, "-=0.4")
    .from(".nav", { y: -40, opacity: 0, duration: 0.8, ease: "power3.out" }, "-=0.9");
}

/* ── Gold veil sweep on in-page navigation ── */
document.querySelectorAll('a[href^="#"]').forEach((a) => {
  a.addEventListener("click", (e) => {
    const target = document.querySelector(a.getAttribute("href"));
    if (!target) return;
    e.preventDefault();
    if (prefersReduced) { target.scrollIntoView(); return; }
    const tl = gsap.timeline();
    tl.set(veil, { transformOrigin: "bottom" })
      .to(veil, { scaleY: 1, duration: 0.5, ease: "power3.in" })
      .add(() => {
        const y = target.getBoundingClientRect().top + window.scrollY;
        if (lenis) lenis.scrollTo(y, { immediate: true }); else window.scrollTo(0, y);
      })
      .set(veil, { transformOrigin: "top" })
      .to(veil, { scaleY: 0, duration: 0.7, ease: "power3.out" });
  });
});

/* ── Custom cursor ───────────────────────── */
const cursor = document.getElementById("cursor");
const cursorDot = document.getElementById("cursorDot");
if (window.matchMedia("(hover: hover)").matches) {
  const pos = { x: innerWidth / 2, y: innerHeight / 2 };
  const target = { ...pos };
  addEventListener("mousemove", (e) => {
    target.x = e.clientX; target.y = e.clientY;
    cursorDot.style.left = e.clientX + "px";
    cursorDot.style.top = e.clientY + "px";
  });
  gsap.ticker.add(() => {
    pos.x += (target.x - pos.x) * 0.16;
    pos.y += (target.y - pos.y) * 0.16;
    cursor.style.left = pos.x + "px";
    cursor.style.top = pos.y + "px";
  });
  document.querySelectorAll("[data-cursor]").forEach((el) => {
    const mode = el.dataset.cursor === "view" ? "is-view" : "is-hover";
    el.addEventListener("mouseenter", () => cursor.classList.add(mode));
    el.addEventListener("mouseleave", () => cursor.classList.remove(mode));
  });
}

/* ── Nav scrolled state ──────────────────── */
ScrollTrigger.create({
  start: 80,
  onUpdate: (self) => document.getElementById("nav").classList.toggle("is-scrolled", self.scroll() > 80),
});

/* ── Hero parallax ───────────────────────── */
gsap.to(".hero__video", {
  scale: 1.18, yPercent: 10, ease: "none",
  scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true },
});
gsap.to(".hero__content", {
  yPercent: -18, opacity: 0.15, ease: "none",
  scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom 30%", scrub: true },
});

/* ── Marquee scroll-velocity drift ───────── */
const marquee = document.getElementById("marqueeTrack");
if (marquee) {
  const tween = gsap.to(marquee, { xPercent: -50, repeat: -1, ease: "none", duration: 28 });
  ScrollTrigger.create({
    onUpdate: (self) => {
      gsap.to(tween, { timeScale: 1 + Math.min(Math.abs(self.getVelocity()) / 900, 4), duration: 0.3, overwrite: true });
    },
  });
}

/* ── Word reveals (manifesto + quote) ────── */
document.querySelectorAll(".reveal-words").forEach((el) => {
  const words = splitWords(el);
  gsap.fromTo(words,
    { opacity: 0.12, y: 8 },
    {
      opacity: 1, y: 0, stagger: 0.04, ease: "none",
      scrollTrigger: { trigger: el, start: "top 80%", end: "top 35%", scrub: true },
    });
});

/* ── Section titles char reveal ──────────── */
document.querySelectorAll(".split-chars-title").forEach((el) => {
  const chars = splitChars(el);
  gsap.from(chars, {
    yPercent: 110, opacity: 0, stagger: 0.03, duration: 0.9, ease: "power4.out",
    scrollTrigger: { trigger: el, start: "top 85%" },
  });
});

/* ── Generic section element reveals ─────── */
gsap.utils.toArray(".service-card, .work-item, .price-card, .stat, .section__sub, .section__index").forEach((el) => {
  gsap.from(el, {
    y: 50, opacity: 0, duration: 1, ease: "power3.out",
    scrollTrigger: { trigger: el, start: "top 90%" },
  });
});

/* ── Service card spotlight follows mouse ── */
document.querySelectorAll(".service-card").forEach((card) => {
  card.addEventListener("mousemove", (e) => {
    const r = card.getBoundingClientRect();
    card.style.setProperty("--mx", e.clientX - r.left + "px");
    card.style.setProperty("--my", e.clientY - r.top + "px");
  });
});

/* ── Stats counters ──────────────────────── */
document.querySelectorAll(".stat__value").forEach((el) => {
  const end = +el.dataset.count;
  ScrollTrigger.create({
    trigger: el, start: "top 88%", once: true,
    onEnter: () => {
      const o = { v: 0 };
      gsap.to(o, {
        v: end, duration: 2, ease: "power3.out",
        onUpdate: () => (el.textContent = Math.round(o.v)),
      });
    },
  });
});

/* ── Craft section: pinned cinematic pass ── */
gsap.timeline({
  scrollTrigger: { trigger: ".craft", start: "top top", end: "bottom bottom", scrub: true },
})
  .fromTo(".craft__video", { scale: 1.25, opacity: 0.2 }, { scale: 1, opacity: 0.55, ease: "none" }, 0)
  .fromTo(".craft__copy", { opacity: 0, x: -60 }, { opacity: 1, x: 0, ease: "none" }, 0.05)
  .to(".craft__copy", { opacity: 1, ease: "none" }, 0.8);

/* ── Three.js: interactive gold artifact ─── */
(function initCraft3D() {
  const canvas = document.getElementById("craftCanvas");
  if (!canvas || !window.THREE || prefersReduced) return;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  camera.position.set(0, 0, 7);

  // Gold artifact — torus knot echoing the Higgsfield-generated sculpture
  const geo = new THREE.TorusKnotGeometry(1.35, 0.4, 360, 48, 2, 3);
  const mat = new THREE.MeshPhysicalMaterial({
    color: 0xd4af37, metalness: 1, roughness: 0.18,
    clearcoat: 0.6, clearcoatRoughness: 0.25,
    emissive: 0x2a1f05, emissiveIntensity: 0.4,
  });
  const knot = new THREE.Mesh(geo, mat);
  scene.add(knot);

  // Ambient golden particles
  const pGeo = new THREE.BufferGeometry();
  const N = 350, positions = new Float32Array(N * 3);
  for (let i = 0; i < N * 3; i++) positions[i] = (Math.random() - 0.5) * 16;
  pGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const particles = new THREE.Points(pGeo, new THREE.PointsMaterial({ color: 0xd4af37, size: 0.025, transparent: true, opacity: 0.55 }));
  scene.add(particles);

  scene.add(new THREE.AmbientLight(0x332b14, 1.4));
  const key = new THREE.DirectionalLight(0xfff2cc, 2.6); key.position.set(4, 5, 6); scene.add(key);
  const rim = new THREE.DirectionalLight(0xd4af37, 1.8); rim.position.set(-5, -2, -4); scene.add(rim);
  const fill = new THREE.PointLight(0xf1d27c, 1.2, 30); fill.position.set(0, -4, 3); scene.add(fill);

  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    // keep the artifact right-of-center on wide screens
    knot.position.x = w > 900 ? 1.9 : 0;
    particles.position.x = knot.position.x;
  }
  addEventListener("resize", resize);
  resize();

  // Drag + inertia
  let dragging = false, px = 0, py = 0, vx = 0, vy = 0;
  const down = (x, y) => { dragging = true; px = x; py = y; };
  const move = (x, y) => {
    if (!dragging) return;
    vx = (x - px) * 0.006; vy = (y - py) * 0.006;
    px = x; py = y;
  };
  canvas.addEventListener("pointerdown", (e) => down(e.clientX, e.clientY));
  addEventListener("pointermove", (e) => move(e.clientX, e.clientY));
  addEventListener("pointerup", () => (dragging = false));
  canvas.style.touchAction = "pan-y";

  // Scroll-linked rotation
  let scrollSpin = 0;
  ScrollTrigger.create({
    trigger: ".craft", start: "top bottom", end: "bottom top", scrub: true,
    onUpdate: (self) => (scrollSpin = self.progress * Math.PI * 2),
  });

  const clock = new THREE.Clock();
  (function tick() {
    const t = clock.getElapsedTime();
    knot.rotation.y += 0.0035 + vx;
    knot.rotation.x += vy;
    knot.rotation.z = scrollSpin * 0.25;
    vx *= 0.95; vy *= 0.95;
    knot.position.y = Math.sin(t * 0.8) * 0.15;
    particles.rotation.y = t * 0.02;
    renderer.render(scene, camera);
    requestAnimationFrame(tick);
  })();
})();
