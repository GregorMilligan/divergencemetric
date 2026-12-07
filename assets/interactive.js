// Interactive figures for Divergence Metric. Each export takes d3 and returns a DOM node.
// Palette matches assets/theme.scss and assets/palette.py.
const C = {
  cream: "#FCF8EF", ink: "#1C1A14", body: "#4A4537", muted: "#857C69", rule: "#E6DDC8",
  blue: "#1A3685", gold: "#E5B94E", goldText: "#A07A1C", red: "#C0583A", green: "#3E7C6B",
};
const SERIF = "Spectral, Georgia, serif";

// ---------- small helpers ----------
function wrap() {
  const div = document.createElement("div");
  div.className = "dm-interactive";
  return div;
}

function slider(label, { min, max, step, value, fmt = (v) => v.toFixed(2) }, onInput) {
  const row = document.createElement("label");
  row.className = "dm-slider";
  const name = document.createElement("span");
  name.className = "dm-slider-name";
  name.innerHTML = label;
  const input = Object.assign(document.createElement("input"), { type: "range", min, max, step, value });
  const out = document.createElement("output");
  out.textContent = fmt(+value);
  input.addEventListener("input", () => { out.textContent = fmt(+input.value); onInput(+input.value); });
  row.append(name, input, out);
  return { row, input, set(v) { input.value = v; out.textContent = fmt(+v); } };
}

function legend(items) {
  const div = document.createElement("div");
  div.className = "dm-legend";
  for (const [color, text, dashed] of items) {
    const s = document.createElement("span");
    s.innerHTML = `<i style="border-top:3px ${dashed ? "dashed" : "solid"} ${color}"></i>${text}`;
    div.append(s);
  }
  return div;
}

function markers(svg, colors) {
  const defs = svg.append("defs");
  for (const [id, color] of Object.entries(colors)) {
    defs.append("marker").attr("id", id).attr("viewBox", "0 0 10 10").attr("refX", 8).attr("refY", 5)
      .attr("markerWidth", 7).attr("markerHeight", 7).attr("orient", "auto-start-reverse")
      .append("path").attr("d", "M0,0 L10,5 L0,10 z").attr("fill", color);
  }
}

let uid = 0;
const nextId = (p) => `${p}-${++uid}`;

function arrow(g, x1, y1, x2, y2, color, markerId, dashed = false, width = 3) {
  const len = Math.hypot(x2 - x1, y2 - y1);
  return g.append("line").attr("x1", x1).attr("y1", y1).attr("x2", x2).attr("y2", y2)
    .attr("stroke", color).attr("stroke-width", width)
    .attr("stroke-dasharray", dashed ? "7 5" : null)
    .attr("marker-end", len > 8 ? `url(#${markerId})` : null)
    .attr("opacity", len > 2 ? 1 : 0);
}

function text(g, x, y, s, color = C.ink, size = 16, anchor = "start", italic = false) {
  return g.append("text").attr("x", x).attr("y", y).text(s).attr("fill", color)
    .attr("font-family", SERIF).attr("font-size", size).attr("text-anchor", anchor)
    .attr("font-style", italic ? "italic" : null);
}

