# -*- coding: utf-8 -*-
"""第 5 课交互卡片 HTML 片段（图片使用仓库内相对路径）"""

FIG = "../assets/figs/"

WIDGETS = {}


def fig_details(title, imgs):
    body = "\n".join(
        f'<figure class="orig-fig"><img src="{FIG}{src}" alt="{title}" loading="lazy">'
        f'<figcaption>▲ {cap}</figcaption></figure>'
        for src, cap in imgs
    )
    return f'''<details class="fig-details">
  <summary>对照原图 · {title}</summary>
  <div class="fig-body">{body}</div>
</details>'''


WIDGETS["demand"] = f'''
<div class="widget" id="w-demand">
  <div class="widget-head">
    <div class="widget-title"><span class="w-badge">交互 1</span>产量沙盘：价格由「两家加起来」决定</div>
    <span class="tag tag-blue">P = 10 − Q，c = 1</span>
  </div>
  <div class="widget-body">
    <div class="w-grid">
      <div class="svg-box">
        <svg id="dmd-svg" viewBox="0 0 520 360" role="img" aria-label="反需求函数与产量互动图" style="cursor:ew-resize;touch-action:none"></svg>
        <div class="svg-note">蓝块宽度 = q₁、橙块宽度 = q₂，总宽 Q 在需求曲线上定出价格 P；蓝块和橙块的面积就是各自利润。<b>直接在图上左右拖动蓝/橙区域也能改 q₁</b>（q₂ 不动）。</div>
      </div>
      <div class="controls">
        <div class="ctrl-row"><label for="dmd-q1">企业1产量 q₁</label><input type="range" id="dmd-q1" min="0" max="9" step="0.1" value="3"><span class="ctrl-val" id="dmd-q1-v">3</span></div>
        <div class="ctrl-row"><label for="dmd-q2">企业2产量 q₂</label><input type="range" id="dmd-q2" min="0" max="9" step="0.1" value="3"><span class="ctrl-val" id="dmd-q2-v">3</span></div>
        <div class="btn-row">
          <button class="btn primary" data-dmd="3,3">古诺均衡 (3, 3)</button>
          <button class="btn" data-dmd="4,3">企业1偷多产1件</button>
          <button class="btn" data-dmd="1.5,6">对手猛产 q₂=6</button>
        </div>
        <div class="w-explain">试着只动 q₁：产量越大，价格 P 掉得越快。注意下方「企业 1 利润」什么时候由涨转跌。</div>
      </div>
    </div>
    <div class="readouts">
      <div class="stat"><div class="k">总产量 Q = q₁+q₂</div><div class="v" id="dmd-Q">6</div></div>
      <div class="stat purple"><div class="k">市场价格 P</div><div class="v" id="dmd-P">4</div></div>
      <div class="stat blue"><div class="k">企业1利润 π₁</div><div class="v" id="dmd-pi1">9</div></div>
      <div class="stat orange"><div class="k">企业2利润 π₂</div><div class="v" id="dmd-pi2">9</div></div>
    </div>
    <div class="verdict" id="dmd-verdict"></div>
  </div>
</div>
{fig_details("图 5-1：反需求函数 P = 10 − Q", [("fig9_demand.png", "图 5-1：反需求函数 P = 10 − Q（静态原图）")])}
'''

