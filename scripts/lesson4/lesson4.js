/* ===== 第 4 课专属交互 ===== */
function signed(x) { return String(x).replace("-", "−"); }
function fxSigned(x, d = 3) {
  const s = fmt(x, d);
  return (x > 0 ? "+" : "") + s.replace("-", "−");
}
function mkScale(m, W, H, xmin, xmax, ymin, ymax) {
  const pw = W - m.l - m.r, ph = H - m.t - m.b;
  return {
    X: (x) => m.l + (x - xmin) / (xmax - xmin) * pw,
    Y: (y) => m.t + (ymax - y) / (ymax - ymin) * ph,
    pw, ph
  };
}
function simpleAxes(svg, m, W, H, sc, xt, yt, xl, yl, xmin, xmax, ymin, ymax) {
  for (const t of xt) {
    el("line", { x1: sc.X(t), y1: m.t, x2: sc.X(t), y2: m.t + sc.ph, stroke: "#f1f5f9", "stroke-width": 1 }, svg);
    el("text", { x: sc.X(t), y: m.t + sc.ph + 19, "text-anchor": "middle", "font-size": 11.5, fill: "#64748b" }, svg, fmt(t, 2));
  }
  for (const t of yt) {
    el("line", { x1: m.l, y1: sc.Y(t), x2: m.l + sc.pw, y2: sc.Y(t), stroke: t === 0 && ymin < 0 ? "#94a3b8" : "#f1f5f9", "stroke-width": t === 0 && ymin < 0 ? 1.4 : 1 }, svg);
    el("text", { x: m.l - 8, y: sc.Y(t) + 4, "text-anchor": "end", "font-size": 11.5, fill: "#64748b" }, svg, signed(fmt(t, 2)));
  }
  el("line", { x1: m.l, y1: m.t + sc.ph, x2: m.l + sc.pw, y2: m.t + sc.ph, stroke: "#475569", "stroke-width": 1.4 }, svg);
  el("line", { x1: m.l, y1: m.t, x2: m.l, y2: m.t + sc.ph, stroke: "#475569", "stroke-width": 1.4 }, svg);
  el("text", { x: m.l + sc.pw / 2, y: H - 4, "text-anchor": "middle", "font-size": 12.5, fill: "#334155", "font-weight": 600 }, svg, xl);
  el("text", { x: 14, y: m.t + sc.ph / 2, "text-anchor": "middle", "font-size": 12, fill: "#334155", "font-weight": 600, transform: `rotate(-90 14 ${m.t + sc.ph / 2})` }, svg, yl);
}
function sqX(svg, sc, evt) { return svgPoint(svg, evt).x; }

/* 交互 1：纯战略找茬器 */
function initCoinBrute() {
  const V = [[[1, -1], [-1, 1]], [[-1, 1], [1, -1]]];
  const rL = ["我猜左", "我猜右"], cL = ["对方猜左", "对方猜右"];
  const rShort = ["左", "右"], cShort = ["左", "右"];
  let checked = {}, sel = null;

  function checkCell(r, c) {
    const myCur = V[r][c][0], myAlt = V[1 - r][c][0];
    const opCur = V[r][c][1], opAlt = V[r][1 - c][1];
    checked[r + "," + c] = { myWant: myAlt > myCur, opWant: opAlt > opCur };
    sel = { r, c };
    render();
  }

  function render() {
    let nChk = Object.keys(checked).length;
    $("cb-table-box").parentElement.querySelectorAll(".tag-red").forEach(() => {});
    const tag = document.querySelector("#w-coinbrute .widget-head .tag-red");
    tag.textContent = `已验证 ${nChk} / 4 格`;

    let h = `<table class="mx-table" style="width:100%"><thead><tr><th class="mx-corner">我＼对方</th><th class="mx-ch">对方猜左</th><th class="mx-ch">对方猜右</th></tr></thead><tbody>`;
    for (let r = 0; r < 2; r++) {
      h += `<tr><th class="mx-rh">我猜${rShort[r]}</th>`;
      for (let c = 0; c < 2; c++) {
        const info = checked[r + "," + c];
        let cls = "mx-cell clickable";
        let style = "";
        if (sel && sel.r === r && sel.c === c) style = "border:3px solid #0b64c8;";
        else if (sel && ((sel.myWant && r === 1 - sel.r && c === sel.c) || (sel.opWant && r === sel.r && c === 1 - sel.c))) cls += " mx-win";
        const tagTxt = info ? `<span class="cell-tag" style="color:${info.opWant ? "#c81e1e" : "#b45309"}">${info.opWant ? "对方想改 ✗" : ""}${info.myWant ? (info.opWant ? " / 我也想改" : "我想改 ✗") : ""}</span>` : `<span class="cell-tag" style="color:#94a3b8">点我检查</span>`;
        h += `<td class="${cls}" style="${style}" data-cb="${r},${c}"><span class="pv1">${fxSigned(V[r][c][0], 0)}</span> / <span class="pv2">${fxSigned(V[r][c][1], 0)}</span>${tagTxt}</td>`;
      }
      h += "</tr>";
    }
    $("cb-table-box").innerHTML = h + "</tbody></table>";
    $("cb-table-box").querySelectorAll("[data-cb]").forEach((td) => td.addEventListener("click", () => {
      const [r, c] = td.getAttribute("data-cb").split(",").map(Number);
      checkCell(r, c);
    }));

    if (sel) {
      const r = sel.r, c = sel.c, info = checked[r + "," + c];
      const myCur = V[r][c][0], myAlt = V[1 - r][c][0], opCur = V[r][c][1], opAlt = V[r][1 - c][1];
      $("cb-info").innerHTML = `
        <div style="font-weight:700;color:#0b4ea2;margin-bottom:6px">检查格子（我猜${rShort[r]}，对方猜${cShort[c]}）</div>
        <ul class="cmp-list">
          <li class="${info.myWant ? "no" : "ok"}">我单方面改（改猜${rShort[1 - r]}）：我的收益 ${fxSigned(myCur, 0)} → ${fxSigned(myAlt, 0)}，${info.myWant ? "<b>我想改！</b>" : "我不想改"}</li>
          <li class="${info.opWant ? "no" : "ok"}">对方单方面改（改猜${cShort[1 - c]}）：对方收益 ${fxSigned(opCur, 0)} → ${fxSigned(opAlt, 0)}，${info.opWant ? "<b>对方想改！</b>" : "对方不想改"}</li>
        </ul>
        <div style="font-size:13.5px"><b>结论：</b>只要有一方想改，这一格就不可能是纳什均衡。（矩阵中绿框就是它想跳去的格子）</div>`;
    } else {
      $("cb-info").innerHTML = `<p class="w-explain" style="margin:0">还没选格子。点左边任意一格，看看「我改一下」或「对方改一下」会不会赚得更多。</p>`;
    }

    const v = $("cb-verdict");
    if (nChk === 4) {
      v.className = "verdict warn";
      v.innerHTML = `<b>四个格子全部验证完：每一格都至少有一方想反悔，纯战略纳什均衡 = 0 个！</b>那游戏没答案吗？有——答案不在「非左即右」，而在「按概率随机出」里。<a href="#w-expected" style="font-weight:700">下滑看交互 2 的概率答案 →</a>`;
    } else {
      v.className = "verdict";
      v.innerHTML = `已经检查了 ${nChk} 个格子，暂时发现都有人不满意。把 4 格全点一遍看看是不是「全军覆没」。`;
    }
  }

  $("cb-next").addEventListener("click", () => {
    for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) {
      if (!checked[r + "," + c]) { checkCell(r, c); return; }
    }
    checkCell(sel ? sel.r : 0, sel ? sel.c : 0);
  });
  $("cb-reset").addEventListener("click", () => { checked = {}; sel = null; render(); });
  render();
}

