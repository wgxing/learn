/* ===== 第 1 课专属交互 ===== */
function signed(x) { return String(x).replace("-", "−"); }

/* 交互 1：博弈 vs 单人决策 */
function initGameQuiz() {
  const items = [
    { q: "中午一个人决定吃米饭还是面条", isGame: false, why: "结果只取决于你自己的口味和选择，没有第二个人的决策影响它——这是单人决策问题。" },
    { q: "和朋友石头剪刀布，同时出手势", isGame: true, why: "赢还是输，既看你出什么，也看对方出什么，必须考虑对方会怎么出——典型博弈。" },
    { q: "街口两家奶茶店各自决定明天打不打折", isGame: true, why: "你家打不打折的顾客数，取决于对方打不打折。你的结果受对方选择影响——典型定价博弈。" },
    { q: "纯靠摇骰子比大小，双方都只能接受随机点数", isGame: false, why: "虽然有运气和不确定性，但双方没有任何「策略」可选，结果不由双方的选择互动决定——这不是策略博弈。" }
  ];
  let answered = [];
  function render() {
    let score = 0;
    items.forEach((it, i) => { if (answered[i] === it.isGame) score++; });
    $("gq-score").textContent = `已答对 ${score} / ${items.length}`;
    $("gq-list").innerHTML = items.map((it, i) => {
      const ans = answered[i];
      const state = ans === undefined ? "" : (ans === it.isGame ? "correct" : "wrong");
      const msg = ans === undefined
        ? ""
        : `<div class="verdict ${ans === it.isGame ? "good" : "bad"}" style="margin-top:8px;padding:8px 12px"><b>${ans === it.isGame ? "判断正确！" : "这里判断偏了。"}</b>${it.why}</div>`;
      return `<div style="border:1px solid var(--line);border-radius:10px;padding:11px 14px;margin:9px 0;background:#fff">
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px">
          <span style="font-weight:600;font-size:14.5px">${i + 1}. ${it.q}</span>
          <span class="btn-row" style="margin:0">
            <button class="opt-btn ${state && ans === true ? state : ""}" data-gq="${i},1" type="button">是博弈</button>
            <button class="opt-btn ${state && ans === false ? state : ""}" data-gq="${i},0" type="button">不是博弈</button>
          </span>
        </div>${msg}</div>`;
    }).join("");
    $("gq-list").querySelectorAll("[data-gq]").forEach((b) => b.addEventListener("click", () => {
      const [i, v] = b.getAttribute("data-gq").split(",").map(Number);
      answered[i] = v === 1;
      render();
    }));
  }
  $("gq-reset").addEventListener("click", () => { answered = []; render(); });
  render();
}

