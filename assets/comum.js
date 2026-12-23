// Funções compartilhadas por todas as páginas.
const R = 8.314;          // J K⁻¹ mol⁻¹
const RA = 0.082057;      // dm³ atm K⁻¹ mol⁻¹
const ATM = 101.325;      // J por dm³ atm
const ML = 50, MR = 18;   // margens comuns: é o que mantém o cilindro alinhado ao eixo do gráfico
const $ = id => document.getElementById(id);
const fmt = (x, d = 2) => Number.isFinite(x) ? (Math.abs(x) < .5 * 10 ** -d ? 0 : x).toLocaleString("pt-BR", { minimumFractionDigits: d, maximumFractionDigits: d }).replace("-", "−") : "–";
const still = matchMedia("(prefers-reduced-motion: reduce)");
const lim = (x, a, b) => Math.max(a, Math.min(b, x));
function nice(x) { const e = 10 ** Math.floor(Math.log10(x)), m = x / e; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * e; }

// ---------- Gases: fórmula, massa molar (g/mol), a (atm dm⁶ mol⁻²), b (dm³ mol⁻¹) e forma da molécula
const GAS = {
  H2: { f: "H<sub>2</sub>", M: 2.016, a: .2420, b: .0265, m: "2", r: .8 },
  He: { f: "He", M: 4.003, a: .0341, b: .0238, m: "1", r: .9 },
  N2: { f: "N<sub>2</sub>", M: 28.01, a: 1.352, b: .0387, m: "2", r: 1 },
  O2: { f: "O<sub>2</sub>", M: 32.00, m: "2", r: 1 },
  Ar: { f: "Ar", M: 39.95, a: 1.337, b: .0320, m: "1", r: 1.35 },
  Xe: { f: "Xe", M: 131.3, a: 4.137, b: .0516, m: "1", r: 1.7 },
  CH4: { f: "CH<sub>4</sub>", M: 16.04, a: 2.273, b: .0431, m: "CH4", r: 1.05 },
  CO2: { f: "CO<sub>2</sub>", M: 44.01, a: 3.610, b: .0429, m: "CO2", r: 1 },
  NH3: { f: "NH<sub>3</sub>", M: 17.03, a: 4.169, b: .0371, m: "NH3", r: 1.05 }
};
const svgF = k => GAS[k].f.replace(/<sub>(.*?)<\/sub>/g, '<tspan dy="4" font-size="11">$1</tspan><tspan dy="-4">&#8203;</tspan>');
const volta = (n, d, r, f = 0) => Array.from({ length: n }, (_, i) => [d * Math.cos(f + i * 2 * Math.PI / n), d * Math.sin(f + i * 2 * Math.PI / n), r]);
const FORMA = { "1": [[0, 0, 1]], "2": [[-.72, 0, 1], [.72, 0, 1]], CO2: [[-1.4, 0, .88], [1.4, 0, .88], [0, 0, 1]], NH3: [...volta(3, 1.15, .62), [0, 0, 1.1]], CH4: [...volta(4, 1.15, .6), [0, 0, 1.1]] };