/* 交互 2：期望收益 + 蒙特卡洛模拟 */
function initExpected() {
  const ps = $("ex-p");
  const lineSvg = $("ex-line-svg"), barSvg = $("ex-bar-svg");
  const W = 520, H = 340, m = { l: 48, r: 26, t: 28, b: 50 };
  const sc = mkScale(m, W, H, 0, 1, -1.2, 1.2);

  function update() {
    const p = +ps.value;
    const uL = 1 - 2 * p, uR = 2 * p - 1;
    $("ex-p-v").textContent = fmt(p, 2);
    $("ex-v-left").textContent = fxSigned(uL, 2);
    $("ex-v-right").textContent = fxSigned(uR, 2);
    $("ex-gap").textContent = fmt(Math.abs(uL - uR), 2);

    clear(lineSvg);
    // 分区底色
    el("rect", { x: sc.X(0), y: m.t, width: sc.X(0.5) - sc.X(0), height: sc.ph, fill: "#fde8e8", opacity: 0.55 }, lineSvg);
    el("rect", { x: sc.X(0.5), y: m.t, width: sc.X(1) - sc.X(0.5), height: sc.ph, fill: "#e8f2fe", opacity: 0.65 }, lineSvg);
    simpleAxes(lineSvg, m, W, H, sc, [0, 0.2, 0.4, 0.6, 0.8, 1], [-1, -0.5, 0, 0.5, 1], "p = 我猜左的概率", "对方的期望收益");
    el("text", { x: sc.X(0.25), y: m.t + 16, "text-anchor": "middle", "font-size": 11.5, fill: "#0b64c8", "font-weight": 700 }, lineSvg, "蓝线在上 → 对方选猜左");
    el("text", { x: sc.X(0.75), y: m.t + 16, "text-anchor": "middle", "font-size": 11.5, fill: "#c2521c", "font-weight": 700 }, lineSvg, "橙线在上 → 对方选猜右");
    el("line", { x1: sc.X(0), y1: sc.Y(1), x2: sc.X(1), y2: sc.Y(-1), stroke: "#0b64c8", "stroke-width": 3 }, lineSvg);
    el("line", { x1: sc.X(0), y1: sc.Y(-1), x2: sc.X(1), y2: sc.Y(1), stroke: "#c2521c", "stroke-width": 3 }, lineSvg);
    el("line", { x1: sc.X(0.5), y1: m.t, x2: sc.X(0.5), y2: m.t + sc.ph, stroke: "#1a7f37", "stroke-dasharray": "5 4", "stroke-width": 2 }, lineSvg);
    el("circle", { cx: sc.X(0.5), cy: sc.Y(0), r: 7, fill: "#1a7f37", stroke: "#fff", "stroke-width": 2 }, lineSvg);
    el("text", { x: sc.X(0.5) + 9, y: sc.Y(0) - 12, "font-size": 11.5, fill: "#1a7f37", "font-weight": 700 }, lineSvg, "均衡 p=1/2");

    el("line", { x1: sc.X(p), y1: m.t + 22, x2: sc.X(p), y2: m.t + sc.ph, stroke: "#7c3aed", "stroke-width": 2 }, lineSvg);
    el("line", { x1: sc.X(p), y1: sc.Y(uL), x2: sc.X(p), y2: sc.Y(uR), stroke: "#7c3aed", "stroke-width": 5, "stroke-linecap": "round", opacity: 0.35 }, lineSvg);
    el("circle", { cx: sc.X(p), cy: sc.Y(uL), r: 5.5, fill: "#0b64c8", stroke: "#fff", "stroke-width": 1.6 }, lineSvg);
    el("circle", { cx: sc.X(p), cy: sc.Y(uR), r: 5.5, fill: "#c2521c", stroke: "#fff", "stroke-width": 1.6 }, lineSvg);
    const box = $("ex-verdict");
    if (Math.abs(p - 0.5) < 0.004) {
      box.className = "verdict good";
      box.innerHTML = `<b>p = 0.5，正好压在交点上！</b>对方选「猜左」得 <b>0</b>，选「猜右」也得 <b>0</b>——两条收益线在此相交。对方选哪个都赚不到便宜，所以「只让我用 50/50 混合」时他不会想针对我（反过来他也不在乎我换哪个纯战略，但对称地我也要对 q=0.5 无差异，合起来就是混合均衡）。`;
    } else if (uL > uR) {
      box.className = "verdict warn";
      box.innerHTML = `<b>蓝线（对方猜左）在上方</b>：对方若纯「猜左」，期望收益为 <b>${fxSigned(uL, 3)}</b>；若纯「猜右」只得 ${fxSigned(uR, 3)}。所以他理性的做法是全猜左——<b>你的随机比例偏离 50% 越多，他被利用的空间（紫色竖条）就越大</b>。`;
    } else {
      box.className = "verdict warn";
      box.innerHTML = `<b>橙线（对方猜右）在上方</b>：对方若纯「猜右」，期望收益为 <b>${fxSigned(uR, 3)}</b>；若纯「猜左」只得 ${fxSigned(uL, 3)}。对方会全选「猜右」来赚你。把 p 拉回 0.5 他就没便宜占了。`;
    }

    // 小柱状图
    clear(barSvg);
    const bw = 56, baseY = 92, scale = 62;
    el("line", { x1: 18, y1: baseY, x2: 302, y2: baseY, stroke: "#64748b", "stroke-width": 1.3 }, barSvg);
    [[uL, 56, "#0b64c8", "对方猜左"], [uR, 190, "#c2521c", "对方猜右"]].forEach(([v, x, col, lab]) => {
      const h = Math.max(1, Math.abs(v) * scale), y = v >= 0 ? baseY - h : baseY;
      el("rect", { x, y, width: bw, height: h, fill: col, rx: 4, opacity: 0.9 }, barSvg);
      el("text", { x: x + bw / 2, y: v >= 0 ? y - 6 : y + h + 14, "text-anchor": "middle", "font-size": 13, "font-weight": 700, fill: col }, barSvg, fxSigned(v, 2));
      el("text", { x: x + bw / 2, y: 168, "text-anchor": "middle", "font-size": 12, fill: "#334155" }, barSvg, lab);
    });
  }

  function runSim(N) {
    const p = +ps.value;
    const mode = $("ex-opp-mode").value;
    let myLeftN = 0, sumOpp = 0;
    for (let i = 0; i < N; i++) {
      const myLeft = Math.random() < p;
      const opLeft = mode === "left" ? true : mode === "right" ? false : Math.random() < 0.5;
      if (myLeft) myLeftN++;
      sumOpp += (myLeft === opLeft) ? -1 : 1;
    }
    const theory = mode === "left" ? (1 - 2 * p) : mode === "right" ? (2 * p - 1) : 0;
    const modeTxt = mode === "left" ? "固定猜左" : mode === "right" ? "固定猜右" : "也按 50% 随机猜";
    const avg = sumOpp / N;
    $("ex-sim-result").innerHTML = `
      <table style="margin:10px 0 6px;font-size:14px">
        <thead><tr><th>本次模拟 ${N} 局</th><th>实测值</th><th>理论值</th></tr></thead>
        <tbody>
          <tr><td>我实际出「左」的比例</td><td><b>${fmt(myLeftN / N, 3)}</b></td><td>${fmt(p, 2)}（设定的 p）</td></tr>
          <tr><td>对方平均每局得分（你为正分 = 他得分）</td><td><b style="color:${avg > 0.05 ? "#c81e1e" : "#1a7f37"}">${fxSigned(avg, 3)}</b></td><td><b>${fxSigned(theory, 3)}</b></td></tr>
          <tr><td>对方总得分</td><td>${signed(sumOpp)}</td><td>${fxSigned(theory * N, 1)}</td></tr>
        </tbody>
      </table>
      <div style="margin-top:6px">对方策略是「${modeTxt}」。理论公式：对方选左期望 = p×(−1) + (1−p)×(+1) = 1−2p；选右期望 = 2p−1。<b>当理论值为 0 时，实测会在 0 附近小幅波动（样本越大越接近 0）；当理论值为正（如 p=0.2 且对方固定猜左时 +0.6）时，对方就能稳定赚你！</b></div>`;
  }

  ps.addEventListener("input", update);
  document.querySelectorAll("[data-ex-p]").forEach((b) => b.addEventListener("click", () => { ps.value = b.getAttribute("data-ex-p"); update(); }));
  $("ex-sim100").addEventListener("click", () => runSim(100));
  $("ex-sim1000").addEventListener("click", () => runSim(1000));
  update();
}