/* 交互 2：读矩阵训练 */
function initReadMx() {
  const V = [[[-1, -1], [-10, 0]], [[0, -10], [-5, -5]]];
  const rLab = ["甲：沉默", "甲：招供"], cLab = ["乙：沉默", "乙：招供"];
  const pool = [-10, -5, -1, 0];
  let mask = "all", target = null, score = 0, total = 0;

  function renderTable() {
    const boxCls = mask === "p1" ? "mx-dim" : mask === "p2" ? "mx-dim2" : "";
    let h = `<table class="mx-table ${boxCls}" style="width:100%"><thead><tr><th class="mx-corner">甲＼乙</th><th class="mx-ch">乙：沉默</th><th class="mx-ch">乙：招供</th></tr></thead><tbody>`;
    for (let r = 0; r < 2; r++) {
      h += `<tr><th class="mx-rh">${rLab[r]}</th>`;
      for (let c = 0; c < 2; c++) {
        const hl = target && target.r === r && target.c === c ? " mx-eq" : "";
        h += `<td class="mx-cell${hl}" style="${hl ? "border:3px dashed #0b64c8;" : ""}"><span class="pv1">${signed(V[r][c][0])}</span> / <span class="pv2">${signed(V[r][c][1])}</span></td>`;
      }
      h += "</tr>";
    }
    $("rm-table-box").innerHTML = h + "</tbody></table>";
  }

  function newQuestion(forceP) {
    target = { r: Math.floor(Math.random() * 2), c: Math.floor(Math.random() * 2), who: forceP !== undefined ? forceP : (Math.random() < 0.5 ? 0 : 1) };
    renderTable();
    renderQuiz(null);
  }

  function renderQuiz(picked) {
    if (!target) return;
    const vals = [V[target.r][target.c][0], V[target.r][target.c][1]];
    const ans = vals[target.who];
    const whoName = target.who === 0 ? "甲（行玩家，看左数）" : "乙（列玩家，看右数）";
    let fb = "";
    if (picked !== null) {
      const ok = picked === ans;
      fb = `<div class="verdict ${ok ? "good" : "bad"}" style="margin-top:10px;padding:9px 12px"><b>${ok ? "答对了！" : "再看一眼左右顺序。"}</b>这一格是「${rLab[target.r].slice(3)}，${cLab[target.c].slice(3)}」，写的是 <span class="pv1">${signed(vals[0])}</span> / <span class="pv2">${signed(vals[1])}</span>：左数 ${signed(vals[0])} 归甲，右数 ${signed(vals[1])} 归乙。问的是 ${target.who === 0 ? "甲" : "乙"}，所以答案是 <b>${signed(ans)}</b>。</div>`;
    }
    const opts = pool.map((v) => {
      let cls = "";
      if (picked !== null) { if (v === ans) cls = "correct"; else if (v === picked) cls = "wrong"; }
      return `<button class="opt-btn ${cls}" data-rm-opt="${v}" type="button" ${picked !== null ? "disabled" : ""}>${signed(v)}</button>`;
    }).join("");
    $("rm-quiz-box").innerHTML = `
      <div style="font-weight:700;font-size:15px;color:#0b4ea2">蓝框这一格里，${whoName}的收益是多少？</div>
      <div class="opt-grid">${opts}</div>
      <div style="font-size:12.5px;color:#64748b">读数累计：答对 ${score} / ${total}</div>
      ${fb}
      ${picked !== null ? '<div class="btn-row" style="margin-top:10px"><button class="btn primary" id="rm-next" type="button">再来一题 →</button></div>' : ""}`;
    $("rm-quiz-box").querySelectorAll("[data-rm-opt]").forEach((b) => b.addEventListener("click", () => {
      if (picked !== null) return;
      const v = Number(b.getAttribute("data-rm-opt"));
      total++;
      if (v === ans) score++;
      renderQuiz(v);
    }));
    const nb = $("rm-next");
    if (nb) nb.addEventListener("click", () => newQuestion());
  }

  document.querySelectorAll("[data-rm-view]").forEach((b) => b.addEventListener("click", () => {
    document.querySelectorAll("[data-rm-view]").forEach((x) => x.classList.remove("active"));
    b.classList.add("active");
    mask = b.getAttribute("data-rm-view");
    renderTable();
  }));
  $("rm-new-q").addEventListener("click", () => newQuestion());
  $("rm-ask-p1").addEventListener("click", () => newQuestion(0));
  $("rm-ask-p2").addEventListener("click", () => newQuestion(1));
  renderTable();
}

