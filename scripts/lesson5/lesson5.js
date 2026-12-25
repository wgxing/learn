(function () {
  "use strict";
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

  function frameAxes(svg, m, W, H, xMax, yMax, xTicks, yTicks, xLabel, yLabel, xFmt, yFmt) {
    const pw = W - m.l - m.r, ph = H - m.t - m.b;
    const X = (x) => m.l + (x / xMax) * pw;
    const Y = (y) => m.t + ph - (y / yMax) * ph;
    for (const t of xTicks) {
      el("line", { x1: X(t), y1: m.t, x2: X(t), y2: H - m.b, stroke: "#f1f5f9", "stroke-width": 1 }, svg);
      el("text", { x: X(t), y: H - m.b + 20, "text-anchor": "middle", "font-size": 12, fill: "#64748b" }, svg, xFmt ? xFmt(t) : fmt(t));
    }
    for (const t of yTicks) {
      el("line", { x1: m.l, y1: Y(t), x2: W - m.r, y2: Y(t), stroke: "#f1f5f9", "stroke-width": 1 }, svg);
      el("text", { x: m.l - 10, y: Y(t) + 4, "text-anchor": "end", "font-size": 12, fill: "#64748b" }, svg, yFmt ? yFmt(t) : fmt(t));
    }
    el("line", { x1: m.l, y1: H - m.b, x2: W - m.r, y2: H - m.b, stroke: "#475569", "stroke-width": 1.4 }, svg);
    el("line", { x1: m.l, y1: m.t, x2: m.l, y2: H - m.b, stroke: "#475569", "stroke-width": 1.4 }, svg);
    el("text", { x: (m.l + W - m.r) / 2, y: H - 4, "text-anchor": "middle", "font-size": 13, fill: "#334155", "font-weight": 600 }, svg, xLabel);
    el("text", { x: 16, y: (m.t + H - m.b) / 2, "text-anchor": "middle", "font-size": 13, fill: "#334155", "font-weight": 600, transform: `rotate(-90 16 ${(m.t + H - m.b) / 2})` }, svg, yLabel);
    return { X, Y, pw, ph };
  }

  function svgPoint(svg, evt) {
    const pt = svg.createSVGPoint();
    pt.x = evt.clientX; pt.y = evt.clientY;
    return pt.matrixTransform(svg.getScreenCTM().inverse());
  }

  /* ========== 交互 1：产量沙盘 ========== */
  function initDemand() {
    const q1s = $("dmd-q1"), q2s = $("dmd-q2"), svg = $("dmd-svg");
    const W = 520, H = 360, m = { l: 52, r: 24, t: 26, b: 58 };
    function update() {
      const q1 = +q1s.value, q2 = +q2s.value;
      $("dmd-q1-v").textContent = fmt(q1, 1);
      $("dmd-q2-v").textContent = fmt(q2, 1);
      const Q = q1 + q2;
      const P = Math.max(0, 10 - Q);
      const pi1 = q1 * (P - 1), pi2 = q2 * (P - 1);
      $("dmd-Q").textContent = fmt(Q, 2);
      $("dmd-P").textContent = fmt(P, 2);
      $("dmd-pi1").textContent = fmt(pi1, 2);
      $("dmd-pi2").textContent = fmt(pi2, 2);

      clear(svg);
      const ax = frameAxes(svg, m, W, H, 11, 11, [0, 2, 4, 6, 8, 10], [0, 2, 4, 6, 8, 10], "Q（两家产量之和）", "P（市场价格）");
      const { X, Y } = ax;
      el("line", { x1: X(0), y1: Y(10), x2: X(10), y2: Y(0), stroke: "#0b64c8", "stroke-width": 3 }, svg);
      el("text", { x: X(0.2), y: Y(9.85), "font-size": 12, fill: "#0b64c8", "font-weight": 600 }, svg, "需求 P = 10 − Q");
      el("line", { x1: m.l, y1: Y(1), x2: W - m.r, y2: Y(1), stroke: "#c2521c", "stroke-dasharray": "5 4", "stroke-width": 1.3 }, svg);
      el("text", { x: m.l + 6, y: Y(1) - 6, "font-size": 11, fill: "#c2521c" }, svg, "边际成本 c = 1");

      const topY = Y(P), baseY = Y(Math.min(1, P));
      if (Q > 0) {
        if (pi1 >= 0) el("rect", { x: X(0), y: topY, width: Math.max(0, X(q1) - X(0)), height: Math.max(0, Y(1) - topY), fill: "#0b64c8", "fill-opacity": 0.22, stroke: "#0b64c8", "stroke-width": 1 }, svg);
        else el("rect", { x: X(0), y: Y(1), width: Math.max(0, X(q1) - X(0)), height: Math.max(0, topY - Y(1)), fill: "#c81e1e", "fill-opacity": 0.2 }, svg);
        if (pi2 >= 0) el("rect", { x: X(q1), y: topY, width: Math.max(0, X(Q) - X(q1)), height: Math.max(0, Y(1) - topY), fill: "#c2521c", "fill-opacity": 0.2, stroke: "#c2521c", "stroke-width": 1 }, svg);
        else el("rect", { x: X(q1), y: Y(1), width: Math.max(0, X(Q) - X(q1)), height: Math.max(0, topY - Y(1)), fill: "#c81e1e", "fill-opacity": 0.2 }, svg);
        if (q1 > 0.9 && P > 2.3) {
          el("text", { x: (X(0) + X(q1)) / 2, y: (topY + Y(1)) / 2 - 6, "text-anchor": "middle", "font-size": 12, fill: "#0b4ea2", "font-weight": 700 }, svg, `q₁=${fmt(q1, 1)}`);
          el("text", { x: (X(0) + X(q1)) / 2, y: (topY + Y(1)) / 2 + 13, "text-anchor": "middle", "font-size": 12.5, fill: "#0b4ea2", "font-weight": 700 }, svg, `π₁=${fmt(pi1, 2)}`);
        }
        if (q2 > 0.9 && P > 2.3) {
          el("text", { x: (X(q1) + X(Q)) / 2, y: (topY + Y(1)) / 2 - 6, "text-anchor": "middle", "font-size": 12, fill: "#9a3f14", "font-weight": 700 }, svg, `q₂=${fmt(q2, 1)}`);
          el("text", { x: (X(q1) + X(Q)) / 2, y: (topY + Y(1)) / 2 + 13, "text-anchor": "middle", "font-size": 12.5, fill: "#9a3f14", "font-weight": 700 }, svg, `π₂=${fmt(pi2, 2)}`);
        }
      }

      el("line", { x1: X(Q), y1: Y(0), x2: X(Q), y2: Y(P), stroke: "#7c3aed", "stroke-dasharray": "4 3" }, svg);
      el("line", { x1: m.l, y1: Y(P), x2: X(Q), y2: Y(P), stroke: "#7c3aed", "stroke-dasharray": "4 3" }, svg);
      el("circle", { cx: X(Q), cy: Y(P), r: 6.5, fill: "#7c3aed", stroke: "#fff", "stroke-width": 2 }, svg);
      el("text", { x: Math.min(X(Q) + 9, W - 75), y: Math.max(Y(P) - 10, 20), "font-size": 12, fill: "#7c3aed", "font-weight": 700 }, svg, `Q=${fmt(Q, 1)}, P=${fmt(P, 2)}`);

      if (q1 < 10.95) {
        el("line", { x1: X(q1), y1: Y(P), x2: X(q1), y2: Y(1), stroke: "#ffffff", "stroke-width": 2.5, "stroke-dasharray": "3 3", opacity: 0.95, "pointer-events": "none" }, svg);
      }

      const br1 = Math.max(0, (9 - q2) / 2);
      const box = $("dmd-verdict");
      if (Q >= 10) {
        box.className = "verdict bad";
        box.innerHTML = `总产量 <b>${fmt(Q, 2)}</b> 已超过市场容量 a = 10，价格跌到 <b>0</b>！两家不仅白干，还要倒贴成本（π₁ = ${fmt(pi1, 2)}，π₂ = ${fmt(pi2, 2)}）。`;
      } else if (Math.abs(q1 - br1) < 0.05) {
        box.className = "verdict good";
        box.innerHTML = `给定对手产 <b>q₂ = ${fmt(q2, 2)}</b>，你现在的 q₁ = ${fmt(q1, 2)} 正好是你的<b>最优反应</b> q₁ = (9−q₂)/2 = ${fmt(br1, 3)}！图中两块有色矩形的面积分别就是两家各自的利润。`;
      } else {
        const bestPi = Math.pow(9 - q2, 2) / 4;
        const diff = bestPi - pi1;
        box.className = "verdict";
        box.innerHTML = `给定对手产 <b>q₂ = ${fmt(q2, 2)}</b>，你的最优产量是 <b>${fmt(br1, 2)}</b>（不是 ${fmt(q1, 2)}）。${q1 > br1 ? "你多产了，把价格砸低，两块利润矩形都变矮了。" : "你少产了，虽然价格高一点，但你卖的件数不够。"} 若调到最优产量，你的利润能从 <b>${fmt(pi1, 2)}</b> 提高到 <b>${fmt(bestPi, 2)}</b>（多赚 ${fmt(diff, 2)}）。`;
      }
    }
    q1s.addEventListener("input", update);
    q2s.addEventListener("input", update);
    let dragging = false;
    function dragQ1(evt) {
      const p = svgPoint(svg, evt);
      const q2 = +q2s.value;
      const qTotal = ((p.x - m.l) / (W - m.l - m.r)) * 11;
      const q1 = Math.max(0, Math.min(9, Math.round((qTotal - q2) * 10) / 10));
      q1s.value = q1;
      update();
    }
    svg.style.cursor = "ew-resize";
    svg.addEventListener("pointerdown", (e) => { dragging = true; svg.setPointerCapture(e.pointerId); dragQ1(e); });
    svg.addEventListener("pointermove", (e) => { if (dragging) dragQ1(e); });
    svg.addEventListener("pointerup", () => { dragging = false; });
    svg.addEventListener("pointercancel", () => { dragging = false; });
    document.querySelectorAll("[data-dmd]").forEach((b) => b.addEventListener("click", () => {
      const [a, c] = b.getAttribute("data-dmd").split(",").map(Number);
      q1s.value = a; q2s.value = c; update();
    }));
    update();
  }

  /* ========== 交互 2：利润抛物线 ========== */
  function initParabola() {
    const q1s = $("par-q1"), q2s = $("par-q2"), svg = $("par-svg");
    const W = 560, H = 380, m = { l: 56, r: 24, t: 26, b: 52 };
    function update() {
      const q1 = +q1s.value, q2 = +q2s.value;
      $("par-q1-v").textContent = fmt(q1, 2);
      $("par-q2-v").textContent = fmt(q2, 2);
      const pi = q1 * (9 - q2 - q1);
      const br = Math.max(0, (9 - q2) / 2);
      const peakPi = Math.pow(9 - q2, 2) / 4;
      const slope = 9 - q2 - 2 * q1;
      $("par-pi").textContent = fmt(pi, 2);
      $("par-peak-q").textContent = fmt(br, 2);
      $("par-peak-pi").textContent = fmt(peakPi, 2);
      $("par-slope").textContent = fmt(slope, 2);

      clear(svg);
      const defs = el("defs", null, svg);
      const clip = el("clipPath", { id: "par-clip" }, defs);
      el("rect", { x: m.l, y: m.t, width: W - m.l - m.r, height: H - m.t - m.b }, clip);
      const ax = frameAxes(svg, m, W, H, 10, 22, [0, 2, 4, 6, 8, 10], [0, 4, 8, 12, 16, 20], "我的产量 q₁", "利润 π₁");
      const { X, Y } = ax;
      el("line", { x1: m.l, y1: Y(0), x2: W - m.r, y2: Y(0), stroke: "#94a3b8", "stroke-width": 1.2 }, svg);

      const g = el("g", { "clip-path": "url(#par-clip)" }, svg);
      if ($("par-ref").checked) {
        [[1, "#94a3b8"], [3, "#64748b"], [6, "#cbd5e1"]].forEach(([qr, col]) => {
          if (Math.abs(qr - q2) < 0.01) return;
          let d = "";
          for (let x = 0; x <= 10.001; x += 0.05) {
            const y = x * (9 - qr - x);
            d += (d ? " L" : "M") + fmt(X(x), 1) + " " + fmt(Y(y), 1);
          }
          el("path", { d, fill: "none", stroke: col, "stroke-width": 1.5, "stroke-dasharray": "5 4", opacity: 0.85 }, g);
          const px = (9 - qr) / 2;
          el("circle", { cx: X(px), cy: Y(Math.pow(9 - qr, 2) / 4), r: 3.5, fill: col }, g);
        });
      }
      let d = "";
      for (let x = 0; x <= 10.001; x += 0.04) {
        const y = x * (9 - q2 - x);
        d += (d ? " L" : "M") + fmt(X(x), 1) + " " + fmt(Y(y), 1);
      }
      el("path", { d, fill: "none", stroke: "#0b64c8", "stroke-width": 3 }, g);

      if ($("par-tangent").checked) {
        const xa = Math.max(0, q1 - 4), xb = Math.min(10, q1 + 4);
        el("line", { x1: X(xa), y1: Y(pi + slope * (xa - q1)), x2: X(xb), y2: Y(pi + slope * (xb - q1)), stroke: "#c81e1e", "stroke-width": 2 }, g);
      }

      el("line", { x1: X(q1), y1: Y(Math.max(0, pi)), x2: X(q1), y2: Y(pi), stroke: "#c81e1e", "stroke-dasharray": "3 3" }, g);
      el("circle", { cx: X(br), cy: Y(peakPi), r: 6.5, fill: "#1a7f37", stroke: "#fff", "stroke-width": 2 }, g);
      el("text", { x: X(br) - 10, y: Math.max(Y(peakPi) - 12, 20), "text-anchor": "end", "font-size": 12, fill: "#1a7f37", "font-weight": 700 }, svg, `顶点 (${fmt(br, 2)}, ${fmt(peakPi, 2)})`);
      el("circle", { cx: X(q1), cy: Y(pi), r: 6, fill: "#c81e1e", stroke: "#fff", "stroke-width": 2 }, g);
      el("text", { x: Math.min(X(q1) + 9, W - 110), y: Math.min(Math.max(Y(pi) - 12, 24), H - m.b - 8), "font-size": 12, fill: "#c81e1e", "font-weight": 700 }, svg, `当前 (${fmt(q1, 2)}, ${fmt(pi, 2)})`);

      const box = $("par-verdict");
      if (Math.abs(slope) <= 0.06) {
        box.className = "verdict good";
        box.innerHTML = `<b>正好在顶点！</b>边际利润（切线斜率）≈ 0，q₁ = R₁(q₂) = (9 − ${fmt(q2, 2)})/2 = <b>${fmt(br, 2)}</b>。再多产一件，价格下降带来的损失就会超过多卖一件的收入。`;
      } else if (slope > 0) {
        box.className = "verdict";
        box.innerHTML = `<b>切线斜率 = +${fmt(slope, 2)} &gt; 0</b>：现在每多产一点，利润还在往上走，应该<b>增产</b>（把 q₁ 滑块往右拖）。你离最优产量还差 ${fmt(br - q1, 2)} 件。`;
      } else {
        box.className = "verdict warn";
        box.innerHTML = `<b>切线斜率 = ${fmt(slope, 2)} &lt; 0</b>：产量已经过了顶点，现在多产 1 件会让自己降价太多、<b>利润不升反降</b>，应该<b>减产</b>（把 q₁ 滑块往左拖 ${fmt(q1 - br, 2)} 件）。`;
      }
    }
    q1s.addEventListener("input", update);
    q2s.addEventListener("input", update);
    $("par-tangent").addEventListener("change", update);
    $("par-ref").addEventListener("change", update);
    $("par-jump").addEventListener("click", () => { q1s.value = Math.max(0, (9 - (+q2s.value)) / 2); update(); });
    document.querySelectorAll("[data-par-q2]").forEach((b) => b.addEventListener("click", () => {
      q2s.value = b.getAttribute("data-par-q2"); update();
    }));
    update();
  }

  /* ========== 交互 3：反应曲线实验室 ========== */
  function initReaction() {
    const q1s = $("rx-q1"), q2s = $("rx-q2"), as = $("rx-a"), cs = $("rx-c"), svg = $("rx-svg");
    const W = 560, H = 460, m = { l: 56, r: 28, t: 28, b: 54 };
    let path = [];
    let timer = null;
    let turn = 1;

    function state() {
      const a = +as.value, c = +cs.value;
      return { a, c, D: a - c, q1: +q1s.value, q2: +q2s.value, dom: Math.max(a - c + 2, 10) };
    }
    function stopPlay() {
      if (timer) { clearInterval(timer); timer = null; $("rx-play").textContent = "自动演示"; }
    }
    function bestStep(which) {
      const st = state();
      let q1 = st.q1, q2 = st.q2;
      if (which === 1) q1 = Math.max(0, (st.D - q2) / 2);
      else q2 = Math.max(0, (st.D - q1) / 2);
      const moved = Math.max(Math.abs(q1 - st.q1), Math.abs(q2 - st.q2));
      path.push([q1, q2]);
      if (path.length > 80) path.shift();
      q1s.value = q1; q2s.value = q2;
      return moved;
    }
    function update() {
      const st = state();
      q1s.max = st.dom; q2s.max = st.dom;
      $("rx-q1-v").textContent = fmt(st.q1, 2);
      $("rx-q2-v").textContent = fmt(st.q2, 2);
      $("rx-a-v").textContent = fmt(st.a, 1);
      $("rx-c-v").textContent = fmt(st.c, 2);
      const br1 = Math.max(0, (st.D - st.q2) / 2);
      const br2 = Math.max(0, (st.D - st.q1) / 2);
      $("rx-eq-q").textContent = fmt(st.D / 3, 3);
      $("rx-br1").textContent = fmt(br1, 3);
      $("rx-br2").textContent = fmt(br2, 3);
      const P = Math.max(0, st.a - st.q1 - st.q2);
      $("rx-pis").textContent = fmt(st.q1 * (P - st.c), 2) + " / " + fmt(st.q2 * (P - st.c), 2);

      clear(svg);
      const ax = frameAxes(svg, m, W, H, st.dom, st.dom, [0, 2, 4, 6, 8, 10, 12, 14, 16].filter((v) => v <= st.dom), [0, 2, 4, 6, 8, 10, 12, 14, 16].filter((v) => v <= st.dom), "企业 1 产量 q₁ →", "企业 2 产量 q₂ →");
      const { X, Y } = ax;

      el("line", { x1: X(0), y1: Y(st.D), x2: X(st.D / 2), y2: Y(0), stroke: "#0b64c8", "stroke-width": 3 }, svg);
      el("text", { x: X(0.25), y: Y(st.D - 0.35), "font-size": 12.5, fill: "#0b64c8", "font-weight": 700 }, svg, "R₁：q₁=(D−q₂)/2");
      el("line", { x1: X(0), y1: Y(st.D / 2), x2: X(st.D), y2: Y(0), stroke: "#c2521c", "stroke-width": 3 }, svg);
      el("text", { x: X(st.D * 0.72), y: Y(0.14 * st.D) - 10, "text-anchor": "middle", "font-size": 12.5, fill: "#c2521c", "font-weight": 700 }, svg, "R₂：q₂=(D−q₁)/2");

      if ($("rx-show-path").checked && path.length > 1) {
        const pts = path.map(([x, y]) => fmt(X(x), 1) + "," + fmt(Y(y), 1)).join(" ");
        el("polyline", { points: pts, fill: "none", stroke: "#7c3aed", "stroke-width": 1.6, "stroke-dasharray": "4 3", opacity: 0.8 }, svg);
        path.forEach(([x, y], i) => {
          if (i % 1 === 0) el("circle", { cx: X(x), cy: Y(y), r: 2.4, fill: "#7c3aed", opacity: 0.7 }, svg);
        });
      }

      const ce = st.D / 3;
      el("circle", { cx: X(ce), cy: Y(ce), r: 7, fill: "#1a7f37", stroke: "#fff", "stroke-width": 2 }, svg);
      el("text", { x: X(ce) + 11, y: Y(ce) - 11, "font-size": 12, fill: "#1a7f37", "font-weight": 700 }, svg, `均衡 (${fmt(ce, 2)}, ${fmt(ce, 2)})`);

      const cc = st.D / 4;
      el("rect", { x: X(cc) - 5.5, y: Y(cc) - 5.5, width: 11, height: 11, fill: "#c81e1e", transform: `rotate(45 ${X(cc)} ${Y(cc)})`, opacity: 0.85 }, svg);
      el("text", { x: X(cc) - 10, y: Y(cc) - 12, "text-anchor": "end", "font-size": 11.5, fill: "#c81e1e", "font-weight": 600 }, svg, "合谋点");

      el("line", { x1: X(st.q1), y1: Y(0), x2: X(st.q1), y2: Y(st.q2), stroke: "#94a3b8", "stroke-dasharray": "3 3" }, svg);
      el("line", { x1: X(0), y1: Y(st.q2), x2: X(st.q1), y2: Y(st.q2), stroke: "#94a3b8", "stroke-dasharray": "3 3" }, svg);

      if (br1 - st.q1 > 0.02 || st.q1 - br1 > 0.02) {
        el("line", { x1: X(st.q1), y1: Y(st.q2), x2: X(br1), y2: Y(st.q2), stroke: "#0b64c8", "stroke-width": 2.5, "marker-end": "url(#arrB)" }, svg);
      }
      if (br2 - st.q2 > 0.02 || st.q2 - br2 > 0.02) {
        el("line", { x1: X(st.q1), y1: Y(st.q2), x2: X(st.q1), y2: Y(br2), stroke: "#c2521c", "stroke-width": 2.5, "marker-end": "url(#arrO)" }, svg);
      }
      const defs = el("defs", null, svg);
      const mb = el("marker", { id: "arrB", viewBox: "0 0 10 10", refX: 8, refY: 5, markerWidth: 6, markerHeight: 6, orient: "auto-start-reverse" }, defs);
      el("path", { d: "M 0 0 L 10 5 L 0 10 z", fill: "#0b64c8" }, mb);
      const mo = el("marker", { id: "arrO", viewBox: "0 0 10 10", refX: 8, refY: 5, markerWidth: 6, markerHeight: 6, orient: "auto-start-reverse" }, defs);
      el("path", { d: "M 0 0 L 10 5 L 0 10 z", fill: "#c2521c" }, mo);

      el("circle", { cx: X(st.q1), cy: Y(st.q2), r: 7.5, fill: "#dc2626", stroke: "#fff", "stroke-width": 2.2 }, svg);
      el("text", { x: Math.min(X(st.q1) + 11, W - 120), y: Math.min(Y(st.q2) - 10, H - m.b - 6), "font-size": 12, fill: "#b91c1c", "font-weight": 700 }, svg, `(${fmt(st.q1, 2)}, ${fmt(st.q2, 2)})`);

      const box = $("rx-verdict");
      const on1 = Math.abs(st.q1 - br1) < 0.03, on2 = Math.abs(st.q2 - br2) < 0.03;
      const D = st.D;
      if (on1 && on2) {
        box.className = "verdict good";
        box.innerHTML = `<b>这就是纳什均衡！</b>蓝、橙两个箭头都消失了——给定对方产量，谁都无法通过单方面改变产量赚更多。均衡点 = (D/3, D/3) = <b>(${fmt(D / 3, 3)}, ${fmt(D / 3, 3)})</b>。`;
      } else if (Math.abs(st.q1 - D / 4) < 0.03 && Math.abs(st.q2 - D / 4) < 0.03) {
        box.className = "verdict bad";
        box.innerHTML = `<b>你在合谋点 (${fmt(D / 4, 3)}, ${fmt(D / 4, 3)})</b>：两家利润各 ${fmt((D / 4) * (st.a - D / 2 - st.c), 2)}，比古诺高。但注意蓝、橙箭头：给定对方只产 ${fmt(D / 4, 3)}，我最优应该产 <b>${fmt(3 * D / 8, 3)}</b>！点击「自动演示」看合谋如何瓦解。`;
      } else {
        box.className = "verdict";
        box.innerHTML = `当前不在均衡：企业 1 想从 ${fmt(st.q1, 2)} 调到 <b>${fmt(br1, 2)}</b>，企业 2 想从 ${fmt(st.q2, 2)} 调到 <b>${fmt(br2, 2)}</b>。可以只点某一方的「调整」轮流来，也可以直接点「自动演示」。`;
      }
    }

    q1s.addEventListener("input", () => { stopPlay(); path = []; update(); });
    q2s.addEventListener("input", () => { stopPlay(); path = []; update(); });
    as.addEventListener("input", () => { stopPlay(); path = []; q1s.value = 3 * (+as.value - +cs.value) / 3; update(); });
    cs.addEventListener("input", () => { stopPlay(); path = []; update(); });
    $("rx-show-path").addEventListener("change", update);

    document.querySelectorAll("[data-rx-preset]").forEach((b) => b.addEventListener("click", () => {
      stopPlay(); path = [];
      const st = state(), p = b.getAttribute("data-rx-preset");
      let q1 = st.D / 3, q2 = st.D / 3;
      if (p === "cartel") { q1 = st.D / 4; q2 = st.D / 4; }
      else if (p === "mono") { q1 = st.D / 2; q2 = 0; }
      else if (p === "wild") { q1 = st.D * 0.78; q2 = st.D * 0.16; }
      q1s.value = q1; q2s.value = q2;
      update();
    }));

    $("rx-step1").addEventListener("click", () => { stopPlay(); bestStep(1); update(); });
    $("rx-step2").addEventListener("click", () => { stopPlay(); bestStep(2); update(); });
    $("rx-clear").addEventListener("click", () => { path = []; update(); });
    $("rx-play").addEventListener("click", () => {
      if (timer) { stopPlay(); return; }
      $("rx-play").textContent = "暂停演示";
      turn = 1;
      timer = setInterval(() => {
        const moved = bestStep(turn);
        turn = 3 - turn;
        update();
        if (moved < 0.004) { bestStep(moved === 0 ? 0 : 1); stopPlay(); update(); }
      }, 480);
    });

    let dragging = false;
    function dragTo(evt) {
      const st = state();
      const p = svgPoint(svg, evt);
      const q1 = Math.max(0, Math.min(st.dom, ((p.x - m.l) / (W - m.l - m.r)) * st.dom));
      const q2 = Math.max(0, Math.min(st.dom, ((H - m.b - p.y) / (H - m.t - m.b)) * st.dom));
      q1s.value = q1; q2s.value = q2;
      update();
    }
    svg.addEventListener("pointerdown", (e) => { stopPlay(); dragging = true; path = []; svg.setPointerCapture(e.pointerId); dragTo(e); });
    svg.addEventListener("pointermove", (e) => { if (dragging) dragTo(e); });
    svg.addEventListener("pointerup", () => { dragging = false; });
    update();
  }

  /* ========== 交互 4：合谋稳定性 ========== */
  function initCartel() {
    const qcs = $("ct-qc"), svg = $("ct-svg");
    function update() {
      const qc = +qcs.value;
      $("ct-qc-v").textContent = fmt(qc, 2);
      const Pc = Math.max(0, 10 - 2 * qc);
      const piCoop = qc * (Pc - 1);
      const qDev = Math.max(0, (9 - qc) / 2);
      const Pd = Math.max(0, 10 - qc - qDev);
      const piDev = qDev * (Pd - 1);
      const piVic = qc * (Pd - 1);
      const gain = piDev - piCoop;
      const piCournot = 9;

      $("ct-cards").innerHTML = `
        <div class="scenario">
          <h4>① 双方都守约</h4>
          <div>各产 q = <b>${fmt(qc, 2)}</b></div>
          <div>市场价 P = <b>${fmt(Pc, 2)}</b></div>
          <div class="big">每家赚 ${fmt(piCoop, 2)}</div>
          <div class="delta" style="color:#6b7280">行业总利润 ${fmt(2 * piCoop, 2)}</div>
        </div>
        <div class="scenario ${gain > 0.005 ? "highlight" : ""}">
          <h4>② 只有我偷偷多产</h4>
          <div>我产 BR = <b>${fmt(qDev, 2)}</b>（对方仍产 ${fmt(qc, 2)}）</div>
          <div>价格被砸到 P = <b>${fmt(Pd, 2)}</b>；对方只赚 ${fmt(piVic, 2)}</div>
          <div class="big" style="color:${gain > 0.005 ? "#c81e1e" : "#1a7f37"}">我赚 ${fmt(piDev, 2)}</div>
          <div class="delta" style="color:${gain > 0.005 ? "#c81e1e" : "#1a7f37"}">${gain > 0.005 ? "▲ 比守约多赚 +" + fmt(gain, 2) : "▼ 偏离反而少赚 " + fmt(Math.abs(gain), 2)}</div>
        </div>
        <div class="scenario">
          <h4>③ 大家都这么想 → 滑向古诺</h4>
          <div>互相加码，最后各产 <b>3</b></div>
          <div>市场价 P = <b>4</b></div>
          <div class="big" style="color:#c2521c">每家赚 ${piCournot}</div>
          <div class="delta" style="color:#6b7280">比卡特尔理想值少赚 ${fmt(Math.max(0, piCoop - 9), 2)}</div>
        </div>`;

      clear(svg);
      const data = [
        { label: "守约每家", val: Math.max(0, piCoop), col: "#0b64c8" },
        { label: "偷多产者", val: Math.max(0, piDev), col: gain > 0.005 ? "#c81e1e" : "#64748b" },
        { label: "被坑的对手", val: Math.max(0, piVic), col: "#f59e0b" },
        { label: "古诺每家", val: piCournot, col: "#1a7f37" }
      ];
      const maxV = Math.max(22.5, ...data.map((d) => d.val)) * 1.18;
      const bw = 64, gap = 52, x0 = 42, yBase = 200, scale = 165 / maxV;
      el("line", { x1: 26, y1: yBase, x2: 504, y2: yBase, stroke: "#475569", "stroke-width": 1.3 }, svg);
      data.forEach((d, i) => {
        const x = x0 + i * (bw + gap), h = Math.max(1, d.val * scale);
        el("rect", { x, y: yBase - h, width: bw, height: h, fill: d.col, rx: 5 }, svg);
        el("text", { x: x + bw / 2, y: yBase - h - 8, "text-anchor": "middle", "font-size": 13, "font-weight": 700, fill: d.col }, svg, fmt(d.val, 2));
        el("text", { x: x + bw / 2, y: yBase + 20, "text-anchor": "middle", "font-size": 12, fill: "#334155" }, svg, d.label);
      });

      const box = $("ct-verdict");
      if (gain > 0.005) {
        box.className = "verdict bad";
        box.innerHTML = `<b>合谋守不住！</b>当大家都信守着 ${fmt(qc, 2)} 时，我偷偷把产量改成反应函数给出的 ${fmt(qDev, 2)}，我的利润从 ${fmt(piCoop, 2)} 涨到 <b>${fmt(piDev, 2)}</b>。代价是对手利润跌到 ${fmt(piVic, 2)}——但模型假设没人能拦着我单方面改产量。`;
      } else {
        box.className = "verdict good";
        box.innerHTML = `<b>在这个产量下偏离无利可图</b>（偏离多赚 ${fmt(gain, 2)}）。原因是约定产量 ${fmt(qc, 2)} ≥ 3，本身就已经高于古诺均衡 3，并不是大家最想维持的卡特尔点 2.25。`;
      }
    }
    qcs.addEventListener("input", update);
    document.querySelectorAll("[data-ct-qc]").forEach((b) => b.addEventListener("click", () => {
      qcs.value = b.getAttribute("data-ct-qc"); update();
    }));
    update();
  }

  /* ========== 交互 5：n 家企业推广 ========== */
  function initNFirms() {
    const ns = $("nf-n"), svg = $("nf-svg");
    ns.max = 100;
    function stats(n) {
      const q = 9 / (n + 1), Q = n * q, P = 10 - Q, pie = q * (P - 1);
      return { q, Q, P, pie, pit: n * pie };
    }
    function update() {
      const n = +ns.value;
      $("nf-n-v").textContent = n;
      const s = stats(n);
      $("nf-q").textContent = fmt(s.q, 2);
      $("nf-Q").textContent = fmt(s.Q, 2);
      $("nf-P").textContent = fmt(s.P, 2);
      $("nf-pie").textContent = fmt(s.pie, 2);
      $("nf-pit").textContent = fmt(s.pit, 2);
      $("nf-th-cur").textContent = n === 1 ? "当前：垄断" : n === 2 ? "当前：古诺" : "当前 n = " + n;
      $("nf-td-Q").textContent = fmt(s.Q, 2);
      $("nf-td-P").textContent = fmt(s.P, 2);
      $("nf-td-pit").textContent = fmt(s.pit, 2);

      clear(svg);
      const W = 520, H = 360, m = { l: 52, r: 26, t: 26, b: 52 };
      const ax = frameAxes(svg, m, W, H, 11, 11, [0, 2, 4, 6, 8, 10], [0, 2, 4, 6, 8, 10], "Q（行业总产量）", "P（市场价格）");
      const { X, Y } = ax;
      el("line", { x1: X(0), y1: Y(10), x2: X(10), y2: Y(0), stroke: "#0b64c8", "stroke-width": 3 }, svg);
      el("line", { x1: m.l, y1: Y(1), x2: W - m.r, y2: Y(1), stroke: "#c2521c", "stroke-dasharray": "5 4", "stroke-width": 1.4 }, svg);
      el("text", { x: m.l + 6, y: Y(1) - 7, "font-size": 11.5, fill: "#c2521c" }, svg, "边际成本 c = 1（完全竞争价）");

      el("rect", { x: X(0), y: Y(s.P), width: X(s.Q) - X(0), height: Y(1) - Y(s.P), fill: "#7c3aed", "fill-opacity": 0.14, stroke: "#7c3aed", "stroke-dasharray": "4 3" }, svg);
      el("text", { x: Math.max(X(1.2), (X(0) + X(s.Q)) / 2 - 42), y: Math.min(Y(1) - 10, (Y(s.P) + Y(1)) / 2), "font-size": 11.5, fill: "#6d28d9", "font-weight": 700 }, svg, "行业总利润面积");

      [[1, "#7c3aed", "垄断"], [2, "#0b64c8", "古诺"]].forEach(([nn, col, lab]) => {
        if (nn === n) return;
        const r = stats(nn);
        el("circle", { cx: X(r.Q), cy: Y(r.P), r: 6, fill: col, opacity: 0.85 }, svg);
        el("text", { x: X(r.Q) - 10, y: Y(r.P) + 22, "text-anchor": "end", "font-size": 11.5, fill: col, "font-weight": 600 }, svg, lab);
      });
      el("circle", { cx: X(9), cy: Y(1), r: 5, fill: "#c2521c", opacity: 0.6 }, svg);

      el("circle", { cx: X(s.Q), cy: Y(s.P), r: 8, fill: n === 1 ? "#7c3aed" : n === 2 ? "#0b64c8" : "#dc2626", stroke: "#fff", "stroke-width": 2.5 }, svg);
      const anchor = s.Q > 7.2 ? "end" : "start";
      const tx = s.Q > 7.2 ? X(s.Q) - 12 : X(s.Q) + 12;
      el("text", { x: tx, y: Y(s.P) + 5, "text-anchor": anchor, "font-size": 12.5, fill: "#dc2626", "font-weight": 700 }, svg, n === 1 ? `垄断 (4.5, 5.5)` : n === 2 ? `古诺 (6, 4)` : `n=${n}: (Q=${fmt(s.Q, 2)}, P=${fmt(s.P, 2)})`);
    }
    ns.addEventListener("input", update);
    document.querySelectorAll("[data-nf]").forEach((b) => b.addEventListener("click", () => {
      ns.value = b.getAttribute("data-nf"); update();
    }));
    update();
  }

  /* ========== 交互 6：重复剔除 ========== */
  function initElimination() {
    const ss = $("elim-step"), svg = $("elim-svg");
    const maxStep = 14;
    let mode = 2, timer = null;

    function series() {
      const arr = [{ L: 0, U: 9 }];
      for (let k = 1; k <= maxStep; k++) {
        const prev = arr[k - 1];
        let L = prev.L, U = prev.U;
        if (mode === 2) {
          if (k % 2 === 1) U = (9 - prev.L) / 2;
          else L = (9 - prev.U) / 2;
        } else {
          if (k === 1) U = 4.5;
        }
        arr.push({ L, U });
      }
      return arr;
    }
    function stopPlay() { if (timer) { clearInterval(timer); timer = null; $("elim-play").textContent = "自动播放"; } }
    function update() {
      const arr = series();
      const k = +ss.value;
      $("elim-step-v").textContent = k;
      $("elim-mode-2").classList.toggle("active", mode === 2);
      $("elim-mode-n").classList.toggle("active", mode !== 2);
      const cur = arr[k], prev = arr[Math.max(0, k - 1)];
      $("elim-interval").textContent = `[${fmt(cur.L, 5)}, ${fmt(cur.U, 5)}]`;
      $("elim-width").textContent = fmt(cur.U - cur.L, 5);

      clear(svg);
      const left = 78, right = 512, x = (v) => left + (v / 9) * (right - left);
      [0, 2.25, 3, 4.5, 6, 9].forEach((t) => {
        el("line", { x1: x(t), y1: 28, x2: x(t), y2: 378, stroke: t === 3 ? "#1a7f37" : "#e2e8f0", "stroke-width": t === 3 ? 1.8 : 1, "stroke-dasharray": t === 3 ? "5 4" : "none" }, svg);
        el("text", { x: x(t), y: 396, "text-anchor": "middle", "font-size": 11.5, fill: t === 3 ? "#1a7f37" : "#64748b", "font-weight": t === 3 ? 700 : 400 }, svg, fmt(t));
      });
      el("text", { x: x(3), y: 18, "text-anchor": "middle", "font-size": 11.5, fill: "#1a7f37", "font-weight": 700 }, svg, "极限 q* = 3");

      const start = Math.max(0, k - 8);
      const rows = [];
      for (let i = start; i <= k; i++) rows.push(i);
      const rowH = Math.min(40, 340 / Math.max(rows.length, 1));
      rows.forEach((i, idx) => {
        const y = 42 + idx * rowH, bh = Math.min(24, rowH - 10);
        const it = arr[i], pv = arr[Math.max(0, i - 1)];
        el("text", { x: left - 10, y: y + bh / 2 + 4, "text-anchor": "end", "font-size": 11.5, fill: i === k ? "#0b64c8" : "#475569", "font-weight": i === k ? 700 : 400 }, svg, i === 0 ? "起点" : "第" + i + "步");
        el("rect", { x: left, y, width: right - left, height: bh, fill: i === k ? "#f8fafc" : "#f1f5f9", rx: 4 }, svg);
        if (i > 0 && (pv.L < it.L || pv.U > it.U)) {
          if (pv.L < it.L) el("rect", { x: x(pv.L), y, width: x(it.L) - x(pv.L), height: bh, fill: "#fecaca", opacity: 0.85 }, svg);
          if (pv.U > it.U) el("rect", { x: x(it.U), y, width: x(pv.U) - x(it.U), height: bh, fill: "#fecaca", opacity: 0.85 }, svg);
        }
        el("rect", { x: x(it.L), y, width: Math.max(1.5, x(it.U) - x(it.L)), height: bh, fill: i === k ? "#0b64c8" : "#60a5fa", rx: 3 }, svg);
      });

      const box = $("elim-verdict");
      const exp = $("elim-explain");
      if (mode === 2) {
        $("elim-limit").textContent = "3";
        const notes = [
          "起点：产量在 [0, a−c] = [0, 9] 之间都有可能。",
          "第 1 步（删高端）：超过垄断产量 (a−c)/2 = 4.5 的产量，无论对手产多少，都不如产 4.5 赚得多——严格劣，删掉。",
          "第 2 步（删低端）：对手不会产超过 4.5，所以「对手最多产 4.5」时我的最优产量是 (9−4.5)/2 = 2.25；低于 2.25 也是严格劣，删掉。",
          "第 3 步（再删高端）：对手不会低于 2.25，所以对手至少产 2.25 时，我的最优产量至多 (9−2.25)/2 = 3.375，高于 3.375 删掉。",
          "第 4 步（再删低端）：对手最多产 3.375 → 我至少该产 (9−3.375)/2 = 2.8125 → 把 2.8125 以下删掉。"
        ];
        exp.textContent = k <= 4 ? notes[k] : `继续用「对手区间两端 → 我的最优反应区间」来回夹逼（第 ${k} 步）。注意：重复剔除只用了一个假设——大家都是理性的，而且知道对方也是理性的。`;
        box.className = "verdict good";
        box.innerHTML = k < 8
          ? `区间还剩 <b>[${fmt(cur.L, 5)}, ${fmt(cur.U, 5)}]</b>，宽度 ${fmt(cur.U - cur.L, 4)}。继续点「下一步」，两端会无限逼近 <b>3 = (a−c)/3</b>——和第 1 课一样，最后只剩一个点。`
          : `区间已收缩到 <b>[${fmt(cur.L, 6)}, ${fmt(cur.U, 6)}]</b>，宽度只剩 ${fmt(cur.U - cur.L, 6)}，非常接近均衡点 3。这从「第 1 课重复剔除」的角度独立验证了古诺均衡！`;
      } else {
        $("elim-limit").textContent = "压不下去";
        exp.textContent = k === 0
          ? "三家及以上的模式：第一步仍然能删掉超过垄断产量 4.5 的部分，但之后就卡住了。"
          : "为什么卡住了？因为「另外两家最多一共产 2 × 4.5 = 9」——市场已经被填满，我哪怕只产 0 都有可能是最佳应对，所以低端删不掉。";
        box.className = "verdict warn";
        box.innerHTML = `当前区间停在 <b>[${fmt(cur.L, 4)}, ${fmt(cur.U, 4)}]</b>。<b>结论：双头古诺（只有两家）能被重复剔除唯一化到 3；三家及以上只能剔除第一步，区间停在 [0, (a−c)/2]，无法唯一化。</b>`;
      }
    }

    ss.addEventListener("input", () => { stopPlay(); update(); });
    $("elim-mode-2").addEventListener("click", () => { stopPlay(); mode = 2; ss.value = 0; update(); });
    $("elim-mode-n").addEventListener("click", () => { stopPlay(); mode = 3; ss.value = 0; update(); });
    $("elim-prev").addEventListener("click", () => { stopPlay(); ss.value = Math.max(0, +ss.value - 1); update(); });
    $("elim-next").addEventListener("click", () => { stopPlay(); ss.value = Math.min(maxStep, +ss.value + 1); update(); });
    $("elim-reset").addEventListener("click", () => { stopPlay(); ss.value = 0; update(); });
    $("elim-play").addEventListener("click", () => {
      if (timer) { stopPlay(); return; }
      if (+ss.value >= maxStep) ss.value = 0;
      $("elim-play").textContent = "暂停播放";
      timer = setInterval(() => {
        ss.value = +ss.value + 1; update();
        if (+ss.value >= (mode === 2 ? 10 : 3)) stopPlay();
      }, 950);
    });
    update();
  }

  /* ========== 交互 7：非对称成本 ========== */
  function initAsym() {
    const c1s = $("as-c1"), c2s = $("as-c2"), svg = $("as-svg");
    const a = 10;
    function update() {
      const c1 = +c1s.value, c2 = +c2s.value;
      $("as-c1-v").textContent = fmt(c1, 1);
      $("as-c2-v").textContent = fmt(c2, 1);
      const f1 = (q2) => Math.max(0, (a - c1 - q2) / 2);
      const f2 = (q1) => Math.max(0, (a - c2 - q1) / 2);
      const cands = [
        [(a - 2 * c1 + c2) / 3, (a - 2 * c2 + c1) / 3],
        [f1(0), 0],
        [0, f2(0)]
      ];
      let best = cands[0];
      for (const cd of cands) {
        if (cd[0] >= -1e-7 && cd[1] >= -1e-7 && Math.abs(f1(cd[1]) - cd[0]) < 1e-5 && Math.abs(f2(cd[0]) - cd[1]) < 1e-5) { best = cd; break; }
      }
      const q1 = Math.max(0, best[0]), q2 = Math.max(0, best[1]);
      const P = a - q1 - q2;
      const pi1 = q1 * (P - c1), pi2 = q2 * (P - c2);
      $("as-q1").textContent = fmt(q1, 2);
      $("as-q2").textContent = fmt(q2, 2);
      $("as-P").textContent = fmt(P, 2);
      $("as-pi1").textContent = fmt(pi1, 2);
      $("as-pi2").textContent = fmt(pi2, 2);

      clear(svg);
      const W = 520, H = 400, m = { l: 52, r: 24, t: 26, b: 48 };
      const dom = 11;
      const ax = frameAxes(svg, m, W, H, dom, dom, [0, 2, 4, 6, 8, 10], [0, 2, 4, 6, 8, 10], "企业 1 产量 q₁", "企业 2 产量 q₂");
      const { X, Y } = ax;
      el("line", { x1: X(0), y1: Y(a - c1), x2: X(Math.max(0, (a - c1) / 2)), y2: Y(0), stroke: "#0b64c8", "stroke-width": 3 }, svg);
      el("line", { x1: X(0), y1: Y((a - c2) / 2), x2: X(Math.max(0, a - c2)), y2: Y(0), stroke: "#c2521c", "stroke-width": 3 }, svg);
      el("text", { x: X(0.2), y: Y(Math.min(dom - 0.4, a - c1)) + 4, "font-size": 12, fill: "#0b64c8", "font-weight": 700 }, svg, `R₁ (c₁=${fmt(c1, 1)})`);
      el("text", { x: Math.min(X(a - c2) + 6, W - 120), y: Y(0.4) - 6, "font-size": 12, fill: "#c2521c", "font-weight": 700 }, svg, `R₂ (c₂=${fmt(c2, 1)})`);

      el("line", { x1: X(q1), y1: Y(0), x2: X(q1), y2: Y(q2), stroke: "#64748b", "stroke-dasharray": "4 3" }, svg);
      el("line", { x1: X(0), y1: Y(q2), x2: X(q1), y2: Y(q2), stroke: "#64748b", "stroke-dasharray": "4 3" }, svg);
      el("circle", { cx: X(q1), cy: Y(q2), r: 7, fill: "#1a7f37", stroke: "#fff", "stroke-width": 2 }, svg);
      el("text", { x: Math.min(X(q1) + 10, W - 110), y: Math.min(Y(q2) - 12, H - m.b - 10), "font-size": 12, fill: "#1a7f37", "font-weight": 700 }, svg, `(${fmt(q1, 2)}, ${fmt(q2, 2)})`);

      const box = $("as-verdict");
      if (q1 > 1e-6 && q2 > 1e-6) {
        box.className = "verdict good";
        box.innerHTML = `内点解：<b>q₁* = (a − 2c₁ + c₂)/3 = ${fmt(q1, 3)}</b>，<b>q₂* = (a − 2c₂ + c₁)/3 = ${fmt(q2, 3)}</b>。差值检验：q₁* − q₂* = ${fmt(q1 - q2, 3)}，而成本差 c₂ − c₁ = <b>${fmt(c2 - c1, 2)}</b> —— 成本每低 1 块，均衡产量就多 1 件，利润则是成本差更大的倍数。`;
      } else {
        box.className = "verdict warn";
        box.innerHTML = `<b>出现角点解（一方被挤出市场）！</b>成本劣势太大时，对称内点公式会算出负数产量（产量不能为负），实际均衡变成 q₁* = ${fmt(q1, 2)}、q₂* = ${fmt(q2, 2)}，由还能活下去的那家按垄断反应函数生产。`;
      }
    }
    c1s.addEventListener("input", update);
    c2s.addEventListener("input", update);
    document.querySelectorAll("[data-as-preset]").forEach((b) => b.addEventListener("click", () => {
      const [v1, v2] = b.getAttribute("data-as-preset").split(",");
      c1s.value = v1; c2s.value = v2; update();
    }));
    update();
  }

  /* ========== 页面框架：目录、进度、清单、速查、打印 ========== */
  function initChrome() {
    const bar = $("readingProgress");
    const links = Array.from(document.querySelectorAll(".toc a"));
    const secs = links.map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);
    function onScroll() {
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      bar.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + "%";
      let cur = secs[0] && secs[0].id;
      for (const s of secs) {
        if (s.getBoundingClientRect().top <= 110) cur = s.id;
      }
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
    const key = window.GT_LESSON_KEY || "gt-lesson5-checklist";
    let saved = [];
    try { saved = JSON.parse(localStorage.getItem(key) || "[]"); } catch (e) { saved = []; }
    function refreshChecks(persist) {
      let n = 0;
      checks.forEach((c, i) => {
        c.closest("li").classList.toggle("done", c.checked);
        if (c.checked) n++;
      });
      const label = $("checkCount"), fill = $("checkBar");
      if (label) label.textContent = `已完成 ${n} / ${checks.length}`;
      if (fill) fill.style.width = (checks.length ? (n / checks.length) * 100 : 0) + "%";
      if (persist) {
        try { localStorage.setItem(key, JSON.stringify(checks.map((c) => c.checked))); } catch (e) {}
      }
    }
    checks.forEach((c, i) => { if (saved[i]) c.checked = true; c.addEventListener("change", () => refreshChecks(true)); });
    refreshChecks(false);
    const resetC = $("checkReset");
    if (resetC) resetC.addEventListener("click", () => { checks.forEach((c) => (c.checked = false)); refreshChecks(true); });

    const copyBtn = $("copyCheat");
    if (copyBtn) copyBtn.addEventListener("click", () => {
      const txt = $("cheatText").innerText;
      const done = () => { copyBtn.textContent = "已复制 ✓"; setTimeout(() => (copyBtn.textContent = "复制速查表"), 1500); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, done);
      else {
        const ta = document.createElement("textarea"); ta.value = txt; document.body.appendChild(ta); ta.select();
        try { document.execCommand("copy"); } catch (e) {}
        document.body.removeChild(ta); done();
      }
    });
  }

  initDemand();
  initParabola();
  initReaction();
  initCartel();
  initNFirms();
  initElimination();
  initAsym();
  initChrome();
})();