/* 交互 3：最优反应阶梯线实验室 */
function initBrCurve() {
  const ps = $("br-p"), qs = $("br-q"), svg = $("br-svg");
  const W = 520, H = 480, m = { l: 56, r: 28, t: 26, b: 56 };
  const sc = mkScale(m, W, H, 0, 1, 0, 1);
  let trail = [], timer = null;

  function stopTimer() { if (timer) { clearInterval(timer); timer = null; } }
  function myBR(q) { return Math.abs(q - 0.5) < 1e-6 ? null : q > 0.5 ? 1 : 0; }
  function opBR(p) { return Math.abs(p - 0.5) < 1e-6 ? null : p < 0.5 ? 1 : 0; }

  function update() {
    const p = +ps.value, q = +qs.value;
    $("br-p-v").textContent = fmt(p, 2);
    $("br-q-v").textContent = fmt(q, 2);
    const b1 = myBR(q), b2 = opBR(p);
    $("br-brp").textContent = b1 === null ? "任意 p（无差异）" : "p = " + b1;
    $("br-brq").textContent = b2 === null ? "任意 q（无差异）" : "q = " + b2;

    clear(svg);
    arrowDefs(svg);
    simpleAxes(svg, m, W, H, sc, [0, 0.2, 0.5, 0.8, 1], [0, 0.2, 0.5, 0.8, 1], "p = 我猜左的概率 →", "q = 对方猜左的概率 →");

    const pts = (arr) => arr.map(([x, y]) => fmt(sc.X(x), 1) + "," + fmt(sc.Y(y), 1)).join(" ");
    el("polyline", { points: pts([[0, 0], [0, 0.5], [1, 0.5], [1, 1]]), fill: "none", stroke: "#0b64c8", "stroke-width": 4, "stroke-linejoin": "round" }, svg);
    el("polyline", { points: pts([[0, 1], [0.5, 1], [0.5, 0], [1, 0]]), fill: "none", stroke: "#c2521c", "stroke-width": 4, "stroke-linejoin": "round" }, svg);
    el("text", { x: sc.X(0.7), y: sc.Y(0.5) - 10, "font-size": 11.5, fill: "#0b64c8", "font-weight": 700 }, svg, "我的最优反应（蓝）");
    el("text", { x: sc.X(0.5) + 8, y: sc.Y(0.86), "font-size": 11.5, fill: "#c2521c", "font-weight": 700 }, svg, "对方最优反应（橙）");

    if (trail.length > 1) {
      el("polyline", { points: trail.map(([x, y]) => fmt(sc.X(x), 1) + "," + fmt(sc.Y(y), 1)).join(" "), fill: "none", stroke: "#7c3aed", "stroke-width": 1.7, "stroke-dasharray": "4 3", opacity: 0.8 }, svg);
      trail.forEach(([x, y]) => el("circle", { cx: sc.X(x), cy: sc.Y(y), r: 2.5, fill: "#7c3aed", opacity: 0.75 }, svg));
    }

    // 最优反应箭头
    if (b1 !== null && Math.abs(b1 - p) > 0.01) {
      el("line", { x1: sc.X(p), y1: sc.Y(q), x2: sc.X(b1), y2: sc.Y(q), stroke: "#0b64c8", "stroke-width": 2.4, "marker-end": "url(#mB)" }, svg);
    }
    if (b2 !== null && Math.abs(b2 - q) > 0.01) {
      el("line", { x1: sc.X(p), y1: sc.Y(q), x2: sc.X(p), y2: sc.Y(b2), stroke: "#c2521c", "stroke-width": 2.4, "marker-end": "url(#mO)" }, svg);
    }

    el("circle", { cx: sc.X(0.5), cy: sc.Y(0.5), r: 7.5, fill: "#1a7f37", stroke: "#fff", "stroke-width": 2.2 }, svg);
    el("text", { x: sc.X(0.5) + 10, y: sc.Y(0.5) + 22, "font-size": 12, fill: "#1a7f37", "font-weight": 700 }, svg, "纳什均衡 (1/2, 1/2)");
    el("circle", { cx: sc.X(p), cy: sc.Y(q), r: 7, fill: "#dc2626", stroke: "#fff", "stroke-width": 2.2 }, svg);
    el("text", { x: Math.min(sc.X(p) + 10, W - 100), y: Math.max(sc.Y(q) - 12, 22), "font-size": 12, fill: "#b91c1c", "font-weight": 700 }, svg, `(${fmt(p, 2)}, ${fmt(q, 2)})`);

    const box = $("br-verdict");
    if (Math.abs(p - 0.5) < 0.01 && Math.abs(q - 0.5) < 0.01) {
      box.className = "verdict good";
      box.innerHTML = `<b>两条曲线相交，交点就是均衡！</b>在 (0.5, 0.5) 处，对方 50% 猜左时我对「出左还是出右」已经无差异（收益都是 0），而我选 p = 0.5 也恰好落在我的最优反应线上；对方同理。<b>双方同时都在对方的最优反应集合里 → 谁都不想单方面改。</b>`;
    } else {
      box.className = "verdict";
      box.innerHTML = `当前点不在交点：蓝箭头表示「给定 q=${fmt(q, 2)} 我想把 p 调成 ${b1 === null ? "任意值" : b1}」，橙箭头表示「对方想把 q 调成 ${b2 === null ? "任意值" : b2}」。点「全跳（λ=1）」「固定步幅 λ」看为什么它们都停不住，再点紫色「虚拟行动」看真正收敛到交点。`;
    }
  }

  function setPQ(p, q) {
    ps.value = Math.max(0, Math.min(1, p));
    qs.value = Math.max(0, Math.min(1, q));
    update();
  }

  ps.addEventListener("input", () => { stopTimer(); update(); });
  qs.addEventListener("input", () => { stopTimer(); update(); });
  $("br-lam").addEventListener("input", () => { $("br-lam-v").textContent = fmt(+$("br-lam").value, 2); });
  document.querySelectorAll("[data-br-preset]").forEach((b) => b.addEventListener("click", () => {
    stopTimer(); trail = [];
    const k = b.getAttribute("data-br-preset");
    if (k === "eq") setPQ(0.5, 0.5);
    else if (k === "corner") setPQ(1, 1);
    else setPQ(0.2, 0.8);
  }));
  $("br-clear").addEventListener("click", () => { stopTimer(); trail = []; update(); });

  $("br-pure-play").addEventListener("click", () => {
    if (timer) { stopTimer(); return; }
    trail = [[+ps.value, +qs.value]];
    let turn = 0, steps = 0;
    timer = setInterval(() => {
      let p = +ps.value, q = +qs.value;
      if (turn % 2 === 0) { const b = myBR(q); if (b !== null) p = b; }
      else { const b = opBR(p); if (b !== null) q = b; }
      turn++; steps++;
      trail.push([p, q]);
      setPQ(p, q);
      if (steps >= 16) {
        stopTimer();
        $("br-verdict").className = "verdict warn";
        $("br-verdict").innerHTML = `<b>看到轨迹了吗？纯战略轮流全量调整会绕着四个角兜圈子</b>（看紫色轨迹闭环打转），永远停不到 (0.5, 0.5)。因为大家只想选纯战略「非左即右」，谁也不愿停在中间。把 λ 保持 0.5 点「按步幅 λ 阻尼调整」试试。`;
      }
    }, 480);
    $("br-pure-play").textContent = "演示中（再点停止）";
    const origStop = stopTimer;
    // 文本复位挂钩在 setInterval 结束或点击时处理
    setTimeout(function checkDone() {
      if (!timer) $("br-pure-play").textContent = "纯战略轮流调整（看打转）";
      else setTimeout(checkDone, 300);
    }, 300);
  });

  $("br-damp-play").addEventListener("click", () => {
    stopTimer();
    trail = [[+ps.value, +qs.value]];
    let k = 0;
    timer = setInterval(() => {
      const lam = +$("br-lam").value;
      let p = +ps.value, q = +qs.value;
      const b1 = myBR(q), b2 = opBR(p);
      const t1 = b1 === null ? p : b1, t2 = b2 === null ? q : b2;
      p = p + lam * (t1 - p);
      q = q + lam * (t2 - q);
      trail.push([p, q]);
      k++;
      setPQ(p, q);
      if (k >= 45) {
        stopTimer();
        $("br-verdict").className = "verdict warn";
        $("br-verdict").innerHTML = `<b>固定步幅 λ = ${fmt(lam, 2)} 停不到 (0.5, 0.5)！</b>看紫色轨迹——每次迈出一样大的步子，冲过中线就被推回来，最后稳定绕一个「小环」（极限环）打转。要真停到中心，点下面紫色的「虚拟行动」按钮（让步子越来越小）。`;
      }
    }, 120);
  });

  $("br-fp-play").addEventListener("click", () => {
    stopTimer();
    trail = [[+ps.value, +qs.value]];
    let p = +ps.value, q = +qs.value, k = 0;
    timer = setInterval(() => {
      // 每帧跑 25 个数学步，最多 4000 步；抽样画轨迹防止点过密
      for (let j = 0; j < 25 && k < 4000; j++) {
        k++;
        const b1 = myBR(q), b2 = opBR(p);
        const t1 = b1 === null ? p : b1, t2 = b2 === null ? q : b2;
        const lam = 1 / (k + 1);
        p = p + lam * (t1 - p);
        q = q + lam * (t2 - q);
        if (j % 5 === 0 || k === 1) trail.push([p, q]);
      }
      if (trail.length > 900) trail = trail.filter((_, idx) => idx % 2 === 0 || idx === trail.length - 1);
      setPQ(p, q);
      const dist = Math.abs(p - 0.5) + Math.abs(q - 0.5);
      if ((dist < 0.025 && k >= 200) || k >= 4000) {
        stopTimer();
        $("br-verdict").className = dist < 0.03 ? "verdict good" : "verdict warn";
        $("br-verdict").innerHTML = dist < 0.03
          ? `<b>看到区别了吗？步幅越来越小（λ_k = 1/(k+1)）真的会收敛！</b>迭代 ${k} 步后 (p, q) ≈ (${fmt(p, 3)}, ${fmt(q, 3)})，到均衡 (0.5, 0.5) 的距离已缩到 ${fmt(dist, 3)}。数学上这叫「虚拟行动」（Robinson 1951 证明：这类零和严格竞争博弈里，它必收敛到混合均衡）——对比上面固定 λ 的小环，差距就在「步子会不会越迈越小」。`
          : `已迭代 4000 步，当前 (${fmt(p, 3)}, ${fmt(q, 3)})，距离均衡 ${fmt(dist, 3)} —— 步幅缩小后振幅在持续衰减，已经非常接近中心 (0.5, 0.5)。`;
      }
    }, 20);
  });

  let dragging = false;
  function dragTo(e) {
    const pt = svgPoint(svg, e);
    const p = Math.max(0, Math.min(1, (pt.x - m.l) / sc.pw));
    const q = Math.max(0, Math.min(1, (m.t + sc.ph - pt.y) / sc.ph));
    stopTimer(); trail = [];
    setPQ(Math.round(p * 100) / 100, Math.round(q * 100) / 100);
  }
  svg.addEventListener("pointerdown", (e) => { dragging = true; svg.setPointerCapture(e.pointerId); dragTo(e); });
  svg.addEventListener("pointermove", (e) => { if (dragging) dragTo(e); });
  svg.addEventListener("pointerup", () => { dragging = false; });
  update();
}