// ---------- Cor = temperatura, na mesma escala em todo o site (150 K a 700 K)
const RAMPA = [[35, 64, 217], [156, 36, 150], [220, 52, 18]];
function rampa(t) { t = lim(t, 0, 1) * 2; const k = t < 1 ? 0 : 1, a = RAMPA[k], b = RAMPA[k + 1], u = t - k; return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * u)).join(",")})`; }
const tcolor = T => rampa((T - 150) / 550);
const tlinha = T => { const c = tcolor(T); return `light-dark(${c},color-mix(in oklab,${c} 60%,#fff))`; };   // a mesma cor, legível em linhas e textos no modo escuro
const poeT = T => document.documentElement.style.setProperty("--T", tcolor(T));      // a página toda acompanha o gás
function trilhoT(el, T0, T1) { el.style.setProperty("--trk", `linear-gradient(90deg,${Array.from({ length: 9 }, (_, i) => tcolor(T0 + (T1 - T0) * i / 8)).join(",")})`); }
function marca(el, v, html) {   // pequena marca sobre o trilho de um controle
  let m = el.parentNode.querySelector(".marca"); if (!m) { m = document.createElement("span"); m.className = "marca"; el.parentNode.append(m); }
  const f = (v - el.min) / (el.max - el.min); m.hidden = f < 0 || f > 1; m.style.left = `calc(12px + (100% - 24px) * ${f})`; m.innerHTML = html;
}
const _probe = document.createElement("span");
function col(v) { if (!_probe.isConnected) document.body.appendChild(_probe); _probe.style.color = `var(${v})`; return getComputedStyle(_probe).color; }

// ---------- Marca: o hexágono é o recipiente e toma a cor da temperatura (--T); as moléculas ficam brancas
const LOGO = `<svg viewBox="0 0 57.647125 63.849319" aria-hidden="true"><g transform="matrix(.74297893 0 0 .74297893 -49.189106 -78.407666)"><path fill="var(--T)" d="M104.99984,105.53148 a 11.815633,11.815633 0 0 0 -5.907833,1.58303 l -26.978923,15.5764 a 11.815633,11.815633 0 0 0 -5.907834,10.23264 v 31.1528 a 11.815634,11.815634 0 0 0 5.907834,10.23264 l 26.978923,15.5764 a 11.815633,11.815633 0 0 0 11.815673,0 l 26.97892,-15.5764 a 11.815633,11.815633 0 0 0 5.90783,-10.23264 v -31.1528 a 11.815633,11.815633 0 0 0 -5.90783,-10.23264 l -26.97892,-15.5764 a 11.815633,11.815633 0 0 0 -5.90784,-1.58303z"/><path fill="#fff" d="M104.99984,124.27672 c 1.57184,0 2.93881,0.4094 4.15371,1.13093 a 12.04475,12.04475 0 0 0 10.43782,0.89932 c 0.71485,-0.27228 1.47411,-0.42149 2.32238,-0.42149 3.74489,0 6.54007,2.79518 6.54007,6.54007 0,3.74488 -2.79519,6.54076 -6.54007,6.54076 -0.25169,0 -0.49568,-0.0135 -0.73379,-0.0396 a 12.04475,12.04475 0 0 0 -10.17769,20.12795 c 1.34472,1.4614 2.1464,3.31459 2.1464,5.51834 0,4.66394 -3.48294,8.15022 -8.14883,8.15022 -4.66589,0 -8.148831,-3.48628 -8.148831,-8.15022 0,-2.20375 0.80238,-4.05694 2.147102,-5.51834 A 12.04475,12.04475 0 0 0 88.820416,138.92667 c -0.238109,0.026 -0.482108,0.0396 -0.733784,0.0396 -3.744884,0 -6.540766,-2.79589 -6.540766,-6.54076 0,-3.7449 2.795868,-6.54007 6.540766,-6.54007 0.848247,0 1.606841,0.14921 2.32168,0.42149 a 12.04475,12.04475 0 0 0 10.437818,-0.89932 c 1.21491,-0.72153 2.58188,-1.13093 4.15371,-1.13093zM120.78212,146.75069 a 4.8276743,4.8276743 0 0 1 4.82767,4.82767 4.8276743,4.8276743 0 0 1 -4.82767,4.82768 4.8276743,4.8276743 0 0 1 -4.82768,-4.82768 4.8276743,4.8276743 0 0 1 4.82768,-4.82767z"/></g></svg>`;
if (!document.querySelector('link[rel~="icon"]')) document.head.append(Object.assign(document.createElement("link"), { rel: "icon", type: "image/svg+xml", href: new URL("favicon.svg", document.currentScript.src).href }));

// ---------- Moldura de gráfico em SVG
function frame(svg, o) {
  const W = svg.clientWidth || 600, H = o.H || Math.round(lim(W * .46, 250, 350));
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`); svg.style.height = H + "px";
  const m = { l: o.l ?? ML, r: o.r ?? MR, t: o.t ?? 24, b: 44 }, pw = W - m.l - m.r, ph = H - m.t - m.b;
  const x = v => m.l + (v - o.x0) / (o.x1 - o.x0) * pw, y = v => m.t + ph - (v - o.y0) / (o.y1 - o.y0) * ph, id = svg.id + "c";
  let h = `<defs><clipPath id="${id}"><rect x="${m.l}" y="${m.t}" width="${pw}" height="${ph}"/></clipPath><marker id="${svg.id}ar" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--ink)"/></marker></defs>`;
  const ys = o.ys || nice((o.y1 - o.y0) / 5), xs = o.xs || nice((o.x1 - o.x0) / (pw < 420 ? 4 : 8));
  const dec = s => [0, 1, 2, 3].find(d => Math.abs(s * 10 ** d - Math.round(s * 10 ** d)) < 1e-9) ?? 3;
  for (let v = Math.ceil(o.y0 / ys - 1e-9) * ys; v <= o.y1 + 1e-9; v += ys)
    h += `<line x1="${m.l}" x2="${m.l + pw}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="${m.l - 8}" y="${y(v) + 5}" text-anchor="end">${fmt(v, dec(ys))}</text>`;
  if (!o.semx) for (let v = Math.ceil(o.x0 / xs - 1e-9) * xs; v <= o.x1 + 1e-9; v += xs)
    if (!o.xl || x(v) < m.l + pw - (o.folga ?? 78)) h += `<line x1="${x(v)}" x2="${x(v)}" y1="${m.t + ph}" y2="${m.t + ph + 5}" stroke="var(--ink)"/><text x="${x(v)}" y="${m.t + ph + 22}" text-anchor="middle">${fmt(v, dec(xs))}</text>`;
  h += `<path d="M${m.l} ${m.t}V${m.t + ph}H${m.l + pw}" fill="none" stroke="var(--ink)" stroke-width="1.5"/>`;
  h += `<text class="n" x="${m.l + pw}" y="${m.t + ph + 22}" text-anchor="end">${o.xl || ""}</text><text class="n" x="${o.yx ?? 4}" y="14">${o.yl || ""}</text>`;
  const path = pts => pts.map((p, i) => (i ? "L" : "M") + x(p[0]).toFixed(1) + " " + y(p[1]).toFixed(1)).join("");
  return { x, y, W, H, m, pw, ph, h, clip: `clip-path="url(#${id})"`, path, ar: `url(#${svg.id}ar)` };
}
const v_ = (s, sub = "") => `<tspan class="v">${s}</tspan>${sub ? `<tspan dy="4" font-size="11">${sub}</tspan><tspan dy="-4">&#8203;</tspan>` : ""}`;
const ponto = (x, y, c) => `<circle cx="${x}" cy="${y}" r="9" fill="${c}" stroke="var(--bg)" stroke-width="3"/><circle cx="${x}" cy="${y}" r="10.5" fill="none" stroke="var(--ink)" stroke-width="1.5"/>`;

// ---------- Canvas nítido e arraste direto
function canvasFit(cv) {
  const c = { ctx: cv.getContext("2d"), w: 300, h: 200 };
  const fit = () => { const r = devicePixelRatio || 1; c.w = cv.clientWidth || 300; c.h = cv.clientHeight || 160; cv.width = c.w * r; cv.height = c.h * r; c.ctx.setTransform(r, 0, 0, r, 0, 0); };
  new ResizeObserver(fit).observe(cv); fit(); return c;
}
function arrasta(el, fn) {
  let on = false; const go = e => { const b = el.getBoundingClientRect(); fn(e.clientX - b.left, e.clientY - b.top); };
  el.addEventListener("pointerdown", e => { on = true; el.setPointerCapture(e.pointerId); go(e); });
  el.addEventListener("pointermove", e => on && go(e));
  for (const n of ["pointerup", "pointercancel"]) el.addEventListener(n, () => on = false);
}

// ---------- Moléculas: posição normalizada (u, v) dentro da região do gás
function makeParts(N) { return Array.from({ length: N }, () => ({ u: Math.random(), v: Math.random(), a: Math.random() * 6.2832, s: .55 + Math.random() * .9, g: Math.random() * 6.28, w: Math.random() * 3 - 1.5 })); }
function stepParts(ps, dt, w, h, speed) {
  if (still.matches) return;
  for (const p of ps) {
    p.u += Math.cos(p.a) * p.s * speed * dt * 80 / Math.max(w, 12); p.v += Math.sin(p.a) * p.s * speed * dt * 80 / Math.max(h, 12); p.g += p.w * speed * dt;
    if (p.u < 0 || p.u > 1) { p.a = Math.PI - p.a; p.u = lim(p.u, 0, 1); }
    if (p.v < 0 || p.v > 1) { p.a = -p.a; p.v = lim(p.v, 0, 1); }
  }
}
const veloc = (k, T) => Math.sqrt(T / 300) * lim(Math.sqrt(28 / GAS[k].M), .55, 2.2);   // √(T/M), com limite para não sumir da vista
function mol(ctx, k, x, y, g, r, cor, borda) {
  const G = GAS[k]; r *= G.r; ctx.fillStyle = cor; ctx.strokeStyle = borda; ctx.lineWidth = 1;
  const c = Math.cos(g), s = Math.sin(g);
  for (const [a, b, q] of FORMA[G.m]) { ctx.beginPath(); ctx.arc(x + (a * c - b * s) * r, y + (a * s + b * c) * r, q * r, 0, 6.2832); ctx.fill(); ctx.stroke(); }
}
function drawParts(ctx, ps, k, x, y, w, h, o = {}) {
  const r = o.r || 3.6, e = r * 2.3;
  for (const p of ps) mol(ctx, k, x + e + p.u * Math.max(w - 2 * e, 0), y + e + p.v * Math.max(h - 2 * e, 0), p.g, r, o.cor || "#fff", o.borda || "rgba(0,0,0,.25)");
}
// Cilindro deitado: parede em x0, pistão em xp. O gás é o campo de cor.
function cilindro(ctx, { x0, xp, x1, top, bot, T, gas, ps, r, alca = true, liq }) {
  const ink = col("--ink"), bg = col("--bg"), H = bot - top;
  ctx.fillStyle = col("--campo"); ctx.fillRect(xp, top, x1 - xp, H);
  ctx.fillStyle = tcolor(T); ctx.fillRect(x0, top, xp - x0, H);
  if (liq) liq(ctx); else drawParts(ctx, ps, gas, x0, top, xp - x0, H, { r });
  ctx.fillStyle = ink; ctx.fillRect(xp, (top + bot) / 2 - 4, x1 - xp, 8); ctx.fillRect(xp, top, 11, H);
  ctx.strokeStyle = ink; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x1, top - 2); ctx.lineTo(x0 - 2, top - 2); ctx.lineTo(x0 - 2, bot + 2); ctx.lineTo(x1, bot + 2); ctx.stroke();
  if (alca) {
    const cx = xp + 5.5, cy = (top + bot) / 2; ctx.fillStyle = bg; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(cx - 17, cy - 17, 34, 34, 17); ctx.fill(); ctx.stroke();
    ctx.fillStyle = ink; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx + s * 11, cy); ctx.lineTo(cx + s * 4, cy - 5); ctx.lineTo(cx + s * 4, cy + 5); ctx.fill(); }
  }
}

