// Funções compartilhadas pelas páginas do Capítulo 1.
const R = 8.314;          // J K⁻¹ mol⁻¹
const RA = 0.082057;      // dm³ atm K⁻¹ mol⁻¹
const $ = id => document.getElementById(id);
const fmt = (x, d = 2) => Number.isFinite(x) ? x.toLocaleString("pt-BR", { minimumFractionDigits: d, maximumFractionDigits: d }) : "—";
const still = matchMedia("(prefers-reduced-motion: reduce)");

function nice(x) { const e = 10 ** Math.floor(Math.log10(x)), m = x / e; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * e; }

// Lê a cor resolvida de uma variável CSS (para o canvas).
const _probe = document.createElement("span");
function col(v) { if (!_probe.isConnected) document.body.appendChild(_probe); _probe.style.color = `var(${v})`; return getComputedStyle(_probe).color; }

// Cor por temperatura: azul (frio) → vermelho (quente).
function tcolor(T, t0 = 150, t1 = 700) {
  const t = Math.max(0, Math.min(1, (T - t0) / (t1 - t0))), a = [37, 99, 201], b = [214, 58, 42];
  return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(",")})`;
}

// Moldura de gráfico em SVG: devolve escalas e o início do conteúdo.
function frame(svg, o) {
  const W = svg.clientWidth || 600, H = Math.round(Math.min(Math.max(W * (o.ratio || .66), 260), 470));
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`); svg.style.height = H + "px";
  const m = { l: 56, r: o.r ?? 20, t: 14, b: 46 }, pw = W - m.l - m.r, ph = H - m.t - m.b;
  const x = v => m.l + (v - o.x0) / (o.x1 - o.x0) * pw, y = v => m.t + ph - (v - o.y0) / (o.y1 - o.y0) * ph;
  const id = svg.id + "c";
  let h = `<defs><clipPath id="${id}"><rect x="${m.l}" y="${m.t}" width="${pw}" height="${ph}"/></clipPath>
<marker id="${svg.id}ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--ink)"/></marker></defs>`;
  const ys = o.ys || nice((o.y1 - o.y0) / 5), xs = o.xs || nice((o.x1 - o.x0) / 6);
  const dec = s => s >= 1 ? 0 : Math.abs(s * 10 - Math.round(s * 10)) < 1e-9 ? 1 : 2;
  for (let v = Math.ceil(o.y0 / ys) * ys; v <= o.y1 + 1e-9; v += ys)
    h += `<line x1="${m.l}" x2="${m.l + pw}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="${m.l - 8}" y="${y(v) + 4}" text-anchor="end">${fmt(v, dec(ys))}</text>`;
  for (let v = Math.ceil(o.x0 / xs) * xs; v <= o.x1 + 1e-9; v += xs)
    h += `<text x="${x(v)}" y="${m.t + ph + 20}" text-anchor="middle">${fmt(v, dec(xs))}</text>`;
  h += `<line x1="${m.l}" x2="${m.l + pw}" y1="${m.t + ph}" y2="${m.t + ph}" stroke="var(--mut)"/><line x1="${m.l}" x2="${m.l}" y1="${m.t}" y2="${m.t + ph}" stroke="var(--mut)"/>`;
  h += `<text x="${m.l + pw}" y="${H - 6}" text-anchor="end">${o.xl}</text><text x="${m.l + 6}" y="${m.t + 13}">${o.yl}</text>`;
  const path = pts => pts.map((p, i) => (i ? "L" : "M") + x(p[0]).toFixed(1) + " " + y(p[1]).toFixed(1)).join("");
  return { x, y, W, H, m, pw, ph, h, clip: `clip-path="url(#${id})"`, path, ar: `url(#${svg.id}ar)` };
}

// Canvas nítido em telas de alta densidade.
function canvasFit(cv, ratio, onSize) {
  const c = { ctx: cv.getContext("2d"), w: 300, h: 200 };
  const fit = () => { const r = devicePixelRatio || 1; c.w = cv.clientWidth || 300; c.h = Math.round(Math.min(Math.max(c.w * ratio, 220), 420)); cv.style.height = c.h + "px"; cv.width = c.w * r; cv.height = c.h * r; c.ctx.setTransform(r, 0, 0, r, 0, 0); onSize && onSize(); };
  const obs = new ResizeObserver(fit); obs.observe(cv); fit();
  return c;
}

