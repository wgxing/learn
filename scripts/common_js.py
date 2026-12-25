# -*- coding: utf-8 -*-
"""第 1、4 课共用的 JS 基础函数与页面交互骨架（与第 5 课实现一致）。"""

BASE_JS = r"""
const NS = "http://www.w3.org/2000/svg";
const $ = (id) => document.getElementById(id);
function fmt(x, d = 3) {
  if (!isFinite(x)) return "—";
  if (Math.abs(x) < 1e-9) x = 0;
  return String(Number(x.toFixed(d)));
}
function el(tag, attrs, parent, text) {
  const node = document.createElementNS(NS, tag);
  if (attrs) for (const k in attrs) node.setAttribute(k, attrs[k]);
  if (text != null) node.textContent = text;
  if (parent) parent.appendChild(node);
  return node;
}
function clear(svg) { while (svg.firstChild) svg.removeChild(svg.firstChild); }
function frameAxes(svg, m, W, H, xMax, yMax, xTicks, yTicks, xLabel, yLabel) {
  const pw = W - m.l - m.r, ph = H - m.t - m.b;
  const X = (x) => m.l + (x / xMax) * pw;
  const Y = (y) => m.t + ph - (y / yMax) * ph;
  for (const t of xTicks) {
    el("line", { x1: X(t), y1: m.t, x2: X(t), y2: H - m.b, stroke: "#f1f5f9", "stroke-width": 1 }, svg);
    el("text", { x: X(t), y: H - m.b + 20, "text-anchor": "middle", "font-size": 12, fill: "#64748b" }, svg, fmt(t));
  }
  for (const t of yTicks) {
    el("line", { x1: m.l, y1: Y(t), x2: W - m.r, y2: Y(t), stroke: "#f1f5f9", "stroke-width": 1 }, svg);
    el("text", { x: m.l - 10, y: Y(t) + 4, "text-anchor": "end", "font-size": 12, fill: "#64748b" }, svg, fmt(t));
  }
  el("line", { x1: m.l, y1: H - m.b, x2: W - m.r, y2: H - m.b, stroke: "#475569", "stroke-width": 1.4 }, svg);
  el("line", { x1: m.l, y1: m.t, x2: m.l, y2: H - m.b, stroke: "#475569", "stroke-width": 1.4 }, svg);
  el("text", { x: (m.l + W - m.r) / 2, y: H - 4, "text-anchor": "middle", "font-size": 13, fill: "#334155", "font-weight": 600 }, svg, xLabel);
  el("text", { x: 15, y: (m.t + H - m.b) / 2, "text-anchor": "middle", "font-size": 12.5, fill: "#334155", "font-weight": 600, transform: `rotate(-90 15 ${(m.t + H - m.b) / 2})` }, svg, yLabel);
  return { X, Y, pw, ph };
}
function svgPoint(svg, evt) {
  const pt = svg.createSVGPoint();
  pt.x = evt.clientX; pt.y = evt.clientY;
  return pt.matrixTransform(svg.getScreenCTM().inverse());
}
function arrowDefs(svg) {
  const defs = el("defs", null, svg);
  const specs = [["mB", "#0b64c8"], ["mO", "#c2521c"], ["mG", "#1a7f37"], ["mR", "#c81e1e"], ["mP", "#7c3aed"]];
  for (const [id, col] of specs) {
    const mk = el("marker", { id, viewBox: "0 0 10 10", refX: 8, refY: 5, markerWidth: 6, markerHeight: 6, orient: "auto-start-reverse" }, defs);
    el("path", { d: "M 0 0 L 10 5 L 0 10 z", fill: col }, mk);
  }
}

function initChrome() {
  const bar = $("readingProgress");
  const links = Array.from(document.querySelectorAll(".toc a"));
  const secs = links.map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);
  function onScroll() {
    const doc = document.documentElement;
    const max = doc.scrollHeight - window.innerHeight;
    bar.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + "%";
    let cur = secs[0] && secs[0].id;
    for (const s of secs) if (s.getBoundingClientRect().top <= 110) cur = s.id;
    links.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + cur));
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const sidebar = $("sidebar"), toggle = $("tocToggle");
  toggle.addEventListener("click", () => sidebar.classList.toggle("open"));
  links.forEach((a) => a.addEventListener("click", () => sidebar.classList.remove("open")));

  $("printBtn").addEventListener("click", () => {
    document.querySelectorAll("details").forEach((d) => (d.open = true));
    setTimeout(() => window.print(), 80);
  });

  const checks = Array.from(document.querySelectorAll(".check-list input[type=checkbox]"));
  const key = window.GT_LESSON_KEY || "gt-checklist";
  let saved = [];
  try { saved = JSON.parse(localStorage.getItem(key) || "[]"); } catch (e) { saved = []; }
  function refreshChecks(persist) {
    let n = 0;
    checks.forEach((c) => { c.closest("li").classList.toggle("done", c.checked); if (c.checked) n++; });
    const label = $("checkCount"), fill = $("checkBar");
    if (label) label.textContent = `已完成 ${n} / ${checks.length}`;
    if (fill) fill.style.width = (checks.length ? (n / checks.length) * 100 : 0) + "%";
    if (persist) { try { localStorage.setItem(key, JSON.stringify(checks.map((c) => c.checked))); } catch (e) {} }
  }
  checks.forEach((c, i) => { if (saved[i]) c.checked = true; c.addEventListener("change", () => refreshChecks(true)); });
  refreshChecks(false);
  const resetC = $("checkReset");
  if (resetC) resetC.addEventListener("click", () => { checks.forEach((c) => (c.checked = false)); refreshChecks(true); });
}
"""