/* 交互 3：严格占优可编辑矩阵 + 柱状图 */
function initDominant() {
  const presets = {
    prison: { r: ["沉默", "招供"], c: ["沉默", "招供"], v: [[[-1, -1], [-10, 0]], [[0, -10], [-5, -5]]], name: "刑期取负（数字越大越好）" },
    ab: { r: ["合作", "背叛"], c: ["合作", "背叛"], v: [[[3, 3], [0, 5]], [[5, 0], [1, 1]]], name: "收益得分（数字越大越好）" },
    coord: { r: ["左", "右"], c: ["左", "右"], v: [[[3, 3], [0, 0]], [[0, 0], [2, 2]]], name: "协调博弈" },
    none: { r: ["冒险", "稳妥"], c: ["进取", "保守"], v: [[[8, 2], [2, 6]], [[4, 7], [6, 3]]], name: "混合例子" }
  };
  let cur = JSON.parse(JSON.stringify(presets.prison));
  let mask = "none", player = 0;

  function strictlyBeats(aVals, bVals) {
    const allBetter = aVals.every((v, i) => v > bVals[i]);
    return allBetter;
  }

  function analyze(p) {
    // p=0 比行，p=1 比列
    const valsA = [], valsB = [];
    if (p === 0) {
      for (let j = 0; j < 2; j++) { valsA.push(cur.v[0][j][0]); valsB.push(cur.v[1][j][0]); }
    } else {
      for (let i = 0; i < 2; i++) { valsA.push(cur.v[i][0][1]); valsB.push(cur.v[i][1][1]); }
    }
    const A = cur[p === 0 ? "r" : "c"][0], B = cur[p === 0 ? "r" : "c"][1];
    const oppName = (i) => cur[p === 0 ? "c" : "r"][i];
    const aBeatsB = strictlyBeats(valsA, valsB);
    const bBeatsA = strictlyBeats(valsB, valsA);
    return { valsA, valsB, A, B, aBeatsB, bBeatsA, oppName };
  }

  function renderMatrix() {
    let h = `<table class="mx-table" style="width:100%"><thead><tr><th class="mx-corner">甲＼乙</th><th class="mx-ch">乙：${cur.c[0]}</th><th class="mx-ch">乙：${cur.c[1]}</th></tr></thead><tbody>`;
    for (let i = 0; i < 2; i++) {
      h += `<tr><th class="mx-rh">甲：${cur.r[i]}</th>`;
      for (let j = 0; j < 2; j++) {
        const [v0, v1] = cur.v[i][j];
        h += `<td class="mx-cell"><input class="mx-num" type="number" data-dm-in="${i},${j},0" value="${v0}" aria-label="甲在${i}${j}的收益"> <span style="color:#94a3b8">/</span> <input class="mx-num" type="number" data-dm-in="${i},${j},1" value="${v1}" aria-label="乙在${i}${j}的收益"></td>`;
      }
      h += "</tr>";
    }
    const box = $("dm-matrix-box");
    box.innerHTML = h + "</tbody></table>";
    const tbl = box.querySelector("table");
    tbl.classList.remove("mx-dim", "mx-dim2");
    if (mask === "p1") tbl.classList.add("mx-dim");
    if (mask === "p2") tbl.classList.add("mx-dim2");
    box.querySelectorAll("[data-dm-in]").forEach((inp) => inp.addEventListener("input", () => {
      const [i, j, p] = inp.getAttribute("data-dm-in").split(",").map(Number);
      const val = parseFloat(inp.value);
      if (isFinite(val)) { cur.v[i][j][p] = val; updateAnalysis(); }
    }));
  }

  function updateAnalysis() {
    const info = analyze(player);
    const pname = player === 0 ? "甲" : "乙";
    const rows = [];
    for (let j = 0; j < 2; j++) {
      const va = info.valsA[j], vb = info.valsB[j];
      const diff = va - vb;
      rows.push({
        label: `${info.oppName(j)}时：${info.A} 得 ${signed(va)} vs ${info.B} 得 ${signed(vb)}`,
        cls: va > vb ? "ok" : va < vb ? "no" : "",
        note: diff > 0 ? `✓ ${info.A} 更好` : diff < 0 ? `✗ 这一格反而是「${info.B}」更好` : `✗ 两格相等（不是严格更好）`
      });
    }
    $("dm-cmp").innerHTML = rows.map((r) => `<li class="${r.cls}">${r.label} → <b>${r.note}</b></li>`).join("");

    const domTxt = info.aBeatsB
      ? `<b>「${info.A}」是 ${pname}的严格占优战略！</b>不管对方选哪个，${info.A} 的收益都比另一个高。理性玩家必选它。`
      : info.bBeatsA
      ? `<b>「${info.B}」是 ${pname}的严格占优战略！</b>不管对方选哪个，${info.B} 的收益都比「${info.A}」高。`
      : `<b>${pname}没有严格占优战略。</b>「${info.A}」在某些对方选择下更好，但换到另一列/行就输给「${info.B}」——选哪个得看对方怎么做。`;
    $("dm-ana").innerHTML = `<div style="font-weight:700;color:#0b4ea2;margin-bottom:4px">${pname}的占优判定</div><div style="font-size:14px;line-height:1.65">${domTxt}</div>`;
    $("dm-chart-title").textContent = `柱状图：${pname}选「${info.A}」vs 选「${info.B}」在不同对方选择下的收益`;

    // 画柱状图
    const svg = $("dm-svg"), W = 520, H = 270;
    clear(svg);
    const allV = [...info.valsA, ...info.valsB, 0];
    let minV = Math.min(...allV) - 2, maxV = Math.max(...allV) + 2;
    if (maxV - minV < 4) { maxV += 2; minV -= 2; }
    const m = { l: 46, r: 20, t: 24, b: 48 };
    const Y = (v) => m.t + (maxV - v) / (maxV - minV) * (H - m.t - m.b);
    const bw = 58;
    // 水平网格线
    const step = (maxV - minV) > 24 ? 5 : (maxV - minV) > 10 ? 2 : 1;
    for (let t = Math.ceil(minV); t <= maxV; t += step) {
      el("line", { x1: m.l, y1: Y(t), x2: W - m.r, y2: Y(t), stroke: t === 0 ? "#64748b" : "#eef2f7", "stroke-width": t === 0 ? 1.6 : 1 }, svg);
      el("text", { x: m.l - 7, y: Y(t) + 4, "text-anchor": "end", "font-size": 11, fill: "#64748b" }, svg, signed(t));
    }
    const centers = [155, 365];
    for (let j = 0; j < 2; j++) {
      const cx = centers[j];
      [[info.valsA[j], cx - bw - 4, "#0b64c8", info.A], [info.valsB[j], cx + 4, "#94a3b8", info.B]].forEach(([v, x, col]) => {
        const y0 = Y(Math.max(0, v)), h = Math.max(1.5, Math.abs(Y(v) - Y(0)));
        el("rect", { x, y: y0, width: bw, height: h, fill: col, rx: 5, opacity: 0.92 }, svg);
        el("text", { x: x + bw / 2, y: v >= 0 ? y0 - 7 : y0 + h + 15, "text-anchor": "middle", "font-size": 12.5, "font-weight": 700, fill: col }, svg, signed(v));
      });
      el("text", { x: cx, y: H - 22, "text-anchor": "middle", "font-size": 13, "font-weight": 600, fill: "#334155" }, svg, `当${player === 0 ? "乙" : "甲"}选「${info.oppName(j)}」`);
    }
    // 图例
    el("rect", { x: m.l + 4, y: 4, width: 12, height: 12, fill: "#0b64c8", rx: 2 }, svg);
    el("text", { x: m.l + 21, y: 14, "font-size": 12, fill: "#334155" }, svg, `${pname}选「${info.A}」`);
    el("rect", { x: m.l + 140, y: 4, width: 12, height: 12, fill: "#94a3b8", rx: 2 }, svg);
    el("text", { x: m.l + 157, y: 14, "font-size": 12, fill: "#334155" }, svg, `${pname}选「${info.B}」`);
  }

  function loadPreset(key) {
    cur = JSON.parse(JSON.stringify(presets[key]));
    document.querySelectorAll("[data-dm-preset]").forEach((b) => b.classList.toggle("primary", b.getAttribute("data-dm-preset") === key));
    renderMatrix();
    updateAnalysis();
  }

  document.querySelectorAll("[data-dm-preset]").forEach((b) => b.addEventListener("click", () => loadPreset(b.getAttribute("data-dm-preset"))));
  document.querySelectorAll("[data-dm-mask]").forEach((b) => b.addEventListener("click", () => {
    document.querySelectorAll("[data-dm-mask]").forEach((x) => x.classList.remove("active"));
    b.classList.add("active");
    mask = b.getAttribute("data-dm-mask");
    renderMatrix();
  }));
  document.querySelectorAll("[data-dm-player]").forEach((b) => b.addEventListener("click", () => {
    document.querySelectorAll("[data-dm-player]").forEach((x) => x.classList.remove("active"));
    b.classList.add("active");
    player = Number(b.getAttribute("data-dm-player"));
    updateAnalysis();
  }));
  window.__openDmPreset = (k) => { loadPreset(k); document.getElementById("w-dominant").scrollIntoView({ behavior: "smooth", block: "start" }); };

  renderMatrix();
  updateAnalysis();
}