WIDGETS["parabola"] = f'''
<div class="widget" id="w-parabola">
  <div class="widget-head">
    <div class="widget-title"><span class="w-badge">交互 2</span>利润抛物线：顶点就是导数为 0 的地方</div>
    <span class="tag tag-blue">π₁ = q₁(9 − q₂ − q₁)</span>
  </div>
  <div class="widget-body">
    <div class="w-grid">
      <div class="svg-box">
        <svg id="par-svg" viewBox="0 0 560 380" role="img" aria-label="企业1利润抛物线与切线"></svg>
        <div class="svg-note">红点 = 当前产量 q₁ 的利润；绿点 = 抛物线顶点（最优产量）。勾选切线后，红线斜率就是当前边际利润 dπ₁/dq₁。</div>
      </div>
      <div class="controls">
        <div class="ctrl-row"><label for="par-q2">对手产量 q₂</label><input type="range" id="par-q2" min="0" max="9" step="0.25" value="3"><span class="ctrl-val" id="par-q2-v">3</span></div>
        <div class="ctrl-row"><label for="par-q1">我的产量 q₁</label><input type="range" id="par-q1" min="0" max="9" step="any" value="4"><span class="ctrl-val" id="par-q1-v">4</span></div>
        <div class="btn-row">
          <button class="btn" data-par-q2="0">q₂=0</button>
          <button class="btn" data-par-q2="1">q₂=1</button>
          <button class="btn" data-par-q2="3">q₂=3</button>
          <button class="btn" data-par-q2="6">q₂=6</button>
          <button class="btn primary" id="par-jump">跳到我的顶点</button>
        </div>
        <div class="btn-row">
          <label style="font-size:13px;display:flex;align-items:center;gap:5px;cursor:pointer"><input type="checkbox" id="par-tangent" checked> 显示切线（斜率）</label>
          <label style="font-size:13px;display:flex;align-items:center;gap:5px;cursor:pointer"><input type="checkbox" id="par-ref" checked> 对比 q₂=1/3/6 曲线</label>
        </div>
        <div class="w-explain">把 q₂ 从 0 慢慢拉到 9，观察绿色顶点如何一路向左下方移动——这就是「对手多、我就少」的几何来源。</div>
      </div>
    </div>
    <div class="readouts">
      <div class="stat blue"><div class="k">当前利润 π₁</div><div class="v" id="par-pi">8</div></div>
      <div class="stat green"><div class="k">最优产量 R₁(q₂)</div><div class="v" id="par-peak-q">3</div></div>
      <div class="stat green"><div class="k">最大利润</div><div class="v" id="par-peak-pi">9</div></div>
      <div class="stat red"><div class="k">边际利润（斜率）</div><div class="v" id="par-slope">-1</div></div>
    </div>
    <div class="verdict" id="par-verdict"></div>
  </div>
</div>
{fig_details("图 5-2：给定 q₂ 时的利润抛物线", [("fig8_cournot_profit_parabola.png", "图 5-2：给定 q₂ 时，企业 1 的利润是开口向下的抛物线（静态原图）")])}
'''

