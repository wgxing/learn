#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""构建第 4 课交互网页：python scripts/build_lesson4.py"""
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
sys.path.insert(0, str(ROOT / "scripts" / "lesson4"))

from common_md import md_to_html, build_checklist, split_sections, render_shell, inline  # noqa: E402
from common_js import BASE_JS  # noqa: E402
import json
from glossary_data import GLOSSARIES
from glossary_js import GLOSSARY_JS
from widgets_l4 import WIDGETS  # noqa: E402

SEC_IDS = [
    ("零、", "sec-00"),
    ("一、", "sec-01"),
    ("二、", "sec-02"),
    ("三、", "sec-03"),
    ("四、", "sec-04"),
    ("五、", "sec-05"),
    ("六、", "sec-06"),
    ("七、", "sec-07"),
    ("八、", "sec-08"),
    ("九、", "sec-09"),
    ("十、", "sec-10"),
    ("附：", "sec-appendix"),
]

NOTE_BR = '<p class="w-explain" style="font-size:12.5px">注：原稿本节开头「q&lt;0.5 → 我猜左 p=1」的文字曾写反；按矩阵「同向甲赢」，对方多猜右（q&lt;0.5）时我该选右即 p=0。源文件已同步勘误。</p>'


def main():
    src = (ROOT / "src" / "lesson-04-existence.md").read_text(encoding="utf-8")
    sections = split_sections(src)
    toc_items, content = [], []
    inject = {
        "sec-01": WIDGETS["coinbrute"],
        "sec-02": WIDGETS["expected"],
        "sec-03": WIDGETS["brcurve"],
        "sec-04": WIDGETS["fixed"],
        "sec-05": WIDGETS["convex"],
        "sec-06": WIDGETS["auction"],
        "sec-07": WIDGETS["threecases"],
        "sec-10": WIDGETS["next_lesson_link"],
    }
    for title, body in sections:
        sid = next(s for p, s in SEC_IDS if title.startswith(p))
        toc_items.append(f'<a href="#{sid}">{title}</a>')
        if sid == "sec-09":
            inner = build_checklist(body)
        elif sid == "sec-appendix":
            inner = (
                '<div class="cheat-wrap"><button class="btn copy-btn" id="copyCheat" type="button">复制核心概念</button>'
                f'<div id="cheatText">{md_to_html(body)}</div></div>'
            )
        else:
            inner = md_to_html(body)
            if sid == "sec-03":
                inner = inner.replace('<p>画出来是一个<strong>阶梯形</strong>：</p>', NOTE_BR + '<p>画出来是一个<strong>阶梯形</strong>：</p>')
        inner += "\n" + inject.get(sid, "")
        content.append(f'<section class="lesson-sec" id="{sid}">\n<h2>{inline(title)}</h2>\n{inner}\n</section>')

    l4js = (ROOT / "scripts" / "lesson4" / "lesson4.js").read_text(encoding="utf-8")
    js = "(function () {\n\"use strict\";\n" + BASE_JS + "\n" + l4js + """
initCoinBrute();
initExpected();
initBrCurve();
initFixedPoint();
initConvex();
initAuction();
initThreeCases();
initChrome();
(function bindCheat() {
  const btn = document.getElementById("copyCheat");
  if (!btn) return;
  btn.addEventListener("click", () => {
    const txt = document.getElementById("cheatText").innerText;
    const done = () => { btn.textContent = "已复制 ✓"; setTimeout(() => (btn.textContent = "复制核心概念"), 1500); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, done);
    else done();
  });
})();
})();
"""

    hero = {
        "kicker": "Gibbons · 第 1.3.B 节",
        "side_title": "第 4 课<br>均衡的存在性",
        "title": "均衡的存在性：为什么一定有混合战略纳什均衡",
        "sub": "纯战略找不到答案，随机化之后为什么必有解？用 45° 线、阶梯线和「把前提弄坏」亲手看清不动点定理。",
        "guide": "<span><b>读法建议：</b>教材对这一节只要求理解直觉、不要求背证明。每个沙盘都可以先玩图，特别推荐交互 4 里「弄坏连续性 / 封闭性」两个按钮。</span>",
        "tags": [("tag tag-blue", "第 4 课"), ("tag", "1.3.B 存在性定理"), ("tag tag-green", "7 个交互沙盘"), ("tag tag-amber", "离线可用")],
        "src_link": "../src/lesson-04-existence.md",
        "src_rel": "src/lesson-04-existence.md",
        "out_name": "lesson-04-existence.html",
        "pager_items": [
            '<a class="pager-item disabled">← 上一课：第 3 课 混合战略（待迁移）</a>',
            '<a class="pager-item" href="lesson-05-cournot.html">下一课已上线：第 5 课 古诺模型 →</a>',
        ],
    }
    js += "\n" + GLOSSARY_JS + "\ninitGlossary(" + json.dumps(GLOSSARIES["lesson4"], ensure_ascii=False) + ");\n"
    render_shell(ROOT, "第 4 课：均衡的存在性（交互版）", toc_items, content, hero, "gt-lesson4-checklist", js)


if __name__ == "__main__":
    main()