/* 交互 4：重复剔除实验室 */
function initElimLab() {
  const presets = {
    demo: {
      r: ["U", "M", "D"], c: ["L", "C", "R"],
      v: [[[4, 3], [5, 1], [6, 2]], [[2, 1], [8, 4], [3, 6]], [[3, 0], [9, 6], [2, 8]]]
    },
    hwb: {
      r: ["T", "M", "B"], c: ["L", "C", "R"],
      v: [[[2, 0], [1, 1], [4, 2]], [[3, 4], [1, 2], [2, 3]], [[1, 3], [0, 2], [3, 0]]]
    }
  };
  let key = "demo", R = [], C = [], V = [];
  let aliveR = [], aliveC = [], hist = [], undoStack = [];
  let cmp = null;       // {p, a, b}
  let pendingDel = null; // {kind:'row'|'col', idx, by}
  let autoTimer = null;
  let flashCell = null; // {kind, idx, until}

  function beatVals(p, i, j) {
    // 在玩家 p 视角下，某战略位置处的收益
    return V[i][j][p];
  }
  // 判断 A 是否严格优于 B（p 视角，A/B 为行号或列号）
  function dominates(p, A, B, oppList) {
    if (p === 0) return oppList.every((j) => V[A][j][0] > V[B][j][0]);
    return oppList.every((i) => V[i][A][1] > V[i][B][1]);
  }

  // 找到玩家 p 的 strategy x 是否被其他剩余纯战略严格劣化
  function isDominated(p, x) {
    if (p === 0) {
      if (aliveR.length <= 1) return null;
      const others = aliveR.filter((r) => r !== x);
      const doms = others.filter((o) => dominates(0, o, x, aliveC));
      return doms.length ? { by: doms[0], doms } : null;
    } else {
      if (aliveC.length <= 1) return null;
      const others = aliveC.filter((c) => c !== x);
      const doms = others.filter((o) => dominates(1, o, x, aliveR));
      return doms.length ? { by: doms[0], doms } : null;
    }
  }

  function labelOf(kind, idx) {
    return kind === "row" ? R[idx] : C[idx];
  }
  function playerLabel(p) { return p === 0 ? "甲（行玩家）" : "乙（列玩家）"; }

  // 找「不能删 x」的最强反例：挑最能压住 x 的对手 b，以及 x 不输给 b 的一格
  function counterExample(kind, x) {
    const p = kind === "row" ? 0 : 1;
    const others = (p === 0 ? aliveR : aliveC).filter((i) => i !== x);
    let best = null;
    for (const b of others) {
      const fails = [];
      const opp = p === 0 ? aliveC : aliveR;
      for (const o of opp) {
        const vx = p === 0 ? V[x][o][0] : V[o][x][1];
        const vb = p === 0 ? V[b][o][0] : V[o][b][1];
        if (vx >= vb) fails.push({ o, vx, vb });
      }
      if (!fails.length) continue;
      if (!best || fails.length < best.fails.length) best = { b, fails };
    }
    if (!best) return null;
    best.fails.sort((u, v) => (v.vx - v.vb) - (u.vx - u.vb));
    const f = best.fails[0];
    const oppName = C[f.o] !== undefined && p === 0 ? C[f.o] : R[f.o];
    return { byLabel: labelOf(kind, best.b), oppName, vx: f.vx, vb: f.vb };
  }

  function findNextDeletable() {
    for (const r of aliveR) {
      const d = isDominated(0, r);
      if (d) return { kind: "row", idx: r, by: d.by };
    }
    for (const c of aliveC) {
      const d = isDominated(1, c);
      if (d) return { kind: "col", idx: c, by: d.by };
    }
    return null;
  }

  function pushUndo() {
    undoStack.push({ aliveR: [...aliveR], aliveC: [...aliveC], hist: JSON.parse(JSON.stringify(hist)) });
  }

  function renderTable() {
    const box = $("el-matrix-box");
    let h = `<table class="mx-table clickable-head" style="width:100%"><thead><tr><th class="mx-corner">甲＼乙</th>`;
    for (const c of aliveC) {
      const selCls = cmp && cmp.p === 1 ? (cmp.a === c ? " mx-sel-b" : cmp.b === c ? " mx-sel" : "") : "";
      h += `<th class="mx-ch${selCls}" data-el-head="col,${c}" title="点击尝试删除 ${C[c]} 列">${C[c]} 列<br><span style="font-weight:400;font-size:11px;color:#64748b">点我试删</span></th>`;
    }
    h += "</tr></thead><tbody>";
    for (const r of aliveR) {
      const selCls = cmp && cmp.p === 0 ? (cmp.a === r ? " mx-sel-b" : cmp.b === r ? " mx-sel" : "") : "";
      h += `<tr><th class="mx-rh${selCls}" data-el-head="row,${r}" title="点击尝试删除 ${R[r]} 行">${R[r]} 行<br><span style="font-weight:400;font-size:11px;color:#64748b">点我试删</span></th>`;
      for (const c of aliveC) {
        let cls = "mx-cell";
        if (cmp) {
          if (cmp.p === 0 && r === cmp.b) cls += " mx-compare";
          if (cmp.p === 0 && r === cmp.a) cls += " mx-win";
          if (cmp.p === 1 && c === cmp.b) cls += " mx-compare";
          if (cmp.p === 1 && c === cmp.a) cls += " mx-win";
        }
        if (flashCell && flashCell.kind === "row" && flashCell.idx === r) cls = "mx-cell mx-hit";
        if (flashCell && flashCell.kind === "col" && flashCell.idx === c) cls = "mx-cell mx-hit";
        h += `<td class="${cls}"><span class="pv1">${signed(V[r][c][0])}</span> / <span class="pv2">${signed(V[r][c][1])}</span></td>`;
      }
      h += "</tr>";
    }
    box.innerHTML = h + "</tbody></table>";
    box.querySelectorAll("[data-el-head]").forEach((th) => th.addEventListener("click", () => {
      const [kind, idx] = th.getAttribute("data-el-head").split(",");
      stopAuto();
      tryDelete(kind, Number(idx), true);
    }));

    $("el-nr").textContent = aliveR.length;
    $("el-nc").textContent = aliveC.length;
    $("el-ndel").textContent = hist.length;
    $("el-deleted-chips").innerHTML = hist.length
      ? hist.map((h, i) => `<span class="hist-chip">第${i + 1}删：${h.label}（劣于 ${h.byLabel}）</span>`).join("")
      : '<span style="font-size:12.5px;color:#94a3b8">还没有删掉任何战略</span>';

    // 填充下拉框
    const pa = $("el-player").value === "1" ? 1 : 0;
    const list = pa === 0 ? aliveR : aliveC;
    const names = pa === 0 ? R : C;
    const curA = Number($("el-a").value), curB = Number($("el-b").value);
    $("el-a").innerHTML = list.map((i) => `<option value="${i}">${names[i]}</option>`).join("");
    $("el-b").innerHTML = list.map((i) => `<option value="${i}">${names[i]}</option>`).join("");
    if (list.includes(curA)) $("el-a").value = curA; else if (list.length) $("el-a").value = list[0];
    if (list.includes(curB) && curB !== Number($("el-a").value)) $("el-b").value = curB;
    else if (list.length > 1) $("el-b").value = list.find((i) => i !== Number($("el-a").value));
  }

  function renderCompareHtml(p, A, B) {
    const la = labelOf(p === 0 ? "row" : "col", A), lb = labelOf(p === 0 ? "row" : "col", B);
    const rows = [];
    if (p === 0) {
      for (const j of aliveC) {
        const va = V[A][j][0], vb = V[B][j][0];
        rows.push({ ok: va > vb, txt: `${playerLabel(p)}视角：对方选「${C[j]}」列时，${la} 得 ${signed(va)} vs ${lb} 得 ${signed(vb)} → ${va > vb ? `✓ ${signed(va)} > ${signed(vb)}` : va < vb ? `✗ 这里 ${signed(va)} < ${signed(vb)}，${lb} 反而好` : `✗ 两边相等（${signed(va)} = ${signed(vb)}），不算严格更好`}` });
      }
    } else {
      for (const i of aliveR) {
        const va = V[i][A][1], vb = V[i][B][1];
        rows.push({ ok: va > vb, txt: `${playerLabel(p)}视角：对方选「${R[i]}」行时，${la} 得 ${signed(va)} vs ${lb} 得 ${signed(vb)} → ${va > vb ? `✓ ${signed(va)} > ${signed(vb)}` : va < vb ? `✗ 这里 ${signed(va)} < ${signed(vb)}，${lb} 反而好` : `✗ 两边相等（${signed(va)} = ${signed(vb)}），不算严格更好`}` });
      }
    }
    $("el-cmp").innerHTML = rows.map((r) => `<li class="${r.ok ? "ok" : "no"}">${r.txt}</li>`).join("");
  }

  function showCompare(p, A, B, fromFind) {
    cmp = { p, a: A, b: B };
    renderTable();
    renderCompareHtml(p, A, B);
    const kindA = p === 0 ? "row" : "col";
    const la = labelOf(kindA, A), lb = labelOf(kindA, B);
    const ab = dominates(p, A, B, p === 0 ? aliveC : aliveR);
    const ba = dominates(p, B, A, p === 0 ? aliveC : aliveR);
    if (ab) {
      pendingDel = { kind: kindA, idx: B, by: A };
      $("el-detail").innerHTML = `<b>${la} 严格优于 ${lb}</b>：剩下的每一格里 ${la} 都给 ${playerLabel(p).slice(0, 1)} 带来更高收益，所以 <b>${lb} 是严格劣战略，可以删掉</b>。${fromFind ? "绿色行/格就是更好的战略，橙色行/格就是该删的。" : ""}`;
      $("el-apply").disabled = false;
      $("el-apply").textContent = `确认删除 ${lb}（${p === 0 ? "行" : "列"}）`;
      if (!$("el-verdict").classList.contains("bad")) setVerdict("info", `已高亮比较：A = ${la}（绿），B = ${lb}（橙）。确认无误后点「确认删除」。`);
    } else if (ba) {
      pendingDel = { kind: kindA, idx: A, by: B };
      $("el-detail").innerHTML = `<b>反过来是 ${lb} 严格优于 ${la}</b>！所以真正严格劣、能删掉的是 <b>${la}</b>（A 和 B 别选反了）。`;
      $("el-apply").disabled = false;
      $("el-apply").textContent = `确认删除 ${la}（${p === 0 ? "行" : "列"}）`;
    } else {
      pendingDel = null;
      $("el-apply").disabled = true;
      $("el-apply").textContent = "删除这一步（互不占优，不可删）";
      $("el-detail").innerHTML = `<b>${la} 和 ${lb} 互不占优，两个都不能删。</b>看上面的列表：至少有一格反过来更差（或打平），对方完全可能选到那一格。`;
      setVerdict("warn", `比较结果：${la} 与 ${lb} 互不占优 —— 铁律「每一格都更好才算」，只要有一格不成立就不能删。`);
    }
  }

  function setVerdict(type, text) {
    const box = $("el-verdict");
    box.className = "verdict" + (type === "good" ? " good" : type === "warn" ? " warn" : type === "bad" ? " bad" : "");
    box.innerHTML = text;
  }

  function tryDelete(kind, idx, fromClick) {
    const p = kind === "row" ? 0 : 1;
    const lbl = labelOf(kind, idx);
    if (!(kind === "row" ? aliveR.includes(idx) : aliveC.includes(idx))) return;

    const domInfo = isDominated(p, idx);
    if (!domInfo) {
      const ce = counterExample(kind, idx);
      flashCell = { kind, idx };
      cmp = null;
      pendingDel = null;
      $("el-apply").disabled = true;
      $("el-apply").textContent = "删除这一步";
      $("el-cmp").innerHTML = "";
      renderTable();
      setTimeout(() => { flashCell = null; renderTable(); }, 900);
      setVerdict("bad", `<b>不能删「${lbl}」！</b>它现在不是严格劣战略。${ce ? `反例：如果对方选 <b>${ce.oppName}</b>，选「${lbl}」能得 <b>${signed(ce.vx)}</b>，而选「${ce.byLabel}」只得 <b>${signed(ce.vb)}</b> —— 在这一格「${lbl}」反而更强或打平，你就不该放弃它！` : "它已经只剩最后一行/列，必须保留。"}`);
      $("el-detail").innerHTML = `<span style="color:#c81e1e;font-weight:700">删除被拦下：</span>「${lbl}」不满足「在对手所有剩余战略下都严格更差」。想一想：哪一格给了你留下的理由？`;
      return;
    }

    pushUndo();
    const byLbl = labelOf(kind, domInfo.by);
    (kind === "row" ? aliveR : aliveC).splice((kind === "row" ? aliveR : aliveC).indexOf(idx), 1);
    hist.push({ label: `${lbl}（${kind === "row" ? "行" : "列"}）`, byLabel: byLbl });
    cmp = null; pendingDel = null; flashCell = null;
    $("el-apply").disabled = true;
    $("el-apply").textContent = "删除这一步";
    $("el-cmp").innerHTML = "";
    $("el-detail").innerHTML = `<p class="w-explain" style="margin:0">提示：判断严格劣必须<b>每一格都更差</b>（等于也不行！）。任何一格反过来或打平，都不能删。</p>`;
    renderTable();
    setVerdict("good", `<b>删对了！</b>删掉「${lbl}」${kind === "row" ? "行" : "列"} —— 它在当前剩下的每一格都严格劣于「${byLbl}」（${playerLabel(p)}比收益）。表现在缩小到 <b>${aliveR.length} × ${aliveC.length}</b>。`);
    checkStuck();
  }

  function checkStuck() {
    const nxt = findNextDeletable();
    if (!nxt) {
      if (aliveR.length === 1 && aliveC.length === 1) {
        const r = aliveR[0], c = aliveC[0];
        setVerdict("good", `<b>收敛完成！只剩唯一结果 (${R[r]}, ${C[c]})，收益为 (${signed(V[r][c][0])}, ${signed(V[r][c][1])})。</b>删到这一步，纯战略重复剔除给出了唯一答案。`);
      } else {
        setVerdict("warn", `<b>删不动了，但还没收敛到唯一一格：还剩 ${aliveR.length}×${aliveC.length} 个子矩阵（${aliveR.map((r) => R[r]).join("/")} × ${aliveC.map((c) => C[c]).join("/")}）。</b>剩下 ${aliveR.length * aliveC.length} 个战略之间互不占优。这就是「重复剔除给不出唯一答案」的情形——需要下一课的纳什均衡接着处理。`);
      }
      return false;
    }
    return true;
  }

  function loadPreset(k) {
    stopAuto();
    key = k;
    const p = presets[k];
    R = p.r; C = p.c; V = p.v;
    aliveR = R.map((_, i) => i);
    aliveC = C.map((_, i) => i);
    hist = []; undoStack = []; cmp = null; pendingDel = null; flashCell = null;
    $("el-apply").disabled = true;
    $("el-apply").textContent = "删除这一步";
    $("el-cmp").innerHTML = "";
    $("el-player").value = "0";
    $("el-detail").innerHTML = `<p class="w-explain" style="margin:0">提示：判断严格劣必须<b>每一格都更差</b>（等于也不行！）。任何一格反过来或打平，都不能删。</p>`;
    document.querySelectorAll("[data-el-preset]").forEach((b) => b.classList.toggle("primary", b.getAttribute("data-el-preset") === k));
    renderTable();
    setVerdict("info", k === "demo" ? "完整演示矩阵已就位：点击「帮我找一步能删的」跟着学，或者直接点上面的行名/列名自己试删。" : "作业题 B 已就位：点「下一步」或自己点表头，亲手验证「B 行 → C 列」的删除顺序，看最后剩下哪 2×2。");
  }

  function doPending() {
    if (pendingDel) {
      const d = pendingDel;
      pendingDel = null;
      tryDelete(d.kind, d.idx, false);
      return true;
    }
    const nxt = findNextDeletable();
    if (nxt) {
      showCompare(nxt.kind === "row" ? 0 : 1, nxt.by, nxt.idx, true);
      return true;
    }
    return false;
  }

  function stopAuto() {
    if (autoTimer) { clearInterval(autoTimer); autoTimer = null; $("el-auto").textContent = "自动连续剔除"; }
  }

  $("el-player").addEventListener("change", () => {
    renderTable(); cmp = null; pendingDel = null; $("el-apply").disabled = true; $("el-cmp").innerHTML = "";
  });
  $("el-compare").addEventListener("click", () => {
    stopAuto();
    const p = Number($("el-player").value), A = Number($("el-a").value), B = Number($("el-b").value);
    if (A === B) { setVerdict("warn", "A 和 B 选了同一个战略，请选两个不同的战略来比较。"); return; }
    showCompare(p, A, B, false);
  });
  $("el-find").addEventListener("click", () => {
    stopAuto();
    const nxt = findNextDeletable();
    if (!nxt) { checkStuck(); return; }
    showCompare(nxt.kind === "row" ? 0 : 1, nxt.by, nxt.idx, true);
  });
  $("el-apply").addEventListener("click", () => { stopAuto(); doPending(); });
  $("el-undo").addEventListener("click", () => {
    stopAuto();
    if (!undoStack.length) { setVerdict("info", "没有可以撤销的步骤了（当前已是初始矩阵）。"); return; }
    const s = undoStack.pop();
    aliveR = s.aliveR; aliveC = s.aliveC; hist = s.hist;
    cmp = null; pendingDel = null; flashCell = null;
    $("el-apply").disabled = true; $("el-cmp").innerHTML = "";
    renderTable();
    setVerdict("info", "已撤销上一次删除，恢复到上一步的矩阵。");
  });
  $("el-reset").addEventListener("click", () => loadPreset(key));
  $("el-auto").addEventListener("click", () => {
    if (autoTimer) { stopAuto(); return; }
    $("el-auto").textContent = "暂停自动";
    if (!doPending()) { checkStuck(); stopAuto(); return; }
    autoTimer = setInterval(() => {
      if (!doPending()) stopAuto();
    }, 2100);
  });
  document.querySelectorAll("[data-el-preset]").forEach((b) => b.addEventListener("click", () => loadPreset(b.getAttribute("data-el-preset"))));

  // 供作业卡片按钮调用
  document.querySelectorAll(".open-el-hwb").forEach((b) => b.addEventListener("click", () => {
    loadPreset("hwb");
    document.getElementById("w-elim").scrollIntoView({ behavior: "smooth", block: "start" });
  }));
  document.querySelectorAll(".open-dm-ab").forEach((b) => b.addEventListener("click", () => {
    window.__openDmPreset("ab");
  }));

  loadPreset("demo");
}
