# -*- coding: utf-8 -*-
"""第 1 课交互卡片 HTML"""

FIG = "../assets/figs/"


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


WIDGETS = {}

WIDGETS["quiz1"] = '''
<div class="widget" id="w-gamequiz">
  <div class="widget-head">
    <div class="widget-title"><span class="w-badge">交互 1</span>一眼判别：这是「博弈」还是「单人决策」？</div>
    <span class="tag tag-green" id="gq-score">已答对 0 / 4</span>
  </div>
  <div class="widget-body">
    <p class="w-explain" style="margin-top:0">判断标准只有一句：<b>你的结果是不是还取决于别人的选择？</b>逐个点按钮判断，答错会告诉你卡在哪。</p>
    <div id="gq-list"></div>
    <div class="btn-row"><button class="btn" id="gq-reset" type="button">重新测一遍</button></div>
  </div>
</div>
'''

WIDGETS["readmx"] = '''
<div class="widget" id="w-readmx">
  <div class="widget-head">
    <div class="widget-title"><span class="w-badge">交互 2</span>矩阵读数训练：别把「左数 / 右数」看反</div>
    <span class="tag tag-blue">蓝 = 甲（行）收益 · 橙 = 乙（列）收益</span>
  </div>
  <div class="widget-body">
    <div class="w-grid">
      <div>
        <div class="btn-row" style="justify-content:center;margin-bottom:6px">
          <button class="btn active" data-rm-view="all" type="button">两个数都看</button>
          <button class="btn" data-rm-view="p1" type="button">遮住乙（只看甲）</button>
          <button class="btn" data-rm-view="p2" type="button">遮住甲（只看乙）</button>
        </div>
        <div class="mx-wrap" id="rm-table-box"></div>
      </div>
      <div class="controls">
        <div class="btn-row">
          <button class="btn primary" id="rm-new-q" type="button">随机出一道读数题</button>
          <button class="btn" id="rm-ask-p1" type="button">专练问甲的收益</button>
          <button class="btn" id="rm-ask-p2" type="button">专练问乙的收益</button>
        </div>
        <div class="quiz-card" id="rm-quiz-box">
          <p class="w-explain" style="margin:0">点上面的「随机出一道读数题」，系统会框出矩阵中的一格，考你数是谁的。</p>
        </div>
      </div>
    </div>
  </div>
</div>
'''

WIDGETS["dominant"] = '''
<div class="widget" id="w-dominant">
  <div class="widget-head">
    <div class="widget-title"><span class="w-badge">交互 3</span>严格占优检验器：改一个数字，看占优何时消失</div>
    <span class="tag tag-blue">可编辑数字 + 实时柱状图</span>
  </div>
  <div class="widget-body">
    <div class="btn-row" style="margin-bottom:10px">
      <button class="btn primary" data-dm-preset="prison" type="button">教材刑期版（囚徒困境）</button>
      <button class="btn" data-dm-preset="ab" type="button">作业题 A（合作/背叛）</button>
      <button class="btn" data-dm-preset="coord" type="button">对称协调博弈</button>
      <button class="btn" data-dm-preset="none" type="button">双方都没占优的例子</button>
    </div>
    <div class="w-grid">
      <div>
        <div class="btn-row" style="justify-content:center;margin-bottom:4px">
          <button class="btn active" data-dm-mask="none" type="button">完整双数</button>
          <button class="btn" data-dm-mask="p1" type="button">遮住对方收益（替甲算）</button>
          <button class="btn" data-dm-mask="p2" type="button">遮住对方收益（替乙算）</button>
        </div>
        <div class="mx-wrap" id="dm-matrix-box"></div>
        <div class="svg-box" style="margin-top:8px">
          <svg id="dm-svg" viewBox="0 0 520 270" role="img" aria-label="战略收益柱状对比图"></svg>
          <div class="svg-note" id="dm-chart-title">柱状图对比甲的两行收益：每一组都是「更高者」更好</div>
        </div>
      </div>
      <div class="controls">
        <div class="btn-row">
          <button class="btn active" data-dm-player="0" type="button">分析甲（行玩家）</button>
          <button class="btn" data-dm-player="1" type="button">分析乙（列玩家）</button>
        </div>
        <div class="quiz-card" id="dm-ana" style="margin-top:4px"></div>
        <ul class="cmp-list" id="dm-cmp"></ul>
        <div class="w-explain">试着把甲「招供」在乙沉默那格的收益从 0 改成 −3（小于沉默的 −1）：两列不再全赢，严格占优立刻消失。</div>
      </div>
    </div>
  </div>
</div>
''' + fig_details("图 1-1：严格占优柱状对比静态原图", [("fig_l1_dominant.png", "图 1-1：严格占优 —— 不管乙选沉默还是招供，蓝色柱（招供）都高于灰色柱（沉默）")])