// ---------- Equação cúbica e van der Waals em coordenadas reduzidas
function cubic(a, b, c, d) {
  b /= a; c /= a; d /= a;
  const p = c - b * b / 3, q = 2 * b * b * b / 27 - b * c / 3 + d, s = -b / 3, D = q * q / 4 + p * p * p / 27;
  if (D > 1e-14) { const u = Math.cbrt(-q / 2 + Math.sqrt(D)), v = Math.cbrt(-q / 2 - Math.sqrt(D)); return [u + v + s]; }
  if (Math.abs(p) < 1e-14) return [s];
  const r = 2 * Math.sqrt(-p / 3), phi = Math.acos(lim(3 * q / (p * r), -1, 1)) / 3;
  return [0, 1, 2].map(k => r * Math.cos(phi - 2 * Math.PI * k / 3) + s).sort((m, n) => m - n);
}
const pvdw = (V, T) => 8 * T / (3 * V - 1) - 3 / (V * V);
const _sat = new Map();
function sat(T) {          // pressão de vapor e volumes do líquido e do vapor (construção de Maxwell)
  if (T >= 1) return null;
  const k = T.toFixed(4); if (_sat.has(k)) return _sat.get(k);
  const ps = []; for (let i = 0; i <= 4000; i++) ps.push(pvdw(.34 * (60 / .34) ** (i / 4000), T));
  let i = 1; while (i < 4000 && !(ps[i] <= ps[i - 1] && ps[i] < ps[i + 1])) i++;
  const pmin = ps[i]; while (i < 4000 && !(ps[i] >= ps[i - 1] && ps[i] > ps[i + 1])) i++;
  const pmax = ps[i];
  const roots = p => cubic(3 * p, -(p + 8 * T), 9, -3).filter(v => v > 1 / 3);
  const F = p => { const r = roots(p), l = r[0], g = r.at(-1); return 8 * T / 3 * Math.log((3 * g - 1) / (3 * l - 1)) + 3 / g - 3 / l - p * (g - l); };
  let lo = Math.max(pmin, 1e-7), hi = pmax;
  for (let i = 0; i < 70; i++) { const m = (lo + hi) / 2; F(m) > 0 ? lo = m : hi = m; }
  const p = (lo + hi) / 2, r = roots(p), out = { p, l: r[0], g: r.at(-1) };
  _sat.set(k, out); return out;
}
const pcorr = (V, T) => { const s = sat(T); return s && V > s.l && V < s.g ? s.p : pvdw(V, T); };
function domo(T0 = .6) { const L = [], G = []; for (let i = 0; i <= 60; i++) { const s = sat(T0 + (1 - T0) * (1 - (1 - i / 60) ** 2) - 1e-4); if (s) { L.push([s.l, s.p]); G.push([s.g, s.p]); } } return L.concat([[1, 1]], G.reverse()); }

