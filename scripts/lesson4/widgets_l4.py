# -*- coding: utf-8 -*-
"""第 4 课交互卡片 HTML（均衡的存在性 1.3.B）"""

FIG = "../assets/figs/"


def fig_details(title, imgs, note=""):
    body = "\n".join(
        f'<figure class="orig-fig"><img src="{FIG}{src}" alt="{title}" loading="lazy">'
        f'<figcaption>▲ {cap}</figcaption></figure>'
        for src, cap in imgs
    )
    extra = f'<p class="w-explain">{note}</p>' if note else ""
    return f'''<details class="fig-details">
  <summary>对照原图 · {title}</summary>
  <div class="fig-body">{body}{extra}</div>
</details>'''


WIDGETS = {}

WIDGETS["coinbrute"] = '''
<div class="widget" id="w-coinbrute">
  <div class="widget-head">
    <div class="widget-title"><span class="w-badge">交互 1</span>纯战略找茬器：为什么 4 个格子都「住不下去」</div>
    <span class="tag tag-red">已验证 0 / 4 格</span>
  </div>
  <div class="widget-body">
    <div class="w-grid">
      <div>
        <div class="mx-wrap" id="cb-table-box"></div>
        <p class="w-explain" style="text-align:center">点击任意一格（或点右侧按钮逐个检查），看谁想单方面反悔。</p>
      </div>
      <div class="controls">
        <div class="btn-row">
          <button class="btn primary" id="cb-next" type="button">逐个检查下一格</button>
          <button class="btn" id="cb-reset" type="button">重置</button>
        </div>
        <div class="quiz-card" id="cb-info" style="margin-top:4px"></div>
      </div>
    </div>
    <div class="verdict" id="cb-verdict"></div>
  </div>
</div>
'''

WIDGETS["expected"] = '''
<div class="widget" id="w-expected">
  <div class="widget-head">
    <div class="widget-title"><span class="w-badge">交互 2</span>随机化沙盘：拖 p 看收益线，再用真实随机模拟验证</div>
    <span class="tag tag-blue">对方收益 = 1 − 2p 或 2p − 1</span>
  </div>
  <div class="widget-body">
    <div class="w-grid">
      <div class="svg-box">
        <svg id="ex-line-svg" viewBox="0 0 520 340" role="img" aria-label="对方期望收益随 p 变化的直线图"></svg>
      </div>
      <div class="controls">
        <div class="ctrl-row"><label for="ex-p">我猜左概率 p</label><input type="range" id="ex-p" min="0" max="1" step="0.01" value="0.2"><span class="ctrl-val" id="ex-p-v">0.20</span></div>
        <div class="btn-row">
          <button class="btn" data-ex-p="0.2" type="button">p = 0.2</button>
          <button class="btn primary" data-ex-p="0.5" type="button">p = 0.5</button>
          <button class="btn" data-ex-p="0.8" type="button">p = 0.8</button>
          <button class="btn" data-ex-p="0" type="button">p = 0</button>
          <button class="btn" data-ex-p="1" type="button">p = 1</button>
        </div>
        <div class="svg-box"><svg id="ex-bar-svg" viewBox="0 0 320 175" role="img" aria-label="对方两种选择期望收益柱状图"></svg></div>
      </div>
    </div>
    <div class="readouts">
      <div class="stat blue"><div class="k">对方猜左期望 1−2p</div><div class="v" id="ex-v-left">0.6</div></div>
      <div class="stat orange"><div class="k">对方猜右期望 2p−1</div><div class="v" id="ex-v-right">-0.6</div></div>
      <div class="stat purple"><div class="k">两线差距（被利用空间）</div><div class="v" id="ex-gap">1.2</div></div>
    </div>
    <div class="verdict" id="ex-verdict"></div>

    <div style="margin-top:18px;border-top:1px dashed #cbd5e1;padding-top:12px">
      <div style="font-weight:700;font-size:15px;margin-bottom:8px">Monte Carlo 实测：让电脑真随机出左 / 右，看理论期望准不准</div>
      <div class="btn-row" style="align-items:center">
        <label style="font-size:13.5px;font-weight:600">对方怎么出：
          <select id="ex-opp-mode" style="padding:5px 8px;border-radius:8px;border:1px solid #cbd5e1;font-family:inherit">
            <option value="left">固定猜左（针对你的 p）</option>
            <option value="right">固定猜右</option>
            <option value="half">对方也按 50% 随机猜</option>
          </select>
        </label>
        <button class="btn primary" id="ex-sim100" type="button">模拟 100 局</button>
        <button class="btn" id="ex-sim1000" type="button">模拟 1000 局</button>
      </div>
      <div id="ex-sim-result" class="w-explain">还没跑模拟。建议先让 p = 0.2、对方「固定猜左」跑 100 局，再把 p 调到 0.5 跑 100 局对比。</div>
    </div>
  </div>
</div>
''' + fig_details("图 4-1 与图 4-2（标注已勘误版）", [
    ("fig1_expected_payoff.png", "图 4-1：对方期望收益随 p 变化，两线交于 p = 1/2"),
    ("fig5_three_ps.png", "图 4-2：三种 p 下对方的期望收益柱（只有 p = 0.5 时两边都是 0）")
], note="说明：原稿第 4 课这两处文字标注曾把左右/蓝橙写反（数学曲线和柱高本身是对的），这里展示的是已按收益矩阵核对修正后的版本。")