WIDGETS["reaction"] = f'''
<div class="widget" id="w-reaction">
  <div class="widget-head">
    <div class="widget-title"><span class="w-badge">交互 3</span>反应曲线实验室：偏离、拉扯与收敛</div>
    <span class="tag tag-green">可直接在图上拖动红点</span>
  </div>
  <div class="widget-body">
    <div class="w-grid">
      <div class="svg-box">
        <svg id="rx-svg" viewBox="0 0 560 460" role="img" aria-label="古诺反应曲线互动图" style="cursor:grab"></svg>
        <div class="svg-note">拖动红点 (q₁, q₂)：蓝箭头 = 企业 1 想把自己的产量调到哪里；橙箭头 = 企业 2 想调到哪里。两个箭头都消失时，就是均衡。</div>
      </div>
      <div class="controls">
        <div class="ctrl-row"><label for="rx-q1">当前 q₁</label><input type="range" id="rx-q1" min="0" max="12" step="any" value="2.25"><span class="ctrl-val" id="rx-q1-v">2.25</span></div>
        <div class="ctrl-row"><label for="rx-q2">当前 q₂</label><input type="range" id="rx-q2" min="0" max="12" step="any" value="2.25"><span class="ctrl-val" id="rx-q2-v">2.25</span></div>
        <div class="btn-row">
          <button class="btn primary" data-rx-preset="cournot">古诺均衡</button>
          <button class="btn" data-rx-preset="cartel">合谋点 (q_m/2)</button>
          <button class="btn" data-rx-preset="mono">一方垄断</button>
          <button class="btn" data-rx-preset="wild">乱产一气</button>
        </div>
        <div style="border-top:1px dashed #cbd5e1;padding-top:9px;font-size:13px;font-weight:600;color:#475569">轮流做最优反应（看能否走到均衡）</div>
        <div class="btn-row">
          <button class="btn" id="rx-step1">企业1调整</button>
          <button class="btn" id="rx-step2">企业2调整</button>
          <button class="btn orange" id="rx-play">自动演示</button>
          <button class="btn" id="rx-clear">清空路径</button>
        </div>
        <div class="btn-row">
          <label style="font-size:13px;display:flex;align-items:center;gap:5px;cursor:pointer"><input type="checkbox" id="rx-show-path" checked> 显示调整轨迹</label>
        </div>
        <div class="ctrl-row"><label for="rx-a">需求截距 a</label><input type="range" id="rx-a" min="6" max="16" step="0.5" value="10"><span class="ctrl-val" id="rx-a-v">10</span></div>
        <div class="ctrl-row"><label for="rx-c">边际成本 c</label><input type="range" id="rx-c" min="0" max="4.5" step="0.25" value="1"><span class="ctrl-val" id="rx-c-v">1</span></div>
      </div>
    </div>
    <div class="readouts">
      <div class="stat"><div class="k">均衡 q₁* = q₂*</div><div class="v" id="rx-eq-q">3</div></div>
      <div class="stat blue"><div class="k">企业1最优反应 R₁(q₂)</div><div class="v" id="rx-br1">3.375</div></div>
      <div class="stat orange"><div class="k">企业2最优反应 R₂(q₁)</div><div class="v" id="rx-br2">3.375</div></div>
      <div class="stat"><div class="k">当前各自利润</div><div class="v" id="rx-pis" style="font-size:17px">10.13 / 10.13</div></div>
    </div>
    <div class="verdict" id="rx-verdict"></div>
  </div>
</div>
{fig_details("图 5-3：古诺模型的两条最优反应曲线", [("fig6_cournot_best_response.png", "图 5-3：古诺模型的两条最优反应曲线（静态原图）")])}
'''

WIDGETS["cartel"] = f'''
<div class="widget" id="w-cartel">
  <div class="widget-head">
    <div class="widget-title"><span class="w-badge">交互 4</span>合谋守不守得住？算一算「偷多产」的诱惑</div>
    <span class="tag tag-amber">a = 10，c = 1</span>
  </div>
  <div class="widget-body">
    <div class="controls" style="margin-bottom:12px">
      <div class="ctrl-row"><label for="ct-qc">约定每家产量</label><input type="range" id="ct-qc" min="0.5" max="4.5" step="0.05" value="2.25"><span class="ctrl-val" id="ct-qc-v">2.25</span></div>
      <div class="btn-row">
        <button class="btn primary" data-ct-qc="2.25">卡特尔平分（2.25）</button>
        <button class="btn" data-ct-qc="3">古诺产量（3）</button>
        <button class="btn" data-ct-qc="1.5">更激进的限产（1.5）</button>
      </div>
    </div>
    <div class="scenario-grid" id="ct-cards"></div>
    <div class="w-grid-even" style="margin-top:14px;align-items:center">
      <div class="svg-box"><svg id="ct-svg" viewBox="0 0 520 250" role="img" aria-label="合谋与偏离利润对比柱状图"></svg></div>
      <div>
        <div class="verdict" id="ct-verdict" style="margin-top:0"></div>
        <div class="w-explain">把约定产量从 2.25 往上拖：当约定产量已经不低于 3 时，偷偷多产反而无利可图——但那时合谋利润本来就不如古诺了。</div>
      </div>
    </div>
  </div>
</div>
{fig_details("图 5-4：合谋点为什么不在反应曲线上", [("fig11_cartel_instability.png", "图 5-4：合谋点 (2.25, 2.25) 不在任何反应曲线上（静态原图）")])}
'''