/* 交互 4：不动点定理实验 */
function initFixedPoint() {
  const xs = $("fx-x"), svg = $("fx-svg");
  const W = 520, H = 500, m = { l: 56, r: 28, t: 28, b: 56 };
  const sc = mkScale(m, W, H, 0, 1, 0, 1);
  let curveKind = "arc", mode = "normal";
  let iterVals = [], timer = null;

  function f(x) {
    if (mode === "jump") return x < 0.4 ? 0.85 : 0.1;
    if (mode === "open") return 0.5 * x + 0.5;
    if (curveKind === "lin") return 0.8 - 0.6 * x;
    if (curveKind === "s") return 0.5 + 0.45 * Math.tanh(8 * (x - 0.5));
    return 0.15 + 0.75 * x + 0.22 * Math.sin(Math.PI * x);
  }
  function fixedPoints() {
    if (mode !== "normal") return [];
    const roots = [], N = 3000;
    let px = 0, pv = f(0) - 0;
    for (let i = 1; i <= N; i++) {
      const x = i / N, v = f(x) - x;
      if (Math.abs(v) < 1e-9) roots.push(x);
      else if ((pv < 0 && v > 0) || (pv > 0 && v < 0)) {
        let a = px, b = x;
        for (let k = 0; k < 50; k++) {
          const mid = (a + b) / 2;
          if ((f(a) - a) * (f(mid) - mid) <= 0) b = mid; else a = mid;
        }
        roots.push((a + b) / 2);
      }
      px = x; pv = v;
    }
    const uniq = [];
    for (const r of roots) if (!uniq.some((u) => Math.abs(u - r) < 1e-4)) uniq.push(r);
    return uniq;
  }
  function stopTimer() { if (timer) { clearInterval(timer); timer = null; $("fx-cob-auto").textContent = "自动迭代"; } }

  function update() {
    const x = +xs.value;
    $("fx-x-v").textContent = fmt(x, 2);
    const fx = f(x), diff = fx - x, fps = fixedPoints();
    $("fx-r-x").textContent = fmt(x, 3);
    $("fx-r-fx").textContent = fmt(fx, 3);
    $("fx-r-diff").textContent = fxSigned(diff, 3);
    $("fx-n-fp").textContent = mode === "normal" ? String(fps.length) : "0（被破坏了）";

    $("fx-break-cont").classList.toggle("active", mode === "jump");
    $("fx-break-closed").classList.toggle("active", mode === "open");
    document.querySelectorAll("[data-fx-curve]").forEach((b) => {
      const on = mode === "normal" && b.getAttribute("data-fx-curve") === curveKind;
      b.classList.toggle("primary", on);
    });

    clear(svg);
    arrowDefs(svg);
    simpleAxes(svg, m, W, H, sc, [0, 0.2, 0.4, 0.6, 0.8, 1], [0, 0.2, 0.4, 0.6, 0.8, 1], "x（当前概率选择）", "f(x)（最优反应）");
    el("line", { x1: sc.X(0), y1: sc.Y(0), x2: sc.X(1), y2: sc.Y(1), stroke: "#64748b", "stroke-width": 2.2, "stroke-dasharray": "6 5" }, svg);
    el("text", { x: sc.X(0.72), y: sc.Y(0.76) - 6, "font-size": 11.5, fill: "#475569", "font-weight": 600 }, svg, "y = x（45° 线）");

    if (mode === "jump") {
      el("line", { x1: sc.X(0), y1: sc.Y(0.85), x2: sc.X(0.4), y2: sc.Y(0.85), stroke: "#0b64c8", "stroke-width": 3.5 }, svg);
      el("line", { x1: sc.X(0.4), y1: sc.Y(0.1), x2: sc.X(1), y2: sc.Y(0.1), stroke: "#0b64c8", "stroke-width": 3.5 }, svg);
      el("circle", { cx: sc.X(0.4), cy: sc.Y(0.85), r: 6, fill: "#fff", stroke: "#0b64c8", "stroke-width": 2.5 }, svg);
      el("circle", { cx: sc.X(0.4), cy: sc.Y(0.1), r: 5.5, fill: "#0b64c8" }, svg);
      el("line", { x1: sc.X(0.4), y1: sc.Y(0.85), x2: sc.X(0.4), y2: sc.Y(0.1), stroke: "#c81e1e", "stroke-dasharray": "3 3", "stroke-width": 1.8 }, svg);
      el("text", { x: sc.X(0.4) + 10, y: sc.Y(0.48), "font-size": 12, fill: "#c81e1e", "font-weight": 700 }, svg, "x=0.4 处从 0.85 直跳到 0.1");
      el("text", { x: sc.X(0.02), y: sc.Y(0.85) - 10, "font-size": 11.5, fill: "#0b64c8", "font-weight": 600 }, svg, "第一段在 45° 线上方");
      el("text", { x: sc.X(0.62), y: sc.Y(0.1) + 20, "font-size": 11.5, fill: "#0b64c8", "font-weight": 600 }, svg, "第二段在 45° 线下方");
    } else {
      let d = "";
      for (let i = 0; i <= 300; i++) {
        const xx = (i / 300) * 0.999;
        d += (d ? " L" : "M") + fmt(sc.X(xx), 1) + " " + fmt(sc.Y(f(xx)), 1);
      }
      el("path", { d, fill: "none", stroke: "#0b64c8", "stroke-width": 3.4 }, svg);
      if (mode === "open") {
        el("line", { x1: sc.X(1), y1: m.t, x2: sc.X(1), y2: m.t + sc.ph, stroke: "#c81e1e", "stroke-width": 2, "stroke-dasharray": "4 4" }, svg);
        el("circle", { cx: sc.X(1), cy: sc.Y(1), r: 8, fill: "#fff", stroke: "#c81e1e", "stroke-width": 2.5 }, svg);
        el("text", { x: sc.X(1) - 14, y: sc.Y(1) + 26, "text-anchor": "end", "font-size": 11.5, fill: "#c81e1e", "font-weight": 700 }, svg, "唯一交点 x=1 不在 [0,1) 里！");
      }
      fps.forEach((r) => {
        el("circle", { cx: sc.X(r), cy: sc.Y(r), r: 7, fill: "#1a7f37", stroke: "#fff", "stroke-width": 2.2 }, svg);
        el("text", { x: Math.min(sc.X(r) + 9, W - 110), y: Math.max(sc.Y(r) - 10, 20), "font-size": 12, fill: "#1a7f37", "font-weight": 700 }, svg, `不动点 x≈${fmt(r, 3)}`);
      });
    }

    // 蛛网迭代轨迹（在画箭头前先画紫线，让箭头突出）
    if (iterVals.length > 1) {
      const verts = [[iterVals[0], iterVals[0]]];
      for (let i = 1; i < iterVals.length; i++) {
        verts.push([iterVals[i - 1], iterVals[i]]);
        verts.push([iterVals[i], iterVals[i]]);
      }
      el("polyline", { points: verts.map(([vx, vy]) => fmt(sc.X(vx), 1) + "," + fmt(sc.Y(vy), 1)).join(" "), fill: "none", stroke: "#7c3aed", "stroke-width": 1.6, opacity: 0.85 }, svg);
      for (let i = 0; i < iterVals.length; i++) {
        el("circle", { cx: sc.X(iterVals[i]), cy: sc.Y(iterVals[i]), r: 3, fill: "#7c3aed" }, svg);
      }
    }

    el("circle", { cx: sc.X(x), cy: sc.Y(x), r: 5.5, fill: "#64748b" }, svg);
    const colArrow = diff >= 0 ? "#1a7f37" : "#c81e1e";
    el("line", { x1: sc.X(x), y1: sc.Y(x), x2: sc.X(x), y2: sc.Y(fx), stroke: colArrow, "stroke-width": 2.2, "marker-end": diff >= 0 ? "url(#mG)" : "url(#mR)" }, svg);
    el("circle", { cx: sc.X(x), cy: sc.Y(fx), r: 5.5, fill: colArrow, stroke: "#fff", "stroke-width": 1.5 }, svg);

    const box = $("fx-verdict");
    const extraIter = iterVals.length > 1 ? ` 当前蛛网迭代值已到 <b>x = ${fmt(iterVals[iterVals.length - 1], 4)}</b>（共迭代 ${iterVals.length - 1} 次）。` : "";
    if (mode === "jump") {
      box.className = "verdict bad";
      box.innerHTML = `<b>「连续性」被破坏：交点消失了！</b>左边一截（f(x)=0.85）虽然在 45° 线上方，右边一截（f(x)=0.1）也在下方，但中间在 x=0.4 处<b>直接跳过去</b>了，两条线段都不碰 45° 线——不动点个数为 <b>0</b>！${extraIter}<br>你再点「自动迭代」试试：x 会在 <b>0.85 ↔ 0.1</b> 之间永远来回蹦，停不下来。`;
    } else if (mode === "open") {
      box.className = "verdict bad";
      box.innerHTML = `<b>「封闭有界」被破坏：交点被挤到了边界之外！</b>函数 f(x) = 0.5x + 0.5 非常连续光滑，唯一不动点是解方程 x = 0.5x + 0.5 得 <b>x = 1</b>。但我们把选择空间设成 <b>[0, 1)（含 0、不含 1）</b>——曲线和 45° 线只在这个空心红圈处相交，而红圈不属于空间！${extraIter}<br>点「自动迭代」看：x 会单调逼近 1（越来越接近，但永远小于 1），<b>在空间里永远走不到不动点</b>。`;
    } else if (Math.abs(diff) < 0.002) {
      box.className = "verdict good";
      box.innerHTML = `<b>你正站在不动点上！</b>x = ${fmt(x, 3)}，f(x) = ${fmt(fx, 3)} ≈ x。意思是「最优反应的结果恰好等于原来的选择」——没人想改，这就是均衡。`;
    } else {
      box.className = "verdict";
      box.innerHTML = diff > 0
        ? `<b>f(x) &gt; x（曲线在 45° 线上方）：</b>最优反应 ${fmt(fx, 3)} 比你当前的 ${fmt(x, 3)} 高，竖直箭头往上指——「有动力把选择往上推」。${extraIter}`
        : `<b>f(x) &lt; x（曲线在 45° 线下方）：</b>最优反应 ${fmt(fx, 3)} 比你当前的 ${fmt(x, 3)} 低，竖直箭头往下指——「有动力把选择往下压」。${extraIter}`;
    }
  }

  xs.addEventListener("input", () => { stopTimer(); iterVals = []; iterVals.push(+xs.value); update(); });
  document.querySelectorAll("[data-fx-curve]").forEach((b) => b.addEventListener("click", () => {
    stopTimer(); mode = "normal"; curveKind = b.getAttribute("data-fx-curve"); iterVals = []; update();
  }));
  $("fx-break-cont").addEventListener("click", () => { stopTimer(); mode = "jump"; iterVals = [+xs.value]; update(); });
  $("fx-break-closed").addEventListener("click", () => { stopTimer(); mode = "open"; iterVals = [+xs.value]; update(); });
  $("fx-restore").addEventListener("click", () => { stopTimer(); mode = "normal"; iterVals = []; update(); });

  function cobStep() {
    const last = iterVals.length ? iterVals[iterVals.length - 1] : +xs.value;
    const next = f(last);
    iterVals.push(next);
    xs.value = Math.min(1, Math.max(0, next));
    return Math.abs(next - last);
  }
  $("fx-cob-step").addEventListener("click", () => { stopTimer(); cobStep(); update(); });
  $("fx-cob-clear").addEventListener("click", () => { stopTimer(); iterVals = []; update(); });
  $("fx-cob-auto").addEventListener("click", () => {
    if (timer) { stopTimer(); return; }
    if (!iterVals.length) iterVals = [+xs.value];
    $("fx-cob-auto").textContent = "暂停迭代";
    timer = setInterval(() => {
      const moved = cobStep();
      update();
      if ((moved < 1e-5 && mode === "normal") || iterVals.length >= 40) stopTimer();
    }, 260);
  });

  window.__setFxMode = (m2) => {
    stopTimer(); iterVals = [];
    if (m2 === "cont") mode = "jump";
    else if (m2 === "open") mode = "open";
    else mode = "normal";
    update();
  };
  update();
}