// ---------- 1. Gradient split on the circle ----------
export function circleSplit(d3) {
  const W = 520, H = 420, R = 120, cx = W / 2, cy = 230;
  const G = [-0.55, 0.85]; // fixed ambient gradient (world units of R), y up
  const root = wrap();
  const svg = d3.create("svg").attr("viewBox", `0 0 ${W} ${H}`).attr("class", "dm-svg");
  const ids = { g: nextId("m"), k: nextId("m"), r: nextId("m") };
  markers(svg, { [ids.g]: C.muted, [ids.k]: C.gold, [ids.r]: C.red });
  svg.append("circle").attr("cx", cx).attr("cy", cy).attr("r", R).attr("fill", "none").attr("stroke", C.blue).attr("stroke-width", 3.5);
  const layer = svg.append("g");
  let a = Math.PI / 2;

  function draw() {
    layer.selectAll("*").remove();
    const n = [Math.cos(a), Math.sin(a)], t = [-Math.sin(a), Math.cos(a)];
    const P = [cx + R * n[0], cy - R * n[1]];
    const s = 95;
    const dn = G[0] * n[0] + G[1] * n[1], dt = G[0] * t[0] + G[1] * t[1];
    const toPx = (v) => [P[0] + s * v[0], P[1] - s * v[1]];
    // tangent line T_pM
    const L1 = [P[0] - 170 * t[0], P[1] + 170 * t[1]], L2 = [P[0] + 170 * t[0], P[1] - 170 * t[1]];
    layer.append("line").attr("x1", L1[0]).attr("y1", L1[1]).attr("x2", L2[0]).attr("y2", L2[1])
      .attr("stroke", C.gold).attr("stroke-width", 2).attr("opacity", 0.55);
    // label T_pM at the end of the tangent line away from the kept arrow
    const end = dt > 0 ? L1 : L2;
    const off = 22;
    text(layer, end[0] + off * n[0], end[1] - off * n[1] + 5, "T\u209AM", C.goldText, 16, "middle", true);
    const gEnd = toPx(G), kEnd = toPx([dt * t[0], dt * t[1]]), rEnd = toPx([dn * n[0], dn * n[1]]);
    layer.append("line").attr("x1", gEnd[0]).attr("y1", gEnd[1]).attr("x2", kEnd[0]).attr("y2", kEnd[1])
      .attr("stroke", C.muted).attr("stroke-width", 1).attr("stroke-dasharray", "2 3");
    layer.append("line").attr("x1", gEnd[0]).attr("y1", gEnd[1]).attr("x2", rEnd[0]).attr("y2", rEnd[1])
      .attr("stroke", C.muted).attr("stroke-width", 1).attr("stroke-dasharray", "2 3");
    arrow(layer, P[0], P[1], rEnd[0], rEnd[1], C.red, ids.r, true);
    arrow(layer, P[0], P[1], kEnd[0], kEnd[1], C.gold, ids.k);
    arrow(layer, P[0], P[1], gEnd[0], gEnd[1], C.muted, ids.g);
    text(layer, P[0] - 26 * n[0], P[1] + 26 * n[1] + 6, "p", C.ink, 18, "middle", true);
    layer.append("circle").attr("cx", P[0]).attr("cy", P[1]).attr("r", 9).attr("fill", C.ink)
      .attr("stroke", C.cream).attr("stroke-width", 2).style("cursor", "grab").call(drag);
  }
  const drag = d3.drag().on("drag", (ev) => { a = Math.atan2(cy - ev.y, ev.x - cx); draw(); });
  draw();
  const hint = document.createElement("div");
  hint.className = "dm-hint";
  hint.textContent = "Drag p around the circle.";
  root.append(svg.node(), legend([[C.muted, "gradient"], [C.gold, "in the tangent space (kept)"], [C.red, "not in the tangent space (removed)", true]]), hint);
  return root;
}

