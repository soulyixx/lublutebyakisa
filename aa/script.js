/* ===== ФОТО ДЛЯ ГАЛЕРЕИ ===== */
const GALLERY = [
  { src: "assets/images/kotiki.jpg" },
  { src: "assets/images/hugs.jpg", caption: "" },
  { src: "assets/images/parniiskini.jpg" },
  { src: "assets/images/yaievaraduga.jpg" },
  { src: "assets/images/streak.jpg" },
  { src: "assets/images/yaievaai.jpg" },
  { src: "assets/images/couplepfppusheen.jpg" },
  { src: "assets/images/nakrovati.jpg" },
  { src: "assets/images/yaievariba.jpg" },
  { src: "assets/images/chervyakmilii.jpg" },
];

const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;


/* --- Фоновые полупрозрачные сердечки и звёздочки --- */
(function () {
  const box = document.getElementById("decor"); if (!box) return;
  const HEART = '<svg viewBox="0 0 24 24"><path d="M12 21s-7.5-4.6-9.6-9.3C1 8.6 2.9 5 6.4 5c2 0 3.6 1 5.6 3.1C14 6 15.6 5 17.6 5c3.5 0 5.4 3.6 4 6.7C19.5 16.4 12 21 12 21z"/></svg>';
  const STAR = '<svg viewBox="0 0 24 24"><path d="M12 2l2.6 6.6L21.5 9.3l-5.3 4.6 1.7 7L12 17.3 6.1 20.9l1.7-7L2.5 9.3l6.9-.7z"/></svg>';
  const colors = ["#D6AEBB", "#9EADBF", "#AAA5AE", "#c49aa9", "#8497ad"];
  const n = innerWidth < 700 ? 12 : 20;
  for (let i = 0; i < n; i++) {
    const s = document.createElement("span"), size = 12 + Math.random() * 26;
    s.innerHTML = i % 3 ? HEART : STAR;
    if (i % 3 === 0) s.innerHTML = STAR;
    s.style.cssText = `left:${Math.random() * 96}%;top:${Math.random() * 96}%;width:${size}px;height:${size}px;` +
      `color:${colors[i % colors.length]};opacity:${.12 + Math.random() * .18};--d:${12 + Math.random() * 12}s;` +
      `--dl:${-Math.random() * 12}s;--dx:${(Math.random() - .5) * 40}px;--r0:${-15 + Math.random() * 10}deg;--r1:${5 + Math.random() * 10}deg`;
    box.appendChild(s);
  }
})();

/* --- Галерея из массива --- */
const gal = document.getElementById("gallery");
GALLERY.forEach(({ src, caption }) => {
  const f = document.createElement("figure");
  f.className = "photo reveal";
  f.innerHTML = `<img src="${src}" alt="Наше фото" loading="lazy" decoding="async">` +
    (caption ? `<figcaption>${caption}</figcaption>` : "");
  gal.appendChild(f);
});

/* --- Если фото нет --- */
document.querySelectorAll(".photo").forEach(fig => {
  const img = fig.querySelector("img");
  fig.dataset.path = "Вставь фото: " + img.getAttribute("src");
  const miss = () => fig.classList.add("missing");
  img.addEventListener("error", miss);
  if (img.complete && !img.naturalWidth) miss();
});

/* --- Плавное появление при прокрутке --- */
if (!("IntersectionObserver" in window)) document.querySelectorAll(".reveal").forEach(el => el.classList.add("in"));
const io = "IntersectionObserver" in window ? new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
}), { threshold: .1, rootMargin: "0px 0px -6% 0px" }) : null;
if (io) document.querySelectorAll(".reveal").forEach(el => io.observe(el));

/* --- Музыка (включается кнопкой — так требуют браузеры) --- */
const bgm = document.getElementById("bgm"), mb = document.getElementById("musicBtn");
mb.addEventListener("click", () => {
  const on = mb.getAttribute("aria-pressed") === "true";
  if (on) { bgm.pause(); } else { bgm.volume = .6; bgm.play().catch(() => {}); }
  mb.setAttribute("aria-pressed", String(!on));
  mb.setAttribute("aria-label", on ? "Включить музыку" : "Выключить музыку");
});

/* --- Большое 3D-сердце из светящихся частиц --- */
(function () {
  const cv = document.getElementById("heart3d"), ctx = cv.getContext("2d");
  const P = [], N = innerWidth < 700 ? 1100 : 2000;
  // Точки на «надутой» поверхности сердца: контур масштабируется по cos(φ), глубина по sin(φ)
  for (let i = 0; i < N; i++) {
    const t = Math.random() * Math.PI * 2, f = Math.asin(Math.random() * 2 - 1);
    const hx = 16 * Math.pow(Math.sin(t), 3);
    const hy = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
    const k = Math.cos(f);
    P.push({ x: hx * k, y: -hy * k + 1, z: Math.sin(f) * 8, s: Math.random() });
  }
  let W, H, dpr, vis = false, tiltX = 0, tiltY = 0, tx = 0, ty = 0;
  const size = () => {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr;
  };
  size(); addEventListener("resize", size); addEventListener("orientationchange", () => setTimeout(size, 300));
  addEventListener("pointermove", e => { if (e.pointerType === "touch") return; tx = (e.clientX / innerWidth - .5) * .6; ty = (e.clientY / innerHeight - .5) * .4; });
  new IntersectionObserver(e => { vis = e[0].isIntersecting; if (vis) requestAnimationFrame(draw); }).observe(cv);

  function draw(ms) {
    if (!vis) return;
    const t = ms / 1000;
    tiltX += (tx - tiltX) * .05; tiltY += (ty - tiltY) * .05;
    const beat = 1 + .06 * Math.pow(Math.sin(t * 2.4), 8) + .03 * Math.sin(t * 2.4);
    const ang = reduce ? tiltX : Math.sin(t * .35) * .8 + tiltX;
    const ca = Math.cos(ang), sa = Math.sin(ang), cb = Math.cos(tiltY), sb = Math.sin(tiltY);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = "lighter";
    const sc = W / 44 * beat;
    for (const p of P) {
      let x = p.x * ca + p.z * sa, z = -p.x * sa + p.z * ca, y = p.y;
      const y2 = y * cb - z * sb, z2 = y * sb + z * cb;
      const persp = 60 / (60 - z2);
      const X = W / 2 + x * sc * persp, Y = H / 2 + y2 * sc * persp;
      const d = (z2 + 10) / 20;                         // 0 — дальние точки, 1 — ближние
      const r = (.7 + p.s * 1.4) * persp * (W / 500);
      const tw = reduce ? 1 : .75 + .25 * Math.sin(t * 2 + p.s * 40);
      ctx.fillStyle = `rgba(${Math.round(158 + 56 * d)},${Math.round(173 + d)},${Math.round(191 - 4 * d)},${(.2 + .55 * d) * tw})`;
      ctx.beginPath(); ctx.arc(X, Y, r, 0, 6.283); ctx.fill();
    }
    // мягкое свечение
    const g = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, W * .45);
    g.addColorStop(0, "rgba(214,174,187,.10)"); g.addColorStop(1, "rgba(214,174,187,0)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    requestAnimationFrame(draw);
  }
})();