WIDGETS["brcurve"] = '''
<div class="widget" id="w-brcurve">
  <div class="widget-head">
    <div class="widget-title"><span class="w-badge">交互 3</span>两条最优反应阶梯线：交点就是均衡，还能模拟「找均衡的过程」</div>
    <span class="tag tag-green">可直接在图上拖动红点</span>
  </div>
  <div class="widget-body">
    <div class="w-grid">
      <div class="svg-box">
        <svg id="br-svg" viewBox="0 0 520 480" role="img" aria-label="猜硬币的两条最优反应阶梯线" style="cursor:crosshair;touch-action:none"></svg>
        <div class="svg-note">横轴 p = 我猜左的概率，纵轴 q = 对方猜左的概率。<b>蓝线</b>是我的最优反应：q&lt;0.5 时选 p=0，q&gt;0.5 时选 p=1。<b>橙线</b>是对方的最优反应：p&lt;0.5 时选 q=1，p&gt;0.5 时选 q=0。</div>
      </div>
      <div class="controls">
        <div class="ctrl-row"><label for="br-p">我的 p</label><input type="range" id="br-p" min="0" max="1" step="0.01" value="0.2"><span class="ctrl-val" id="br-p-v">0.20</span></div>
        <div class="ctrl-row"><label for="br-q">对方 q</label><input type="range" id="br-q" min="0" max="1" step="0.01" value="0.8"><span class="ctrl-val" id="br-q-v">0.80</span></div>
        <div class="btn-row">
          <button class="btn primary" data-br-preset="eq" type="button">均衡 (0.5, 0.5)</button>
          <button class="btn" data-br-preset="off" type="button">偏离点 (0.2, 0.8)</button>
          <button class="btn" data-br-preset="corner" type="button">角点 (1, 1)</button>
        </div>
        <div class="ctrl-row"><label for="br-lam">固定步幅 λ</label><input type="range" id="br-lam" min="0.1" max="1" step="0.05" value="0.5"><span class="ctrl-val" id="br-lam-v">0.50</span></div>
        <div class="btn-row">
          <button class="btn" id="br-pure-play" type="button">全跳（λ=1 轮流）</button>
          <button class="btn orange" id="br-damp-play" type="button">固定步幅 λ 调整</button>
          <button class="btn" id="br-clear" type="button">清空轨迹</button>
        </div>
        <div class="btn-row">
          <button class="btn primary" id="br-fp-play" type="button">虚拟行动（步幅 1/(k+1)，看真收敛）→</button>
        </div>
        <div class="w-explain">这是个反直觉又真实的规律：λ 固定不变时，每次步子一样大，冲过中线又被打回——会绕着一个「小环」打转；只有让步子越来越小（λ_k = 1/(k+1)，不断平均历史最优反应），零和猜硬币里才会真正逼近 (0.5, 0.5)（Robinson 虚拟行动定理）。</div>
      </div>
    </div>
    <div class="readouts">
      <div class="stat blue"><div class="k">我给定 q 想选的 p</div><div class="v" id="br-brp" style="font-size:17px">p = 0</div></div>
      <div class="stat orange"><div class="k">对方给定 p 想选的 q</div><div class="v" id="br-brq" style="font-size:17px">q = 1</div></div>
      <div class="stat green"><div class="k">均衡交点</div><div class="v" id="br-eq" style="font-size:17px">(0.5, 0.5)</div></div>
    </div>
    <div class="verdict" id="br-verdict"></div>
  </div>
</div>
''' + fig_details("图 4-3：两条最优反应曲线交于 (1/2, 1/2) 原图", [("fig2_best_response.png", "图 4-3：两条最优反应曲线，交于 (1/2, 1/2)（原图阶梯线本身正确）")],
                   note="勘误提示：原稿第 83–84 行文字曾把 p=0 和 p=1 的情形写反，本页源 Markdown 与交互图均已按矩阵修正为：q<0.5（对方多猜右）→ 我应选右即 p=0；q>0.5 → p=1。")