WIDGETS["elim"] = '''
<div class="widget" id="w-elim">
  <div class="widget-head">
    <div class="widget-title"><span class="w-badge">交互 4</span>重复剔除实验室：亲手删，删错立刻告诉你哪一格不服</div>
    <span class="tag tag-green">纯战略严格劣 · 防错反馈</span>
  </div>
  <div class="widget-body">
    <div class="btn-row" style="margin-bottom:10px">
      <button class="btn primary" data-el-preset="demo" type="button">完整演示矩阵（U/M/D × L/C/R）</button>
      <button class="btn" data-el-preset="hwb" type="button">作业题 B 矩阵（T/M/B × L/C/R）</button>
    </div>
    <div class="w-grid">
      <div>
        <p class="w-explain" style="margin:0 0 4px"><b>玩法 A（推荐先玩）：</b>直接点击下面矩阵的<b>行名或列名</b>试着删它——系统会检查它是否「严格劣」，删对了就划掉，删错了给出反例格子。</p>
        <div class="mx-wrap" id="el-matrix-box"></div>
        <div class="hist-chips" id="el-deleted-chips"></div>
      </div>
      <div class="controls">
        <div style="font-size:13.5px;font-weight:600;color:#475569">玩法 B（比一比再删）：选两个战略逐格对比</div>
        <div class="ctrl-row">
          <label for="el-player">谁比较</label>
          <select id="el-player" style="flex:1;padding:6px;border-radius:8px;border:1px solid #cbd5e1;font-family:inherit">
            <option value="0">甲（行玩家，比左数）</option>
            <option value="1">乙（列玩家，比右数）</option>
          </select>
        </div>
        <div class="ctrl-row">
          <label for="el-a">战略 A</label>
          <select id="el-a" style="flex:1;padding:6px;border-radius:8px;border:1px solid #cbd5e1"></select>
        </div>
        <div class="ctrl-row">
          <label for="el-b">战略 B</label>
          <select id="el-b" style="flex:1;padding:6px;border-radius:8px;border:1px solid #cbd5e1"></select>
        </div>
        <div class="btn-row">
          <button class="btn" id="el-compare" type="button">逐格比较 A 与 B</button>
          <button class="btn primary" id="el-find" type="button">帮我找一步能删的</button>
        </div>
        <div class="btn-row">
          <button class="btn orange" id="el-apply" type="button" disabled>删除这一步</button>
          <button class="btn" id="el-auto" type="button">自动连续剔除</button>
        </div>
        <div class="btn-row">
          <button class="btn" id="el-undo" type="button">↩ 撤销一步</button>
          <button class="btn" id="el-reset" type="button">重置矩阵</button>
        </div>
      </div>
    </div>
    <div class="quiz-card" id="el-detail" style="margin-top:12px">
      <p class="w-explain" style="margin:0">提示：判断严格劣必须<b>每一格都更差</b>（等于也不行！）。任何一格反过来或打平，都不能删。</p>
    </div>
    <div id="el-cmp-wrap"><ul class="cmp-list" id="el-cmp"></ul></div>
    <div class="readouts">
      <div class="stat blue"><div class="k">剩余行数</div><div class="v" id="el-nr">3</div></div>
      <div class="stat orange"><div class="k">剩余列数</div><div class="v" id="el-nc">3</div></div>
      <div class="stat green"><div class="k">已删战略数</div><div class="v" id="el-ndel">0</div></div>
    </div>
    <div class="verdict" id="el-verdict"></div>
  </div>
</div>
''' + fig_details("图 1-2：重复剔除严格劣战略四步过程静态原图", [("fig_l1_elimination.png", "图 1-2：重复剔除严格劣战略 —— 红色是删掉的，绿色是最后留下的 (U, L)（注：原图把第3步两行合并画了，交互版一次删一行，最终都收敛到 U 和 L）")])