// ---------- 2. Tangent step and retraction ----------
export function circleStep(d3) {
  const W = 520, H = 400, R = 140, cx = W / 2, cy = 235;
  const root = wrap();
  const svg = d3.create("svg").attr("viewBox", `0 0 ${W} ${H}`).attr("class", "dm-svg");
  const ids = { k: nextId("m"), r: nextId("m") };
  markers(svg, { [ids.k]: C.gold, [ids.r]: C.green });
  svg.append("circle").attr("cx", cx).attr("cy", cy).attr("r", R).attr("fill", "none").attr("stroke", C.blue).attr("stroke-width", 3.5);
  const layer = svg.append("g");
  let a = Math.PI / 2, eta = 0.9;

  function draw() {
    layer.selectAll("*").remove();
    const n = [Math.cos(a), Math.sin(a)], t = [-Math.sin(a), Math.cos(a)];
    const px = (v) => [cx + R * v[0], cy - R * v[1]];
    const P = px(n);
    const y = [n[0] + eta * t[0], n[1] + eta * t[1]];
    const ny = Math.hypot(...y), r = [y[0] / ny, y[1] / ny];
    const Y = px(y), Rr = px(r);
    const L1 = px([n[0] - 1.5 * t[0], n[1] - 1.5 * t[1]]), L2 = px([n[0] + 1.5 * t[0], n[1] + 1.5 * t[1]]);
    layer.append("line").attr("x1", L1[0]).attr("y1", L1[1]).attr("x2", L2[0]).attr("y2", L2[1])
      .attr("stroke", C.gold).attr("stroke-width", 2).attr("opacity", 0.55);
    arrow(layer, P[0], P[1], Y[0], Y[1], C.gold, ids.k);
    arrow(layer, Y[0], Y[1], Rr[0], Rr[1], C.green, ids.r);
    layer.append("circle").attr("cx", Y[0]).attr("cy", Y[1]).attr("r", 5).attr("fill", C.gold);
    layer.append("circle").attr("cx", Rr[0]).attr("cy", Rr[1]).attr("r", 6).attr("fill", C.green);
    text(layer, P[0] - 26 * n[0], P[1] + 26 * n[1] + 6, "p", C.ink, 18, "middle", true);
    text(layer, Y[0] + 20 * n[0], Y[1] - 20 * n[1] + 5, "y", C.goldText, 17, "middle", true);
    layer.append("circle").attr("cx", P[0]).attr("cy", P[1]).attr("r", 9).attr("fill", C.ink)
      .attr("stroke", C.cream).attr("stroke-width", 2).style("cursor", "grab").call(drag);
  }
  const drag = d3.drag().on("drag", (ev) => { a = Math.atan2(cy - ev.y, ev.x - cx); draw(); });
  draw();
  const s = slider("step size η", { min: 0.05, max: 1.4, step: 0.05, value: eta }, (v) => { eta = v; draw(); });
  const hint = document.createElement("div");
  hint.className = "dm-hint";
  hint.textContent = "Drag p around the circle.";
  root.append(svg.node(), s.row, legend([[C.gold, "tangent step to y"], [C.green, "retraction y / ‖y‖"]]), hint);
  return root;
}

// ---------- simplex geometry ----------
function simplexFrame(W, H, pad = 56) {
  const side = Math.min(W - 2 * pad, (H - 2 * pad) / (Math.sqrt(3) / 2));
  const h = side * Math.sqrt(3) / 2;
  const x0 = (W - side) / 2, y0 = (H + h) / 2;
  const V = [[x0, y0], [x0 + side, y0], [x0 + side / 2, y0 - h]]; // outcome 1, 2, 3
  const toPx = (p) => [p[0] * V[0][0] + p[1] * V[1][0] + p[2] * V[2][0], p[0] * V[0][1] + p[1] * V[1][1] + p[2] * V[2][1]];
  const fromPx = (x, y) => { // barycentric
    const [A, B, Cc] = V;
    const d = (B[1] - Cc[1]) * (A[0] - Cc[0]) + (Cc[0] - B[0]) * (A[1] - Cc[1]);
    const l1 = ((B[1] - Cc[1]) * (x - Cc[0]) + (Cc[0] - B[0]) * (y - Cc[1])) / d;
    const l2 = ((Cc[1] - A[1]) * (x - Cc[0]) + (A[0] - Cc[0]) * (y - Cc[1])) / d;
    return [l1, l2, 1 - l1 - l2];
  };
  return { V, toPx, fromPx };
}

function drawTriangle(g, V) {
  g.append("polygon").attr("points", V.map((v) => v.join(",")).join(" "))
    .attr("fill", C.gold).attr("fill-opacity", 0.25).attr("stroke", C.gold).attr("stroke-width", 2);
  const labels = [["(1, 0, 0)", 0, 24, "middle"], ["(0, 1, 0)", 0, 24, "middle"], ["(0, 0, 1)", 0, -12, "middle"]];
  V.forEach((v, i) => {
    g.append("circle").attr("cx", v[0]).attr("cy", v[1]).attr("r", 4).attr("fill", C.goldText);
    text(g, v[0] + labels[i][1], v[1] + labels[i][2], labels[i][0], C.body, 14, labels[i][3]);
  });
}