WIDGETS["nfirms"] = f'''
<div class="widget" id="w-nfirms">
  <div class="widget-head">
    <div class="widget-title"><span class="w-badge">交互 5</span>企业数量滑块：从垄断一路滑向完全竞争</div>
    <span class="tag tag-blue">n 家对称企业古诺推广</span>
  </div>
  <div class="widget-body">
    <div class="w-grid">
      <div class="svg-box">
        <svg id="nf-svg" viewBox="0 0 520 360" role="img" aria-label="n家企业时需求曲线上的均衡位置"></svg>
        <div class="svg-note">推广公式：每家产 (a−c)/(n+1)。当 n = 1 就是垄断；n = 2 就是本课古诺；n → ∞ 趋向完全竞争（P → c，行业利润 → 0）。</div>
      </div>
      <div class="controls">
        <div class="ctrl-row"><label for="nf-n">企业数量 n</label><input type="range" id="nf-n" min="1" max="50" step="1" value="2"><span class="ctrl-val" id="nf-n-v">2</span></div>
        <div class="btn-row">
          <button class="btn" data-nf="1">垄断 n=1</button>
          <button class="btn primary" data-nf="2">古诺 n=2</button>
          <button class="btn" data-nf="3">三家 n=3</button>
          <button class="btn" data-nf="10">十家 n=10</button>
          <button class="btn" data-nf="100">n=100</button>
        </div>
        <div class="w-explain">拖着 n 慢慢变大：看紫蓝色的点沿着需求曲线往右下角滑，「行业总利润」一路缩水。竞争不需要大家变笨，只需要多来几家企业。</div>
      </div>
    </div>
    <div class="readouts">
      <div class="stat blue"><div class="k">每家产量 q*</div><div class="v" id="nf-q">3</div></div>
      <div class="stat"><div class="k">总产量 Q*</div><div class="v" id="nf-Q">6</div></div>
      <div class="stat purple"><div class="k">市场价格 P*</div><div class="v" id="nf-P">4</div></div>
      <div class="stat orange"><div class="k">每家利润</div><div class="v" id="nf-pie">9</div></div>
      <div class="stat red"><div class="k">行业总利润</div><div class="v" id="nf-pit">18</div></div>
    </div>
    <table id="nf-table">
      <thead><tr><th>指标</th><th>垄断 (n=1)</th><th>古诺 (n=2)</th><th id="nf-th-cur">当前 n=2</th><th>完全竞争 (n→∞)</th></tr></thead>
      <tbody>
        <tr><td>总产量 Q</td><td>4.5</td><td>6</td><td id="nf-td-Q">6</td><td>9</td></tr>
        <tr><td>价格 P</td><td>5.5</td><td>4</td><td id="nf-td-P">4</td><td>1</td></tr>
        <tr><td>行业总利润</td><td>20.25</td><td>18</td><td id="nf-td-pit">18</td><td>0</td></tr>
      </tbody>
    </table>
  </div>
</div>
{fig_details("图 5-5 与图 5-6：三种市场结构对比原图", [("fig7_cournot_compare.png", "图 5-5：同一个市场，三种结构（a = 10, c = 1）"), ("fig10_three_on_demand.png", "图 5-6：三种结构在同一条需求曲线上的位置")])}
'''