// ---------- Laço de animação com dt em segundos
function loop(fn) { let last = performance.now(); const f = t => { const dt = Math.min(.05, Math.max(0, t - last) / 1000); last = t; fn(dt); requestAnimationFrame(f); }; requestAnimationFrame(f); }

// ---------- Roteiro: prever, testar, explicar.
// passo = { t: título, q: pergunta, op: opções, c: índice certo, prep(): monta a cena, vai(): começa, faca: instrução, visto(): já observou?, pq: explicação }
function roteiro(passos) {
  const el = $("rot"), E = passos.map(() => ({ r: null, ok: false })); let cur = 0;
  function draw() {
    el.innerHTML = `<h2>Roteiro</h2><p>Faça a sua previsão e só depois mexa no gás.</p><ol>` + passos.map((p, i) => {
      const e = E[i], ab = i === cur;
      return `<li class="${ab ? "ab" : ""}"><button type="button" class="cab" data-i="${i}" aria-expanded="${ab}"><b>${i + 1}</b><span>${p.t}</span>${e.ok && !ab ? "<em>feito</em>" : ""}</button>` + (ab ? `<p class="perg">${p.q}</p><div class="resp">${p.op.map((o, j) => `<button type="button" data-r="${j}"${e.r !== null ? " disabled" : ""} aria-pressed="${e.r === j}"><span>${o}</span></button>`).join("")}</div>` +
        `<div aria-live="polite">` + (e.r !== null && !e.ok ? `<p class="faca">${p.faca}</p><div class="mais"><button type="button" data-v>Ver a explicação</button></div>` : "") +
        (e.ok ? `<div class="pq"><strong>${e.r === p.c ? "Sua previsão se confirmou" : `O gás respondeu outra coisa: ${p.op[p.c]}`}</strong>${p.pq}</div><div class="mais">${i + 1 < passos.length ? `<button type="button" class="cheio" data-i="${i + 1}">Próxima pergunta</button>` : ""}</div>` : "") + `</div>` : "") + `</li>`;
    }).join("") + "</ol>";
  }
  el.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.i) { cur = +b.dataset.i; if (!E[cur].ok) passos[cur].prep?.(); }
    else if (b.dataset.r) { E[cur].r = +b.dataset.r; passos[cur].prep?.(); passos[cur].vai?.(); }
    else if ("v" in b.dataset) E[cur].ok = true;
    draw(); el.querySelector(b.dataset.i ? `.ab .cab` : ".faca, .pq")?.focus?.();
  });
  draw();
  // A explicação só aparece quando o aluno pede. Observar o fenômeno apenas destaca o botão.
  return () => { const e = E[cur], b = el.querySelector("[data-v]"); if (b && e.r !== null && !e.ok) b.classList.toggle("cheio", !!passos[cur].visto()); };
}