function bars(d3, el, series, { ymax = 1, labels = ["outcome 1", "outcome 2", "outcome 3"] } = {}) {
  const W = 300, H = 240, m = { l: 36, r: 8, t: 16, b: 30 };
  d3.select(el).selectAll("*").remove();
  const svg = d3.select(el).append("svg").attr("viewBox", `0 0 ${W} ${H}`).attr("class", "dm-svg");
  const x = d3.scaleBand().domain([0, 1, 2]).range([m.l, W - m.r]).padding(0.25);
  const y = d3.scaleLinear().domain([0, ymax]).range([H - m.b, m.t]);
  svg.append("g").attr("transform", `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(4).tickSizeOuter(0))
    .call((g) => g.selectAll("text").attr("fill", C.muted).attr("font-family", SERIF).attr("font-size", 12))
    .call((g) => g.selectAll("line,path").attr("stroke", C.muted));
  svg.append("line").attr("x1", m.l).attr("x2", W - m.r).attr("y1", y(0)).attr("y2", y(0)).attr("stroke", C.muted);
  const bw = x.bandwidth() / series.length;
  series.forEach((s, j) => {
    s.values.forEach((v, i) => {
      const top = Math.min(y(0), y(Math.max(v, 0)));
      svg.append("rect").attr("x", x(i) + j * bw).attr("width", bw - 2)
        .attr("y", Math.max(m.t, top)).attr("height", Math.abs(y(0) - Math.max(m.t, y(Math.max(v, 0)))))
        .attr("fill", s.fill).attr("stroke", s.stroke || "none").attr("stroke-width", 2);
    });
  });
  labels.forEach((l, i) => text(svg, x(i) + x.bandwidth() / 2, H - 8, l, C.muted, 12, "middle"));
}

// ---------- 3. Moves on the simplex ----------
export function simplexMoves(d3) {
  const W = 420, H = 360;
  const root = wrap();
  const row = document.createElement("div");
  row.className = "dm-row";
  const svg = d3.create("svg").attr("viewBox", `0 0 ${W} ${H}`).attr("class", "dm-svg");
  const { V, toPx, fromPx } = simplexFrame(W, H);
  const id = { ok: nextId("m"), bad: nextId("m") };
  markers(svg, { [id.ok]: C.green, [id.bad]: C.red });
  drawTriangle(svg.append("g"), V);
  const layer = svg.append("g");
  const barEl = document.createElement("div");
  const status = document.createElement("div");
  status.className = "dm-status";
  let p = [0.5, 0.3, 0.2], v = [0.2, -0.1, -0.1];
  const f = (x) => (x >= 0 ? "+" : "−") + Math.abs(x).toFixed(2);

  function draw() {
    layer.selectAll("*").remove();
    const P = toPx(p), sum = v[0] + v[1] + v[2], ok = Math.abs(sum) < 1e-9;
    const q = [p[0] + v[0], p[1] + v[1], p[2] + v[2]];
    if (ok) {
      const Q = toPx(q);
      arrow(layer, P[0], P[1], Q[0], Q[1], C.green, id.ok);
    }
    layer.append("circle").attr("cx", P[0]).attr("cy", P[1]).attr("r", 9).attr("fill", C.ink)
      .attr("stroke", C.cream).attr("stroke-width", 2).style("cursor", "grab").call(drag);
    text(layer, P[0] - 14, P[1] - 14, "p", C.ink, 18, "end", true);
    bars(d3, barEl, [{ values: p, fill: C.blue }, { values: q, fill: ok ? C.green : C.red }], { ymax: 1.2 });
    const qs = q.reduce((a, b) => a + b, 0);
    status.innerHTML = ok
      ? `<span style="color:${C.green}">v = (${v.map(f).join(", ")}) sums to 0: in the tangent space. p + v sums to ${qs.toFixed(2)}.</span>`
      : `<span style="color:${C.red}">v = (${v.map(f).join(", ")}) sums to ${f(sum)}: not in the tangent space. p + v sums to ${qs.toFixed(2)}.</span>`;
    if (ok && q.some((x) => x < -1e-9)) status.innerHTML += ` <span style="color:${C.red}">p + v has a negative probability.</span>`;
  }
  const drag = d3.drag().on("drag", (ev) => {
    const b = fromPx(ev.x, ev.y).map((x) => Math.max(0.02, x));
    const s = b[0] + b[1] + b[2];
    p = b.map((x) => x / s);
    draw();
  });
  const sl = [0, 1, 2].map((i) => slider(`v<sub>${i + 1}</sub>`, { min: -0.3, max: 0.3, step: 0.05, value: v[i], fmt: f },
    (val) => { v[i] = Math.round(val * 100) / 100; draw(); }));
  const legendRow = legend([[C.blue, "p"], [C.green, "p + v, sums to 1"], [C.red, "p + v, does not sum to 1"]]);
  row.append(svg.node(), barEl);
  const hint = document.createElement("div");
  hint.className = "dm-hint";
  hint.textContent = "Drag p on the triangle and set the change v.";
  draw();
  root.append(row, ...sl.map((s) => s.row), status, legendRow, hint);
  return root;
}

// ---------- 4. Two-flip model curve on the simplex ----------
export function modelCurve(d3) {
  const W = 420, H = 360;
  const root = wrap();
  const row = document.createElement("div");
  row.className = "dm-row";
  const svg = d3.create("svg").attr("viewBox", `0 0 ${W} ${H}`).attr("class", "dm-svg");
  const { V, toPx } = simplexFrame(W, H);
  const id = nextId("m");
  markers(svg, { [id]: C.green });
  drawTriangle(svg.append("g"), V);
  const pt = (th) => [th * th, 2 * th * (1 - th), (1 - th) * (1 - th)];
  const curve = d3.range(0, 1.0001, 0.01).map((t) => toPx(pt(t)));
  svg.append("path").attr("d", d3.line()(curve)).attr("fill", "none").attr("stroke", C.blue).attr("stroke-width", 3);
  const layer = svg.append("g");
  const barEl = document.createElement("div");
  const status = document.createElement("div");
  status.className = "dm-status";
  let th = 0.5;
  function draw() {
    layer.selectAll("*").remove();
    const p = pt(th), P = toPx(p);
    const dv = [2 * th, 2 - 4 * th, 2 * th - 2];
    const k = 0.12;
    const Q = toPx([p[0] + k * dv[0], p[1] + k * dv[1], p[2] + k * dv[2]]);
    arrow(layer, P[0], P[1], Q[0], Q[1], C.green, id);
    layer.append("circle").attr("cx", P[0]).attr("cy", P[1]).attr("r", 7).attr("fill", C.ink);
    bars(d3, barEl, [{ values: p, fill: C.blue }], { labels: ["two heads", "one head", "no heads"] });
    const f = (x) => x.toFixed(2);
    status.innerHTML = `p<sub>θ</sub> = (${p.map(f).join(", ")}). Velocity dp<sub>θ</sub>/dθ = (${dv.map(f).join(", ")}), which sums to 0.`;
  }
  const s = slider("parameter value θ", { min: 0, max: 1, step: 0.01, value: th }, (v) => { th = v; draw(); });
  row.append(svg.node(), barEl);
  draw();
  root.append(row, s.row, status, legend([[C.blue, "p<sub>θ</sub> for θ from 0 to 1"], [C.green, "velocity at θ"]]));
  return root;
}

// ---------- bell-curve helpers ----------
const gauss = (x, m, s) => Math.exp(-0.5 * ((x - m) / s) ** 2) / (s * Math.sqrt(2 * Math.PI));

function meter(label, lo, hi) {
  const div = document.createElement("div");
  div.className = "dm-meter";
  div.innerHTML = `<span class="dm-meter-name">${label}</span><span class="dm-meter-end">${lo}</span><span class="dm-meter-track"><span class="dm-meter-fill"></span></span><span class="dm-meter-end">${hi}</span>`;
  return { el: div, set(f) { div.querySelector(".dm-meter-fill").style.width = `${Math.round(100 * Math.min(1, Math.max(0, f)))}%`; } };
}

// ---------- 5. Same shift, different width ----------
export function bellShift(d3) {
  const W = 620, H = 300, m = { l: 20, r: 20, t: 16, b: 34 };
  const root = wrap();
  const svg = d3.create("svg").attr("viewBox", `0 0 ${W} ${H}`).attr("class", "dm-svg");
  const x = d3.scaleLinear().domain([-5, 5]).range([m.l, W - m.r]);
  const y = d3.scaleLinear().domain([0, 1.4]).range([H - m.b, m.t]);
  svg.append("g").attr("transform", `translate(0,${H - m.b})`).call(d3.axisBottom(x).ticks(10).tickSizeOuter(0))
    .call((g) => g.selectAll("text").attr("fill", C.muted).attr("font-family", SERIF).attr("font-size", 12))
    .call((g) => g.selectAll("line,path").attr("stroke", C.muted));
  const layer = svg.append("g");
  let sigma = 0.5, shift = 0.5;
  const m1 = meter("change in the distribution", "little", "a lot");
  const m2 = meter("sensitivity to the mean", "less sensitive", "more sensitive");
  function draw() {
    layer.selectAll("*").remove();
    const xs = d3.range(-5, 5.001, 0.02);
    const line = (mu) => d3.line()(xs.map((t) => [x(t), y(Math.min(1.4, gauss(t, mu, sigma)))]));
    const area = (mu) => d3.area().x((t) => x(t)).y0(y(0)).y1((t) => y(Math.min(1.4, gauss(t, mu, sigma))))(xs);
    layer.append("path").attr("d", area(0)).attr("fill", C.blue).attr("opacity", 0.1);
    layer.append("path").attr("d", area(shift)).attr("fill", C.gold).attr("opacity", 0.18);
    layer.append("path").attr("d", line(0)).attr("fill", "none").attr("stroke", C.blue).attr("stroke-width", 3);
    layer.append("path").attr("d", line(shift)).attr("fill", "none").attr("stroke", C.gold).attr("stroke-width", 3);
    const kl = shift * shift / (2 * sigma * sigma);
    m1.set(1 - Math.exp(-kl));
    m2.set(Math.log(1 + 1 / (sigma * sigma)) / Math.log(1 + 1 / 0.09));
  }
  const s1 = slider("width σ", { min: 0.3, max: 2.5, step: 0.05, value: sigma }, (v) => { sigma = v; draw(); });
  const s2 = slider("shift of the mean", { min: 0, max: 2, step: 0.05, value: shift }, (v) => { shift = v; draw(); });
  draw();
  root.append(svg.node(), legend([[C.blue, "before: mean 0"], [C.gold, "after: mean moved"]]), s1.row, s2.row, m1.el, m2.el);
  return root;
}

// ---------- 6. KL asymmetry ----------
export function klAsymmetry(d3) {
  const root = wrap();
  const row = document.createElement("div");
  row.className = "dm-row";
  const W = 330, H = 250, m = { l: 12, r: 12, t: 30, b: 30 };
  const xs = d3.range(-6, 6.0001, 0.03);
  const panels = ["minimise KL(p ‖ q)", "minimise KL(q ‖ p)"].map((title) => {
    const svg = d3.create("svg").attr("viewBox", `0 0 ${W} ${H}`).attr("class", "dm-svg");
    text(svg, W / 2, 18, title, C.ink, 15, "middle");
    const x = d3.scaleLinear().domain([-6, 6]).range([m.l, W - m.r]);
    svg.append("g").attr("transform", `translate(0,${H - m.b})`).call(d3.axisBottom(x).ticks(6).tickSizeOuter(0))
      .call((g) => g.selectAll("text").attr("fill", C.muted).attr("font-family", SERIF).attr("font-size", 11))
      .call((g) => g.selectAll("line,path").attr("stroke", C.muted));
    row.append(svg.node());
    return { svg, x, layer: svg.append("g") };
  });
  let d = 2;
  const sb = 0.6;
  function draw() {
    const p = xs.map((t) => 0.5 * gauss(t, -d, sb) + 0.5 * gauss(t, d, sb));
    // KL(p||q): match mean and variance
    const fwd = { mu: 0, s: Math.sqrt(sb * sb + d * d) };
    // KL(q||p): grid search
    let best = { v: Infinity };
    for (let mu = -d - 1; mu <= 0.0001; mu += 0.05) for (let s = 0.2; s <= 3; s += 0.05) {
      let v = 0;
      for (let i = 0; i < xs.length; i++) { const q = gauss(xs[i], mu, s); if (q > 1e-12) v += q * Math.log(q / Math.max(p[i], 1e-300)); }
      if (v < best.v) best = { v, mu, s };
    }
    const rev = { mu: best.mu, s: best.s };
    const ymax = Math.max(...p, gauss(0, 0, rev.s), gauss(0, 0, fwd.s)) * 1.1;
    [fwd, rev].forEach((fit, k) => {
      const { layer, x } = panels[k];
      const y = d3.scaleLinear().domain([0, ymax]).range([H - m.b, m.t]);
      layer.selectAll("*").remove();
      layer.append("path").attr("d", d3.area().x((t) => x(t)).y0(y(0)).y1((_, i) => y(p[i]))(xs)).attr("fill", C.blue).attr("opacity", 0.15);
      layer.append("path").attr("d", d3.line()(xs.map((t, i) => [x(t), y(p[i])]))).attr("fill", "none").attr("stroke", C.blue).attr("stroke-width", 2.5);
      layer.append("path").attr("d", d3.line()(xs.map((t) => [x(t), y(gauss(t, fit.mu, fit.s))]))).attr("fill", "none").attr("stroke", C.gold).attr("stroke-width", 3);
    });
  }
  const s = slider("distance between the bumps", { min: 0, max: 3.5, step: 0.25, value: d }, (v) => { d = v; draw(); });
  draw();
  root.append(row, legend([[C.blue, "data p"], [C.gold, "fitted bell curve q"]]), s.row);
  return root;
}

// ---------- 7. Fisher sensitivity of the two-flip model ----------
export function sensitivity(d3) {
  const root = wrap();
  const row = document.createElement("div");
  row.className = "dm-row";
  const W = 380, H = 280, m = { l: 52, r: 12, t: 16, b: 40 };
  const svg = d3.create("svg").attr("viewBox", `0 0 ${W} ${H}`).attr("class", "dm-svg");
  const x = d3.scaleLinear().domain([0, 1]).range([m.l, W - m.r]);
  const y = d3.scaleLinear().domain([0, 60]).range([H - m.b, m.t]);
  const ax = (g) => g.call((g) => g.selectAll("text").attr("fill", C.muted).attr("font-family", SERIF).attr("font-size", 12)).call((g) => g.selectAll("line,path").attr("stroke", C.muted));
  svg.append("g").attr("transform", `translate(0,${H - m.b})`).call(d3.axisBottom(x).ticks(5).tickSizeOuter(0)).call(ax);
  svg.append("g").attr("transform", `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(4).tickSizeOuter(0)).call(ax);
  text(svg, (m.l + W - m.r) / 2, H - 6, "parameter value θ", C.body, 13, "middle");
  text(svg, 14, (m.t + H - m.b) / 2, "Fisher information g(θ)", C.body, 13, "middle").attr("transform", `rotate(-90 14 ${(m.t + H - m.b) / 2})`);
  const g = (t) => 2 / (t * (1 - t));
  const ts = d3.range(0.034, 0.9661, 0.004);
  svg.append("path").attr("d", d3.line()(ts.map((t) => [x(t), y(g(t))]))).attr("fill", "none").attr("stroke", C.blue).attr("stroke-width", 3);
  const layer = svg.append("g");
  const barEl = document.createElement("div");
  const status = document.createElement("div");
  status.className = "dm-status";
  let th = 0.1;
  const dth = 0.05;
  const pt = (t) => [t * t, 2 * t * (1 - t), (1 - t) * (1 - t)];
  const mtr = meter("sensitivity at θ", "less sensitive", "more sensitive");
  function draw() {
    layer.selectAll("*").remove();
    layer.append("circle").attr("cx", x(th)).attr("cy", y(Math.min(60, g(th)))).attr("r", 7).attr("fill", C.ink);
    const t2 = Math.min(0.99, th + dth);
    bars(d3, barEl, [{ values: pt(th), fill: C.blue }, { values: pt(t2), fill: C.gold }], { labels: ["two heads", "one head", "no heads"] });
    mtr.set((Math.log(g(th)) - Math.log(8)) / (Math.log(g(0.04)) - Math.log(8)));
    status.innerHTML = `Bars: p<sub>θ</sub> at θ = ${th.toFixed(2)} and at θ = ${t2.toFixed(2)}.`;
  }
  const s = slider("parameter value θ", { min: 0.04, max: 0.96, step: 0.01, value: th }, (v) => { th = v; draw(); });
  row.append(svg.node(), barEl);
  draw();
  root.append(row, s.row, mtr.el, status);
  return root;
}

