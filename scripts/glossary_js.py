# -*- coding: utf-8 -*-
"""术语下划线 + 悬停/点按详情弹窗引擎（三课共用，纯原生 JS 无外部依赖）。"""

GLOSSARY_JS = r"""
function initGlossary(entries) {
  if (!entries || !entries.length) return;
  const byId = {};
  entries.forEach((e) => { byId[e.id] = e; });

  // 1. 浮层节点挂在 body 下，避免被卡片/滚动框 overflow 裁切
  const pop = document.createElement("div");
  pop.className = "gt-pop";
  pop.setAttribute("role", "tooltip");
  pop.innerHTML = '<div class="gt-pop-arrow"></div><div class="gt-pop-inner"></div>';
  pop.style.display = "none";
  document.body.appendChild(pop);
  const inner = pop.querySelector(".gt-pop-inner");

  let activeSpan = null, hideTimer = null, showTimer = null, pinned = false;

  function clearTimers() { clearTimeout(hideTimer); clearTimeout(showTimer); }

  function fillPop(e) {
    let h = `<div class="gt-pop-t">${e.t}</div><div class="gt-pop-b">${e.b}</div>`;
    if (e.ex) h += `<div class="gt-pop-ex"><span class="gt-pop-tag">代入数字</span>${e.ex}</div>`;
    if (e.n) h += `<div class="gt-pop-n"><span class="gt-pop-tag n">注意</span>${e.n}</div>`;
    inner.innerHTML = h;
  }

  function positionPop() {
    if (!activeSpan) return;
    const r = activeSpan.getBoundingClientRect();
    if (r.bottom < 0 || r.top > window.innerHeight) { hidePop(true); return; }
    pop.style.visibility = "hidden";
    pop.style.display = "block";
    const pw = pop.offsetWidth, ph = pop.offsetHeight;
    let top = r.top - ph - 10, below = false;
    if (top < 8) { top = r.bottom + 10; below = true; }
    if (top + ph > window.innerHeight - 8) {
      // 上下都不够时贴上方屏幕内可放的位置
      top = Math.max(8, Math.min(window.innerHeight - ph - 8, below ? r.top - ph - 10 : r.bottom + 10));
      below = top >= r.bottom;
    }
    let left = r.left + r.width / 2 - pw / 2;
    left = Math.max(8, Math.min(window.innerWidth - pw - 8, left));
    pop.style.left = Math.round(left) + "px";
    pop.style.top = Math.round(top) + "px";
    pop.classList.toggle("below", below);
    pop.style.visibility = "visible";
    const arrowX = Math.max(16, Math.min(pw - 16, r.left + r.width / 2 - left));
    pop.style.setProperty("--gt-arrow-x", Math.round(arrowX) + "px");
  }

  function showPop(span) {
    clearTimers();
    const key = span.getAttribute("data-gt");
    const e = byId[key];
    if (!e) return;
    if (activeSpan && activeSpan !== span) activeSpan.classList.remove("gt-active");
    activeSpan = span;
    span.classList.add("gt-active");
    fillPop(e);
    positionPop();
  }

  function hidePop(force) {
    clearTimers();
    if (pinned && !force) return;
    if (activeSpan) activeSpan.classList.remove("gt-active");
    pop.style.display = "none";
    activeSpan = null;
    pinned = false;
  }

  function scheduleHide() {
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => hidePop(false), 220);
  }

  pop.addEventListener("mouseenter", clearTimers);
  pop.addEventListener("mouseleave", scheduleHide);
  window.addEventListener("scroll", () => { if (activeSpan) positionPop(); }, { passive: true, capture: true });
  window.addEventListener("resize", () => { if (activeSpan) positionPop(); });
  document.addEventListener("keydown", (ev) => { if (ev.key === "Escape") hidePop(true); });
  document.addEventListener("click", (ev) => {
    if (!activeSpan) return;
    if (ev.target.closest(".gt-pop")) return;
    if (ev.target.closest(".gt") === activeSpan) return;
    hidePop(true);
  });

  // 2. 收集每个文本块内所有不重叠的术语区间（用 Range 从右往左包裹，跨 <sub> 也能包）
  const entriesCompiled = entries.map((e) => ({ ...e, rx: new RegExp(e.p, "g") })).sort((a, b) => b.pri - a.pri);
  let count = 0;

  function wrapInBlock(block) {
    const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT, {
      acceptNode(n) {
        if (!n.nodeValue || !n.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        const p = n.parentElement;
        if (!p) return NodeFilter.FILTER_REJECT;
        if (p.closest("code, a, script, style, .gt")) return NodeFilter.FILTER_REJECT;
        if (p.closest("p, li, blockquote, .formula") !== block) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    const nodes = [];
    let nd;
    while ((nd = walker.nextNode())) nodes.push(nd);
    if (!nodes.length) return;

    let plain = "";
    const startMap = []; // 每个纯文本下标对应的 {node, offset}
    for (const t of nodes) {
      const v = t.nodeValue;
      for (let i = 0; i < v.length; i++) startMap.push({ node: t, offset: i });
      plain += v;
    }

    const taken = []; // [start, end)
    const ranges = [];
    for (const ent of entriesCompiled) {
      ent.rx.lastIndex = 0;
      let m;
      while ((m = ent.rx.exec(plain)) !== null) {
        const s = m.index, e2 = m.index + m[0].length;
        if (e2 === s) { ent.rx.lastIndex++; continue; }
        const overlap = taken.some(([ts, te]) => s < te && e2 > ts);
        if (overlap) continue;
        taken.push([s, e2]);
        ranges.push({ s, e: e2, ent });
      }
    }
    ranges.sort((a, b) => b.s - a.s); // 从右往左处理，前面文本节点引用不受影响

    for (const r of ranges) {
      try {
        const st = startMap[r.s], en = startMap[r.e - 1];
        if (!st || !en) continue;
        const range = document.createRange();
        range.setStart(st.node, st.offset);
        range.setEnd(en.node, en.offset + 1);
        const span = document.createElement("span");
        span.className = "gt";
        span.tabIndex = 0;
        span.setAttribute("data-gt", r.ent.id);
        const frag = range.extractContents();
        span.appendChild(frag);
        range.insertNode(span);

        span.addEventListener("mouseenter", () => { if (window.matchMedia("(hover: hover)").matches) { clearTimers(); showTimer = setTimeout(() => showPop(span), 110); } });
        span.addEventListener("mouseleave", () => { clearTimeout(showTimer); scheduleHide(); });
        span.addEventListener("focus", () => showPop(span));
        span.addEventListener("blur", () => { if (!pinned) scheduleHide(); });
        span.addEventListener("click", (ev) => {
          ev.stopPropagation();
          if (pinned && activeSpan === span) { hidePop(true); }
          else { showPop(span); pinned = true; }
        });
        span.addEventListener("keydown", (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); span.click(); } });
        count++;
      } catch (err) { /* 单个跨节点异常不影响其他术语 */ }
    }
  }

  const seen = new Set();
  document.querySelectorAll(".lesson-sec").forEach((sec) => {
    sec.querySelectorAll("p, li, blockquote, .formula").forEach((el) => {
      if (el.closest(".widget") || el.closest("code, script, style")) return;
      if (seen.has(el)) return;
      seen.add(el);
      wrapInBlock(el);
    });
  });

  // 3. 顶部图例提示 + 侧栏开关（记忆用户偏好）
  const guide = document.querySelector(".hero-guide");
  if (guide) {
    const d = document.createElement("div");
    d.style.cssText = "margin-top:6px;font-size:12.5px;opacity:.95";
    d.textContent = "小提示：正文中带蓝色虚线下划线的变量/函数（共 " + count + " 处），鼠标悬停（手机点一下）即可查看解释。";
    guide.appendChild(d);
  }
  const toggle = document.getElementById("gtToggle");
  const PREF_KEY = "gt-pref-underline";
  let enabled = true;
  try { enabled = localStorage.getItem(PREF_KEY) !== "off"; } catch (e) {}
  function applyPref() {
    document.body.classList.toggle("no-gt-underline", !enabled);
    if (!enabled) hidePop(true);
  }
  if (toggle) {
    toggle.checked = enabled;
    applyPref();
    toggle.addEventListener("change", () => {
      enabled = toggle.checked;
      try { localStorage.setItem(PREF_KEY, enabled ? "on" : "off"); } catch (e) {}
      applyPref();
    });
  }
  window.__gtDebug = { count, pop, hide: () => hidePop(true) };
}
"""