WIDGETS["fixed"] = '''
<div class="widget" id="w-fixed">
  <div class="widget-head">
    <div class="widget-title"><span class="w-badge">交互 4</span>不动点定理实验室：亲手「弄坏」连续性或封闭性，看交点消失</div>
    <span class="tag tag-blue">45° 线 y = x · 蛛网迭代</span>
  </div>
  <div class="widget-body">
    <div class="w-grid">
      <div class="svg-box">
        <svg id="fx-svg" viewBox="0 0 520 500" role="img" aria-label="不动点定理 45 度线图"></svg>
        <div class="svg-note">灰虚线是 y = x（「不动」的地方）。从 45° 线上的灰点竖直向上/下走到蓝曲线，箭头指向 f(x)——这就是「最优反应把你推向哪」。</div>
      </div>
      <div class="controls">
        <div class="btn-row">
          <button class="btn primary" data-fx-curve="arc" type="button">原图同款弧线（1 个交点）</button>
          <button class="btn" data-fx-curve="s" type="button">陡 S 曲线（3 个交点）</button>
          <button class="btn" data-fx-curve="lin" type="button">直线（1 个交点）</button>
        </div>
        <div class="btn-row" style="border-top:1px dashed #cbd5e1;padding-top:9px">
          <button class="btn" id="fx-break-cont" type="button">破坏「连续性」（跳断）</button>
          <button class="btn" id="fx-break-closed" type="button">破坏「封闭有界」（去掉端点 1）</button>
          <button class="btn" id="fx-restore" type="button">恢复全部前提</button>
        </div>
        <div class="ctrl-row"><label for="fx-x">试探点 x</label><input type="range" id="fx-x" min="0" max="1" step="0.01" value="0.12"><span class="ctrl-val" id="fx-x-v">0.12</span></div>
        <div style="font-size:13px;font-weight:600;color:#475569">蛛网迭代：把 f 反复作用到初始 x₀ 上</div>
        <div class="btn-row">
          <button class="btn" id="fx-cob-step" type="button">迭代 1 步</button>
          <button class="btn primary" id="fx-cob-auto" type="button">自动迭代</button>
          <button class="btn" id="fx-cob-clear" type="button">清空蛛网线</button>
        </div>
      </div>
    </div>
    <div class="readouts">
      <div class="stat"><div class="k">当前 x</div><div class="v" id="fx-r-x">0.12</div></div>
      <div class="stat blue"><div class="k">最优反应 f(x)</div><div class="v" id="fx-r-fx">—</div></div>
      <div class="stat purple"><div class="k">差值 f(x) − x</div><div class="v" id="fx-r-diff">—</div></div>
      <div class="stat green"><div class="k">不动点（f(x)=x）个数</div><div class="v" id="fx-n-fp">1</div></div>
    </div>
    <div class="verdict" id="fx-verdict"></div>
  </div>
</div>
''' + fig_details("图 4-4：不动点定理静态原图", [("fig3_fixed_point.png", "图 4-4：曲线从 45° 线上方起步、下方收尾，连续就必然穿过")])

WIDGETS["convex"] = '''
<div class="widget" id="w-convex">
  <div class="widget-head">
    <div class="widget-title"><span class="w-badge">交互 5</span>什么叫「凸」？两个合法概率混合后，还落在合法空间里吗</div>
    <span class="tag tag-blue">混合公式 x = (1−t)·a + t·b</span>
  </div>
  <div class="widget-body">
    <div class="btn-row" style="margin-bottom:10px">
      <button class="btn primary" data-cv-mode="conv" type="button">凸空间：[0, 1]（实心一段）</button>
      <button class="btn" data-cv-mode="non" type="button">非凸空间：[0, 0.3] ∪ [0.7, 1]（中间断开）</button>
    </div>
    <div class="svg-box"><svg id="cv-svg" viewBox="0 0 520 175" role="img" aria-label="凸与非凸集合上的概率混合演示"></svg></div>
    <div class="controls" style="margin-top:10px">
      <div class="ctrl-row"><label for="cv-t">混合权重 t</label><input type="range" id="cv-t" min="0" max="1" step="0.01" value="0.5"><span class="ctrl-val" id="cv-t-v">0.50</span></div>
      <div class="btn-row">
        <button class="btn" data-cv-t="0" type="button">t=0（只选 a=0.15）</button>
        <button class="btn primary" data-cv-t="0.5" type="button">t=0.5（等权混合，最危险）</button>
        <button class="btn" data-cv-t="1" type="button">t=1（只选 b=0.85）</button>
        <button class="btn" id="cv-play" type="button">自动扫一遍 t</button>
      </div>
    </div>
    <div class="verdict" id="cv-verdict"></div>
    <div class="w-explain">顺便复习前两个前提：<a href="#w-fixed" class="jump-fx" data-fx-jump="cont">去交互 4 看看「不连续」怎样跳过 45° 线 →</a>　<a href="#w-fixed" class="jump-fx" data-fx-jump="open">看看「不封闭」怎样把不动点挤出区间 →</a></div>
  </div>
</div>
'''