// ---------- 8. Gradient descent vs natural gradient ----------
export function race(d3) {
  const root = wrap();
  const W = 640, H = 340, m = { l: 48, r: 16, t: 16, b: 42 };
  const svg = d3.create("svg").attr("viewBox", `0 0 ${W} ${H}`).attr("class", "dm-svg");
  const N = 12;
  const x = d3.scaleLinear().domain([0, N]).range([m.l, W - m.r]);
  const y = d3.scaleLinear().domain([0, 1.3]).range([H - m.b, m.t]);
  const ax = (g) => g.call((g) => g.selectAll("text").attr("fill", C.muted).attr("font-family", SERIF).attr("font-size", 12)).call((g) => g.selectAll("line,path").attr("stroke", C.muted));
  svg.append("rect").attr("x", m.l).attr("width", W - m.l - m.r).attr("y", y(1.3)).attr("height", y(1) - y(1.3)).attr("fill", C.red).attr("opacity", 0.08);
  text(svg, W - m.r - 8, y(1.15) + 5, "not a valid θ", C.red, 13, "end");
  svg.append("line").attr("x1", m.l).attr("x2", W - m.r).attr("y1", y(0.9)).attr("y2", y(0.9)).attr("stroke", C.muted).attr("stroke-dasharray", "2 3");
  text(svg, W - m.r - 8, y(0.9) - 7, "best θ = 0.9", C.muted, 13, "end");
  svg.append("g").attr("transform", `translate(0,${H - m.b})`).call(d3.axisBottom(x).ticks(N).tickSizeOuter(0)).call(ax);
  svg.append("g").attr("transform", `translate(${m.l},0)`).call(d3.axisLeft(y).tickValues([0, 0.5, 1]).tickSizeOuter(0)).call(ax);
  text(svg, (m.l + W - m.r) / 2, H - 6, "step", C.body, 13, "middle");
  text(svg, 14, (m.t + H - m.b) / 2, "parameter value θ", C.body, 13, "middle").attr("transform", `rotate(-90 14 ${(m.t + H - m.b) / 2})`);
  const layer = svg.append("g");
  let th0 = 0.03, eta = 0.2;
  function run(update) {
    const out = [th0];
    for (let i = 0; i < N; i++) {
      const t = out[out.length - 1];
      if (t <= 0 || t >= 1) break;
      out.push(update(t));
    }
    return out;
  }
  function draw() {
    layer.selectAll("*").remove();
    const gd = run((t) => t - eta * 2 * (t - 0.9) / (t * (1 - t)));
    const ng = run((t) => t - eta * (t - 0.9));
    const left = gd.length < N + 1 || gd.some((t) => t <= 0 || t >= 1);
    [[gd, left ? C.red : C.muted, left], [ng, C.green, false]].forEach(([pts, col, dashed]) => {
      const xy = pts.map((t, i) => [x(i), y(Math.max(-0.02, Math.min(1.28, t)))]);
      layer.append("path").attr("d", d3.line()(xy)).attr("fill", "none").attr("stroke", col).attr("stroke-width", 3)
        .attr("stroke-dasharray", dashed ? "7 5" : null);
      xy.forEach(([a, b]) => layer.append("circle").attr("cx", a).attr("cy", b).attr("r", 4).attr("fill", col));
    });
  }
  const s1 = slider("starting value θ<sub>0</sub>", { min: 0.01, max: 0.99, step: 0.01, value: th0 }, (v) => { th0 = v; draw(); });
  const s2 = slider("step size η", { min: 0.005, max: 0.5, step: 0.005, value: eta, fmt: (v) => v.toFixed(3) }, (v) => { eta = v; draw(); });
  draw();
  root.append(svg.node(), legend([[C.muted, "gradient descent"], [C.red, "gradient descent, leaves the valid range", true], [C.green, "natural gradient"]]), s1.row, s2.row);
  return root;
}