/* 交互 5：凸性实验 */
function initConvex() {
  const ts = $("cv-t"), svg = $("cv-svg");
  let mode = "conv", timer = null;
  function update() {
    const t = +ts.value, a = 0.15, b = 0.85, x = (1 - t) * a + t * b;
    $("cv-t-v").textContent = fmt(t, 2);
    clear(svg);
    const left = 48, right = 492, X = (v) => left + v * (right - left), yLine = 98;
    el("line", { x1: X(0) - 10, y1: yLine, x2: X(1) + 10, y2: yLine, stroke: "#e2e8f0", "stroke-width": 2 }, svg);
    if (mode === "conv") {
      el("line", { x1: X(0), y1: yLine, x2: X(1), y2: yLine, stroke: "#0b64c8", "stroke-width": 10, "stroke-linecap": "round" }, svg);
    } else {
      el("line", { x1: X(0), y1: yLine, x2: X(0.3), y2: yLine, stroke: "#0b64c8", "stroke-width": 10, "stroke-linecap": "round" }, svg);
      el("line", { x1: X(0.7), y1: yLine, x2: X(1), y2: yLine, stroke: "#0b64c8", "stroke-width": 10, "stroke-linecap": "round" }, svg);
      el("rect", { x: X(0.3), y: yLine - 6, width: X(0.7) - X(0.3), height: 12, fill: "#fee2e2" }, svg);
      el("text", { x: X(0.5), y: yLine + 32, "text-anchor": "middle", "font-size": 12, fill: "#c81e1e", "font-weight": 700 }, svg, "空隙（不属于选择空间）");
      el("line", { x1: X(0.3), y1: yLine - 16, x2: X(0.3), y2: yLine + 12, stroke: "#c81e1e", "stroke-width": 1.5 }, svg);
      el("line", { x1: X(0.7), y1: yLine - 16, x2: X(0.7), y2: yLine + 12, stroke: "#c81e1e", "stroke-width": 1.5 }, svg);
      el("text", { x: X(0.3), y: yLine - 22, "text-anchor": "middle", "font-size": 11, fill: "#64748b" }, svg, "0.3");
      el("text", { x: X(0.7), y: yLine - 22, "text-anchor": "middle", "font-size": 11, fill: "#64748b" }, svg, "0.7");
    }
    [[0, "0"], [1, "1"]].forEach(([v, s]) => el("text", { x: X(v), y: yLine + 32, "text-anchor": "middle", "font-size": 12, fill: "#475569" }, svg, s));
    el("text", { x: left + (right - left) / 2, y: 20, "text-anchor": "middle", "font-size": 12, fill: "#475569" }, svg, mode === "conv" ? "蓝色区间 = 所有合法选择（[0, 1]）" : "两段蓝色 = 所有合法选择；中间红色 = 不许选的空隙");

    // 端点 a、b
    el("circle", { cx: X(a), cy: yLine, r: 6.5, fill: "#1a7f37", stroke: "#fff", "stroke-width": 2 }, svg);
    el("text", { x: X(a) - 18, y: yLine + 22, "font-size": 11.5, fill: "#1a7f37", "font-weight": 700 }, svg, "a=0.15");
    el("circle", { cx: X(b), cy: yLine, r: 6.5, fill: "#c2521c", stroke: "#fff", "stroke-width": 2 }, svg);
    el("text", { x: X(b) - 18, y: yLine + 22, "font-size": 11.5, fill: "#c2521c", "font-weight": 700 }, svg, "b=0.85");

    const inSet = mode === "conv" || x <= 0.3 + 1e-9 || x >= 0.7 - 1e-9;
    el("line", { x1: X(a), y1: yLine, x2: X(x), y2: yLine, stroke: inSet ? "#7c3aed" : "#ef4444", "stroke-width": 4, opacity: 0.35 }, svg);
    el("circle", { cx: X(x), cy: yLine - 30, r: 8, fill: inSet ? "#7c3aed" : "#dc2626", stroke: "#fff", "stroke-width": 2.2 }, svg);
    el("line", { x1: X(x), y1: yLine - 22, x2: X(x), y2: yLine - 7, stroke: inSet ? "#7c3aed" : "#dc2626", "stroke-width": 2 }, svg);
    el("text", { x: X(x), y: yLine - 44, "text-anchor": "middle", "font-size": 12.5, fill: inSet ? "#6d28d9" : "#c81e1e", "font-weight": 700 }, svg, `混合点 x = ${fmt(x, 3)}`);

    const box = $("cv-verdict");
    if (!inSet) {
      box.className = "verdict bad";
      box.innerHTML = `<b>混合后掉出空间了（不凸）！</b>a = 0.15 和 b = 0.85 本身都是合法选择，但按 t = ${fmt(t, 2)} 混合出的概率 <b>x = ${fmt(x, 3)}</b> 落在 (0.3, 0.7) 的空隙里——不被允许！所以「概率空间必须凸」就是在排除这种中间断开的集合。（事实上 t 在约 0.21 到 0.79 之间都会掉进空隙。）`;
    } else {
      box.className = "verdict good";
      box.innerHTML = mode === "conv"
        ? `<b>凸空间的好处：随便怎么混合都跑不出去。</b>x = (1−t)×0.15 + t×0.85 = <b>${fmt(x, 3)}</b>，无论 t 在 0~1 里怎么取，x 永远在蓝色区间内。纳什证明正是靠「概率混合后概率依然合法」保证最优反应映射始终留在空间内。`
        : `<b>这一次碰巧没掉进空隙</b>（x = ${fmt(x, 3)} 还在蓝色端里），但只要把 t 往 0.5 中间挪（或点「等权混合」），混合点就会立刻掉进中间红色空隙——这就是「不凸」。`;
    }
  }
  ts.addEventListener("input", () => { if (timer) { clearInterval(timer); timer = null; } update(); });
  document.querySelectorAll("[data-cv-mode]").forEach((b) => b.addEventListener("click", () => {
    mode = b.getAttribute("data-cv-mode");
    document.querySelectorAll("[data-cv-mode]").forEach((x) => x.classList.toggle("primary", x === b));
    update();
  }));
  document.querySelectorAll("[data-cv-t]").forEach((b) => b.addEventListener("click", () => { ts.value = b.getAttribute("data-cv-t"); update(); }));
  $("cv-play").addEventListener("click", () => {
    if (timer) { clearInterval(timer); timer = null; return; }
    ts.value = 0; update();
    timer = setInterval(() => {
      ts.value = +ts.value + 0.02; update();
      if (+ts.value >= 0.99) { clearInterval(timer); timer = null; }
    }, 60);
  });
  document.querySelectorAll(".jump-fx").forEach((a) => a.addEventListener("click", (e) => {
    e.preventDefault();
    window.__setFxMode(a.getAttribute("data-fx-jump"));
    document.getElementById("w-fixed").scrollIntoView({ behavior: "smooth", block: "start" });
  }));
  update();
}