WIDGETS["auction"] = '''
<div class="widget" id="w-auction">
  <div class="widget-head">
    <div class="widget-title"><span class="w-badge">交互 6</span>「我再加一点」永动机：为什么无上限出价永远没有均衡</div>
    <span class="tag tag-amber">规则：出价更高者赢（每次加价 ε）</span>
  </div>
  <div class="widget-body">
    <div class="w-grid">
      <div class="svg-box">
        <svg id="au-svg" viewBox="0 0 500 360" role="img" aria-label="f(x)=x+ε 与 45 度线平行永不相交"></svg>
        <div class="svg-note">把「最优反应」看成函数 f(x) = x + ε：永远比对手当前出价多出一点点。蓝线与灰色 45° 线平行——<b>永不相交，所以没有不动点</b>。</div>
      </div>
      <div class="controls">
        <div class="ctrl-row"><label for="au-eps">加价幅度 ε</label><input type="range" id="au-eps" min="0" max="3" step="1" value="1"><span class="ctrl-val" id="au-eps-v" style="font-size:13px;min-width:58px">0.01 元</span></div>
        <div class="btn-row">
          <button class="btn" id="au-turn-b" type="button" style="border-color:#c2521c;color:#c2521c">对方加价（出 x + ε）</button>
          <button class="btn primary" id="au-turn-a" type="button">我加价（出 x + ε）</button>
        </div>
        <div class="btn-row">
          <button class="btn orange" id="au-auto" type="button">自动加价 15 次</button>
          <button class="btn" id="au-reset" type="button">重置为 50 元</button>
        </div>
        <div class="readouts" style="grid-template-columns:1fr 1fr;margin-bottom:0">
          <div class="stat"><div class="k">当前报价 x</div><div class="v" id="au-x" style="font-size:19px">50 元</div></div>
          <div class="stat orange"><div class="k">暂时领先 / 加价次数</div><div class="v" id="au-lead" style="font-size:15px">甲 / 0 次</div></div>
        </div>
      </div>
    </div>
    <div class="verdict warn" id="au-verdict"></div>
  </div>
</div>
'''

WIDGETS["threecases"] = '''
<div class="widget" id="w-threecases">
  <div class="widget-head">
    <div class="widget-title"><span class="w-badge">交互 7</span>一图三态：交点总是存在，但交点个数可以是 1 个、多个</div>
    <span class="tag tag-green">第 3 态配精确可算矩阵</span>
  </div>
  <div class="widget-body">
    <div class="btn-row" style="margin-bottom:10px">
      <button class="btn primary" data-tc-case="0" type="button">① 唯一均衡（猜硬币）</button>
      <button class="btn" data-tc-case="1" type="button">② 纯战略无交点（石头剪刀布）</button>
      <button class="btn" data-tc-case="2" type="button">③ 三个均衡（协调博弈）</button>
    </div>
    <div class="w-grid">
      <div class="svg-box">
        <svg id="tc-svg" viewBox="0 0 520 470" role="img" aria-label="三种交点个数示意"></svg>
        <div class="svg-note" id="tc-caption"></div>
      </div>
      <div>
        <div id="tc-side"></div>
        <div class="verdict" id="tc-verdict" style="margin-top:10px"></div>
      </div>
    </div>
  </div>
</div>
''' + fig_details("图 4-5：一图三态静态原图", [("fig4_three_cases.png", "图 4-5：唯一交点、纯战略无交点混合才有、三个交点")])

# 第 10 节插入的直达第 5 课按钮 HTML（用于构建脚本拼接）
WIDGETS["next_lesson_link"] = '''
<div class="verdict good" style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px">
  <span><b>第 5 课交互版已经做好了：</b>古诺模型就是把这里的「最优反应阶梯线」换成光滑的反应函数直线。</span>
  <a class="open-btn-inline" href="lesson-05-cournot.html" style="background:#1a7f37;color:#fff;padding:9px 16px;border-radius:9px;text-decoration:none;font-weight:700;font-size:14px">直接打开第 5 课 →</a>
</div>
'''