WIDGETS["elimination"] = f'''
<div class="widget" id="w-elimination">
  <div class="widget-head">
    <div class="widget-title"><span class="w-badge">交互 6</span>重复剔除严格劣战略：区间怎么越挤越窄</div>
    <span class="tag tag-green">支持两家 / 三家对比</span>
  </div>
  <div class="widget-body">
    <div class="w-grid">
      <div class="svg-box">
        <svg id="elim-svg" viewBox="0 0 560 430" role="img" aria-label="区间剔除过程图"></svg>
        <div class="svg-note">蓝段 = 第 k 步后剩余的产量区间；红色 = 本步刚删掉的区间；绿色虚线 = 最终收敛点 q* = 3。</div>
      </div>
      <div class="controls">
        <div class="btn-row">
          <button class="btn active" id="elim-mode-2">两家（标准古诺）</button>
          <button class="btn" id="elim-mode-n">三家及以上</button>
        </div>
        <div class="ctrl-row"><label for="elim-step">步数 k</label><input type="range" id="elim-step" min="0" max="14" step="1" value="4"><span class="ctrl-val" id="elim-step-v">4</span></div>
        <div class="btn-row">
          <button class="btn" id="elim-prev">← 上一步</button>
          <button class="btn primary" id="elim-next">下一步 →</button>
          <button class="btn orange" id="elim-play">自动播放</button>
          <button class="btn" id="elim-reset">重置</button>
        </div>
        <div class="w-explain" id="elim-explain"></div>
      </div>
    </div>
    <div class="readouts">
      <div class="stat blue"><div class="k">当前剩余区间</div><div class="v" id="elim-interval" style="font-size:18px">[2.8125, 3.375]</div></div>
      <div class="stat"><div class="k">区间宽度</div><div class="v" id="elim-width">0.5625</div></div>
      <div class="stat green"><div class="k">极限位置</div><div class="v" id="elim-limit">3</div></div>
    </div>
    <div class="verdict" id="elim-verdict"></div>
  </div>
</div>
{fig_details("图 5-7：重复剔除严格劣战略静态图", [("fig12_iterated_elimination.png", "图 5-7：重复剔除严格劣战略 —— 区间越挤越窄，最后只剩 3")])}
'''

WIDGETS["asym"] = f'''
<div class="widget" id="w-asym">
  <div class="widget-head">
    <div class="widget-title"><span class="w-badge">交互 7</span>练习 2 可视化：成本不对称时，均衡往哪边偏？</div>
    <span class="tag tag-blue">a = 10，c₁ ≠ c₂</span>
  </div>
  <div class="widget-body">
    <div class="w-grid">
      <div class="svg-box">
        <svg id="as-svg" viewBox="0 0 520 400" role="img" aria-label="非对称成本反应曲线交点"></svg>
        <div class="svg-note">蓝线 R₁ 的位置只由 c₁ 决定，橙线 R₂ 只由 c₂ 决定。谁的成本低，谁的线就更靠外。</div>
      </div>
      <div class="controls">
        <div class="ctrl-row"><label for="as-c1">企业1成本 c₁</label><input type="range" id="as-c1" min="0.5" max="8" step="0.1" value="1"><span class="ctrl-val" id="as-c1-v">1</span></div>
        <div class="ctrl-row"><label for="as-c2">企业2成本 c₂</label><input type="range" id="as-c2" min="0.5" max="8" step="0.1" value="4"><span class="ctrl-val" id="as-c2-v">4</span></div>
        <div class="btn-row">
          <button class="btn" data-as-preset="1,1">对称 (1, 1)</button>
          <button class="btn primary" data-as-preset="1,4">例题 (1, 4)</button>
          <button class="btn" data-as-preset="4,1">反转 (4, 1)</button>
        </div>
        <div class="w-explain">试试把 c₂ 拉到很大（比如 7 以上）：企业 2 会被挤出市场（角点解 q₂* = 0），企业 1 变成事实上的垄断者。</div>
      </div>
    </div>
    <div class="readouts">
      <div class="stat blue"><div class="k">企业1产量 q₁*</div><div class="v" id="as-q1">4</div></div>
      <div class="stat orange"><div class="k">企业2产量 q₂*</div><div class="v" id="as-q2">1</div></div>
      <div class="stat purple"><div class="k">市场价格 P*</div><div class="v" id="as-P">5</div></div>
      <div class="stat blue"><div class="k">企业1利润 π₁*</div><div class="v" id="as-pi1">16</div></div>
      <div class="stat orange"><div class="k">企业2利润 π₂*</div><div class="v" id="as-pi2">1</div></div>
    </div>
    <div class="verdict" id="as-verdict"></div>
  </div>
</div>
{fig_details("图 5-8：非对称成本 c₁ = 1 < c₂ = 4 原图", [("fig13_asymmetric_costs.png", "图 5-8：练习 2 的数字例子 —— c₁ = 1 &lt; c₂ = 4（静态原图）")])}
'''