/* 交互 6：竞价永动机 */
function initAuction() {
  const epsList = [0.001, 0.01, 0.1], labels = ["0.001 元", "0.01 元", "0.1 元"];
  const svg = $("au-svg");
  let x = 50, count = 0, leader = "甲", timer = null;
  function eps() { return epsList[+$("au-eps").value]; }

  function draw() {
    const W = 500, H = 360, m = { l: 54, r: 26, t: 28, b: 50 };
    const sc = mkScale(m, W, H, 0, 1.15, 0, 1.15);
    clear(svg);
    arrowDefs(svg);
    simpleAxes(svg, m, W, H, sc, [0, 0.5, 1], [0, 0.5, 1], "当前出价水平 x（示意）", "对方最优反应 f(x)");
    el("line", { x1: sc.X(0), y1: sc.Y(0), x2: sc.X(1.12), y2: sc.Y(1.12), stroke: "#64748b", "stroke-width": 2, "stroke-dasharray": "6 5" }, svg);
    el("text", { x: sc.X(0.78), y: sc.Y(0.78) - 8, "font-size": 11.5, fill: "#475569", "font-weight": 600 }, svg, "y = x（不动了）");
    el("line", { x1: sc.X(0), y1: sc.Y(0.13), x2: sc.X(1.0), y2: sc.Y(1.13), stroke: "#0b64c8", "stroke-width": 3 }, svg);
    el("text", { x: sc.X(0.32), y: sc.Y(0.7), "font-size": 12, fill: "#0b64c8", "font-weight": 700 }, svg, "f(x) = x + ε（平行，永不相交）");
    // 平行间距标注
    const bx = 0.28;
    el("line", { x1: sc.X(bx), y1: sc.Y(bx), x2: sc.X(bx), y2: sc.Y(bx + 0.13), stroke: "#c81e1e", "stroke-width": 1.8, "marker-end": "url(#mR)" }, svg);
    const prog = 0.15 + (1 - Math.exp(-(x - 50) / 18)) * 0.8;
    el("circle", { cx: sc.X(prog), cy: sc.Y(prog + 0.13), r: 7, fill: "#dc2626", stroke: "#fff", "stroke-width": 2 }, svg);
  }

  function update() {
    const e = eps();
    $("au-eps-v").textContent = labels[+$("au-eps").value];
    $("au-x").textContent = fmt(x, 3) + " 元";
    $("au-lead").textContent = `${leader} / ${count} 次`;
    $("au-verdict").innerHTML = `已经加价 <b>${count} 次</b>，当前报价 <b>${fmt(x, 3)} 元</b>，暂时领先的是 <b>${leader}</b>。可下一轮对方只要再出 <b>${fmt(x + e, 3)} 元</b> 就能反超——只要出价没有上限（不封闭、可无限加），这个「反超」就永远能继续下去，<b>不存在谁都改不了的报价</b>。`;
    draw();
  }
  function bid(who) { x = Number((x + eps()).toFixed(6)); leader = who; count++; update(); }
  function stopAuto() { if (timer) { clearInterval(timer); timer = null; $("au-auto").textContent = "自动加价 15 次"; } }
  $("au-turn-b").addEventListener("click", () => { stopAuto(); bid("对方"); });
  $("au-turn-a").addEventListener("click", () => { stopAuto(); bid("我"); });
  $("au-reset").addEventListener("click", () => { stopAuto(); x = 50; count = 0; leader = "甲"; update(); });
  $("au-eps").addEventListener("input", update);
  $("au-auto").addEventListener("click", () => {
    if (timer) { stopAuto(); return; }
    $("au-auto").textContent = "停止自动加价";
    let n = 0;
    timer = setInterval(() => {
      bid(n % 2 === 0 ? "对方" : "我");
      n++;
      if (n >= 15) stopAuto();
    }, 220);
  });
  update();
}