// ---------- Percurso do capítulo. A pergunta `g` abre a página; aparece no índice e na passagem da página anterior.
const CAP1 = [
  { a: "equilibrio.html", s: "1.1", c: "Equilíbrio", t: "Pressão, temperatura e equilíbrio", g: "Dois gases se encostam. Quando eles param de mudar?" },
  { a: "gas-perfeito.html", pronto: false, s: "1.2", c: "Gás perfeito", t: "As leis dos gases", g: "Pressão, volume e temperatura mudam juntos. Que regra os prende?" },
  { a: "misturas.html", pronto: false, s: "1.3", c: "Misturas", t: "Misturas e pressões parciais", g: "A regra não pergunta qual é o gás. E se houver vários no mesmo recipiente?" },
  { a: "fator-z.html", pronto: false, s: "1.4", c: "Fator Z", t: "O fator de compressibilidade", g: "Até aqui as moléculas não se atraíam nem ocupavam espaço. Quanto isso custa?" },
  { a: "van-der-waals.html", pronto: false, s: "1.5", c: "Van der Waals", t: "Van der Waals e o ponto crítico", g: "Se as moléculas se atraem, um gás comprimido pode virar líquido. Quando?" }
];
const CAP2 = [{ a: "primeira-lei.html", pronto: false, s: "2.1", c: "Primeira Lei", t: "A Primeira Lei", g: "O atrito tirou energia mecânica e nada sumiu. Como contar a energia que foi para dentro dos corpos?" }];
// Capítulo 0: revisão de conceitos. Só os tópicos com `a` (arquivo) já têm página.
const CAP0 = [
  { s: "0.1", c: "Força e pressão", t: "Força e pressão", a: "forca-pressao.html", g: "Um gás sustenta um peso. De onde vem a força que ele faz?" },
  { s: "0.2", c: "Temperatura", t: "Temperatura", a: "temperatura.html", g: "O gás aquecido ergueu o peso, e a pressão não mudou. O que a temperatura mede, afinal?" },
  { s: "0.3", c: "Trabalho e calor", t: "Trabalho e calor", a: "trabalho-calor.html", g: "Erguer um peso é trabalho; aquecer é calor. Qual a diferença, se os dois mudam o gás?" },
  { s: "0.4", c: "Energia mecânica", t: "Energia mecânica", a: "energia-mecanica.html", g: "Trabalho e calor são energia em trânsito. Na mecânica, a energia se conserva sempre?" }
];
const CAPS = [["cap0", "Capítulo 0, revisão", CAP0], ["cap1", "Capítulo 1, gases", CAP1], ["cap2", "Capítulo 2, Primeira Lei", CAP2]];
const pronto = p => p.a && p.pronto !== false;
// Texto de passagem quando a página é a última do capítulo
const PONTE = { cap1: "Para contar a energia que vai para dentro dos corpos, o primeiro passo é conhecer bem o sistema mais simples: o gás." };
document.addEventListener("DOMContentLoaded", () => {
  const top = document.querySelector(".trilha"), fim = document.querySelector(".passa"); if (!top) return;
  const partes = location.pathname.split("/"), aq = partes.at(-1), ci = Math.max(0, CAPS.findIndex(c => c[0] === partes.at(-2))), [, nomeCap, L] = CAPS[ci];
  const i = Math.max(0, L.findIndex(p => p.a === aq));
  top.innerHTML = `<a href="../index.html"><span class="logo">${LOGO}</span>Termodinâmica visual</a><ol aria-label="${nomeCap}">${L.map((p, j) => `<li>${pronto(p) ? `<a href="${p.a}"${j === i ? ' aria-current="page"' : ""}>${p.s} ${p.c}</a>` : `<span class="nao" title="Em construção">${p.s} ${p.c}</span>`}</li>`).join("")}</ol>`;
  if (!fim) return;
  const prox = L[i + 1], cap = CAPS[ci + 1], n = prox || cap?.[2][0], pasta = prox ? "" : `../${cap?.[0]}/`;
  if (!n) { fim.innerHTML = `<div class="w"><p>Fim do material disponível até agora.</p><div><small>Voltar ao</small><a href="../index.html">Início</a></div></div>`; return; }
  const titulo = `${n.s} ${n.t}`, rot = prox ? (pronto(n) ? "Continue em" : "Próximo tópico, em construção") : (pronto(n) ? "Próximo capítulo" : "Próximo capítulo, em construção");
  fim.innerHTML = `<div class="w"><p>${prox ? n.g : PONTE[cap[0]] || n.g}</p><div><small>${rot}</small>${pronto(n) ? `<a href="${pasta}${n.a}">${titulo}</a>` : `<span style="display:block;font-weight:800;font-size:24px;line-height:1.15;padding-block:8px">${titulo}</span>`}</div></div>`;
});