# 作业卡片（含折叠答案）
WIDGETS["homework"] = '''
<div class="exercise-card">
  <h4>题 A 答案与解析</h4>
  <details class="answer"><summary>查看题 A 答案（谁有严格占优战略？）</summary>
    <div class="answer-body">
      <p><b>答案：甲和乙都有严格占优战略，都是「背叛」。</b></p>
      <p>站在甲的位置，只看每格<b>左数</b>：乙选合作时，背叛 5 &gt; 合作 3 ✓；乙选背叛时，背叛 1 &gt; 合作 0 ✓。两列全赢 → 甲的「背叛」严格占优。</p>
      <p>站在乙的位置，只看每格<b>右数</b>：甲选合作时，背叛 5 &gt; 合作 3 ✓；甲选背叛时，背叛 1 &gt; 合作 0 ✓。两列全赢 → 乙的「背叛」也严格占优。</p>
      <p>于是双方都选背叛，落到右下格 <b>(1, 1)</b>。明明都合作能得 (3, 3)，结果各自理性却拿了 1 分——这就是第 4 节说的「个体理性导致集体糟糕」，跟囚徒困境是同一个结构（只是把「判刑年数取负」写成了正收益分）。</p>
      <button class="btn open-dm-ab" type="button">去交互 3 里看到这个矩阵的对比柱</button>
    </div>
  </details>
</div>
<div class="exercise-card">
  <h4>题 B 答案与解析（教材习题 1.2）</h4>
  <details class="answer"><summary>查看题 B 完整逐步比较过程</summary>
    <div class="answer-body">
      <p><b>最终答案：① 按顺序只能删「B 行 → C 列」；② 最后剩下 2×2 四格（T, M 两行 × L, R 两列），删不动了。</b></p>
      <ol>
        <li><b>第 1 步：删 B 行（甲比左数）。</b>最初只有 B 严格劣：拿 B 和 T 比——L 列 B=1 &lt; T=2 ✓，C 列 B=0 &lt; T=1 ✓，R 列 B=3 &lt; T=4 ✓，三格全差！M 行不行（L 列 M=3 &gt; T=2）。列玩家这边最初谁都删不掉（例如 C 和 R 比，到 B 行 C=2 &gt; R=0 就翻车）。所以第 1 步只能<b>删 B 行</b>。</li>
        <li><b>第 2 步：删 C 列（乙比右数）。</b>B 删掉后只剩 T、M 两行。此时比较 C 列和 R 列：T 行 C=1 &lt; R=2 ✓，M 行 C=2 &lt; R=3 ✓——刚才拖后腿的 B 行没了，C 两格都劣于 R！于是<b>删 C 列</b>。（行这边 T 与 M 仍比不出：L 列 T=2 &lt; M=3，R 列 T=4 &gt; M=2。）</li>
        <li><b>第 3 步：检查剩下的 T/M × L/R，彻底卡住。</b>甲：T 行收益 (2, 4)，M 行收益 (3, 2)，L 列 T 小、R 列 T 大，互不占优也不劣；乙：L 列收益 (0, 4)，R 列收益 (2, 3)，T 行 L 小、M 行 L 大，也互不占优也不劣。</li>
      </ol>
      <p><b>剩下的是哪 4 格：</b>(T, L) = 2/0、(T, R) = 4/2、(M, L) = 3/4、(M, R) = 2/3。重复剔除到这里「停住」给不出唯一答案，要靠下一课的<b>纳什均衡</b>接着筛（预告一下：这 4 格里有两个纳什均衡，先别急着对号，第 2 课揭晓）。</p>
      <button class="btn primary open-el-hwb" type="button">在交互 4 实验室里亲手删一遍题 B →</button>
    </div>
  </details>
</div>
'''