// Partículas com posição normalizada (u, v ∈ [0, 1]) dentro de uma região retangular.
function makeParts(N) { return Array.from({ length: N }, () => ({ u: Math.random(), v: Math.random(), a: Math.random() * 6.2832, s: .55 + Math.random() * .9 })); }
function stepParts(ps, dt, w, h, speed) {
  if (still.matches) return;
  for (const p of ps) {
    p.u += Math.cos(p.a) * p.s * speed * dt * 70 / Math.max(w, 12);
    p.v += Math.sin(p.a) * p.s * speed * dt * 70 / Math.max(h, 12);
    if (p.u < 0 || p.u > 1) { p.a = Math.PI - p.a; p.u = Math.max(0, Math.min(1, p.u)); }
    if (p.v < 0 || p.v > 1) { p.a = -p.a; p.v = Math.max(0, Math.min(1, p.v)); }
  }
}
function drawParts(ctx, ps, x, y, w, h, color, r = 3.2) {
  ctx.fillStyle = color;
  for (const p of ps) { ctx.beginPath(); ctx.arc(x + r + p.u * (w - 2 * r), y + r + p.v * (h - 2 * r), r, 0, 6.2832); ctx.fill(); }
}

// Raízes reais de a x³ + b x² + c x + d = 0, em ordem crescente.
function cubic(a, b, c, d) {
  b /= a; c /= a; d /= a;
  const p = c - b * b / 3, q = 2 * b * b * b / 27 - b * c / 3 + d, s = -b / 3, D = q * q / 4 + p * p * p / 27;
  if (D > 1e-14) { const u = Math.cbrt(-q / 2 + Math.sqrt(D)), v = Math.cbrt(-q / 2 - Math.sqrt(D)); return [u + v + s]; }
  if (Math.abs(p) < 1e-14) return [s];
  const r = 2 * Math.sqrt(-p / 3), phi = Math.acos(Math.max(-1, Math.min(1, 3 * q / (p * r)))) / 3;
  return [0, 1, 2].map(k => r * Math.cos(phi - 2 * Math.PI * k / 3) + s).sort((m, n) => m - n);
}

// Laço de animação com dt em segundos.
function loop(fn) { let last = performance.now(); const f = t => { const dt = Math.min(.05, (t - last) / 1000); last = t; fn(dt); requestAnimationFrame(f); }; requestAnimationFrame(f); }

// Navegação do capítulo.
const CAP1 = [
  ["equilibrio.html", "1.1", "Pressão, temperatura e equilíbrio"],
  ["gas-perfeito.html", "1.2", "As leis dos gases"],
  ["misturas.html", "1.2", "Misturas e pressões parciais"],
  ["fator-z.html", "1.3", "Gases reais: o fator de compressibilidade"],
  ["van-der-waals.html", "1.4", "Van der Waals e o ponto crítico"]
];
function chapterNav() {
  const here = location.pathname.split("/").pop(), i = CAP1.findIndex(p => p[0] === here);
  const top = document.querySelector("nav.top"), pg = document.querySelector(".pager");
  if (top) top.innerHTML = `<a href="../index.html">Termodinâmica visual</a><span><b>Cap. 1 · Propriedades dos gases</b> · ${i + 1} de ${CAP1.length}</span>`;
  if (pg) {
    const a = CAP1[i - 1], b = CAP1[i + 1];
    pg.innerHTML = (a ? `<a href="${a[0]}"><span>Anterior</span>← ${a[2]}</a>` : `<a href="../index.html"><span>Início</span>← Todos os tópicos</a>`) +
      (b ? `<a href="${b[0]}" style="text-align:right"><span>Próximo</span>${b[2]} →</a>` : `<a href="../index.html" style="text-align:right"><span>Fim do capítulo</span>Todos os tópicos →</a>`);
  }
}
document.addEventListener("DOMContentLoaded", chapterNav);