/* 交互 7：一图三态 */
function initThreeCases() {
  const svg = $("tc-svg");
  const W = 520, H = 470, m = { l: 54, r: 28, t: 26, b: 52 };
  const sc = mkScale(m, W, H, 0, 1, 0, 1);
  let cur = 0;

  function poly(arr, col, dash) {
    el("polyline", { points: arr.map(([x, y]) => fmt(sc.X(x), 1) + "," + fmt(sc.Y(y), 1)).join(" "), fill: "none", stroke: col, "stroke-width": 4, "stroke-linejoin": "round", "stroke-dasharray": dash || "none" }, svg);
  }

  function render() {
    clear(svg);
    simpleAxes(svg, m, W, H, sc, [0, 0.2, 0.4, 0.6, 0.8, 1], [0, 0.2, 0.4, 0.6, 0.8, 1], "p = 玩家 1 的概率", "q = 玩家 2 的概率");
    const dot = (x, y, label, dy) => {
      el("circle", { cx: sc.X(x), cy: sc.Y(y), r: 7.5, fill: "#1a7f37", stroke: "#fff", "stroke-width": 2.4 }, svg);
      el("text", { x: sc.X(x) + 10, y: sc.Y(y) + (dy || 0), "font-size": 12, fill: "#1a7f37", "font-weight": 700 }, svg, label);
    };

    if (cur === 0) {
      poly([[0, 0], [0, 0.5], [1, 0.5], [1, 1]], "#0b64c8");
      poly([[0, 1], [0.5, 1], [0.5, 0], [1, 0]], "#c2521c");
      dot(0.5, 0.5, "唯一交点 (0.5, 0.5)", 22);
      $("tc-caption").textContent = "猜硬币：蓝阶梯与橙阶梯只在中心相交一次。";
      $("tc-side").innerHTML = `<div class="quiz-card"><b>纯战略交点：0 个</b><br><b>混合交点：1 个</b> —— (p*, q*) = (0.5, 0.5)<br><span style="font-size:13px;color:#475569">对应均衡：双方各以一半概率猜左。</span></div>`;
      $("tc-verdict").className = "verdict good";
      $("tc-verdict").innerHTML = `<b>唯一均衡情形。</b>交点存在且只有一个——定理保证它存在，但「只存在几个」定理不管。`;
    } else if (cur === 1) {
      // 两条精确穿过 (1/3, 1/3) 的示意反应曲线（表示三维概率单纯形投影）
      const cx = 1 / 3, cy = 1 / 3;
      el("line", { x1: sc.X(cx - 0.25), y1: sc.Y(cy - 0.25 * 0.6), x2: sc.X(cx + 0.3), y2: sc.Y(cy + 0.3 * 0.6), stroke: "#0b64c8", "stroke-width": 3.5 }, svg);
      el("line", { x1: sc.X(cx - 0.25), y1: sc.Y(cy + 0.25 * 0.8), x2: sc.X(cx + 0.3), y2: sc.Y(cy - 0.3 * 0.8), stroke: "#c2521c", "stroke-width": 3.5 }, svg);
      el("text", { x: sc.X(0.06), y: sc.Y(0.93), "font-size": 12, fill: "#334155", "font-weight": 600 }, svg, "蓝/橙 = 两方最优反应（投影示意）");
      dot(1 / 3, 1 / 3, "混合均衡投影（示意）", -14);
      $("tc-caption").textContent = "石头剪刀布严格说要三维概率单纯形；上图画的是对称混合点 (1/3, 1/3) 的二维位置示意。";
      $("tc-side").innerHTML = `
        <p style="font-weight:700;margin:0 0 6px">石头剪刀布收益矩阵（甲左数 / 乙右数）</p>
        <table style="font-size:13.5px"><thead><tr><th>甲＼乙</th><th>石头</th><th>剪刀</th><th>布</th></tr></thead>
        <tbody><tr><th>石头</th><td>0 / 0</td><td class="pv1">+1 / −1</td><td>−1 / +1</td></tr>
        <tr><th>剪刀</th><td>−1 / +1</td><td>0 / 0</td><td>+1 / −1</td></tr>
        <tr><th>布</th><td>+1 / −1</td><td>−1 / +1</td><td>0 / 0</td></tr></tbody></table>
        <p class="w-explain">9 个纯战略格每一格输的那一方都能改成赢（或打平后还想赢）→ <b>纯战略均衡 0 个</b>。但只要双方都以 <b>1/3, 1/3, 1/3</b> 随机出，对方出任何一招的期望收益都是 0。</p>`;
      $("tc-verdict").className = "verdict good";
      $("tc-verdict").innerHTML = `<b>纯战略无交点，但混合照样有交点！</b>把纯战略放宽成概率分布后，「各 1/3 随机」就是稳定点——这正是「任何有限博弈必有混合均衡」的威力。`;
    } else {
      poly([[0, 0], [0, 0.4], [1, 0.4], [1, 1]], "#0b64c8");
      poly([[0, 0], [0.4, 0], [0.4, 1], [1, 1]], "#c2521c");
      dot(0, 0, "纯战略 (0,0)", 24);
      dot(0.4, 0.4, "混合 (0.4, 0.4)", -12);
      dot(1, 1, "纯战略 (1,1)", 22);
      $("tc-caption").textContent = "协调博弈：蓝线是我的最优反应，橙线是对方的最优反应——交点一共有 3 个（两个在角上、一个在中间）。";
      $("tc-side").innerHTML = `
        <p style="font-weight:700;margin:0 0 6px">本图对应的协调博弈（选「左」/ 选「右」）</p>
        <table class="payoff-static" style="margin:6px 0;font-size:14px"><thead><tr><th class="mx-corner">甲＼乙</th><th>乙左</th><th>乙右</th></tr></thead>
        <tbody><tr><th>甲左</th><td><span class="pv1">3</span> / <span class="pv2">3</span></td><td>0 / 0</td></tr>
        <tr><th>甲右</th><td>0 / 0</td><td><span class="pv1">2</span> / <span class="pv2">2</span></td></tr></tbody></table>
        <p class="w-explain" style="font-size:13px">无差异条件：3q = 2(1−q) → <b>q* = 0.4</b>（同理 p* = 0.4）。</p>`;
      $("tc-verdict").className = "verdict good";
      $("tc-verdict").innerHTML = `<b>3 个纳什均衡：2 个纯战略 + 1 个混合。</b><br>① (0, 0)：都选右（各得 2），纯均衡 ✓<br>② (1, 1)：都选左（各得 3），纯均衡 ✓<br>③ (0.4, 0.4)：各以 0.4 概率选左，混合均衡 ✓（对方选左选右期望都是 2×0.6 = 1.2，无差异）<br>这也解释了为什么有的博弈会有多个均衡，甚至第 2 课题 B 有两个纯战略均衡。`;
    }
  }
  document.querySelectorAll("[data-tc-case]").forEach((b) => b.addEventListener("click", () => {
    cur = Number(b.getAttribute("data-tc-case"));
    document.querySelectorAll("[data-tc-case]").forEach((x) => x.classList.toggle("primary", x === b));
    render();
  }));
  render();
}
