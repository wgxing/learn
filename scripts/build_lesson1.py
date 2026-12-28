#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""构建第 1 课交互网页：python scripts/build_lesson1.py"""
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
sys.path.insert(0, str(ROOT / "scripts" / "lesson1"))

from common_md import md_to_html, build_checklist, split_sections, render_shell, inline  # noqa: E402
from common_js import BASE_JS  # noqa: E402
import json
from glossary_data import GLOSSARIES
from glossary_js import GLOSSARY_JS
from widgets_l1 import WIDGETS  # noqa: E402

SEC_IDS = [
    ("一、", "sec-01"),
    ("二、", "sec-02"),
    ("三、", "sec-03"),
    ("四、", "sec-04"),
    ("五、", "sec-05"),
    ("六、", "sec-06"),
    ("七、", "sec-07"),
    ("八、", "sec-08"),
]


def main():
    src = (ROOT / "src" / "lesson-01-normal-form.md").read_text(encoding="utf-8")
    sections = split_sections(src)
    toc_items, content = [], []
    inject = {
        "sec-01": WIDGETS["quiz1"],
        "sec-03": WIDGETS["readmx"],
        "sec-04": WIDGETS["dominant"],
        "sec-05": WIDGETS["elim"],
    }
    for title, body in sections:
        sid = next(s for p, s in SEC_IDS if title.startswith(p))
        toc_items.append(f'<a href="#{sid}">{title}</a>')
        if sid == "sec-06":
            inner = md_to_html(body) + "\n" + WIDGETS["homework"]
        elif sid == "sec-07":
            inner = build_checklist(body)
        else:
            inner = md_to_html(body)
        inner += "\n" + inject.get(sid, "")
        content.append(f'<section class="lesson-sec" id="{sid}">\n<h2>{inline(title)}</h2>\n{inner}\n</section>')

    l1js = (ROOT / "scripts" / "lesson1" / "lesson1.js").read_text(encoding="utf-8")
    js = "(function () {\n\"use strict\";\n" + BASE_JS + "\n" + l1js + """
initGameQuiz();
initReadMx();
initDominant();
initElimLab();
initChrome();
})();
"""

    hero = {
        "kicker": "Gibbons · 1.1.A – 1.1.B",
        "side_title": "第 1 课<br>标准式与重复剔除劣战略",
        "title": "标准式与重复剔除劣战略",
        "sub": "怎么把一场博弈写进 2×2 表格？为什么「删着删着」答案自己冒出来了？",
        "guide": "<span><b>读法建议：</b>先玩交互 1 认清什么是博弈，再到交互 4 亲手点表头「试删」——删错了它会当场举出反例。</span>",
        "tags": [("tag tag-blue", "第 1 课"), ("tag", "1.1 标准式与严格劣"), ("tag tag-green", "4 个交互沙盘"), ("tag tag-amber", "离线可用")],
        "src_link": "../src/lesson-01-normal-form.md",
        "src_rel": "src/lesson-01-normal-form.md",
        "out_name": "lesson-01-normal-form.html",
        "pager_items": [
            '<a class="pager-item" href="../index.html">← 返回课程目录首页</a>',
            '<a class="pager-item" href="#sec-08">下一课预告：纳什均衡 →</a>',
        ],
    }
    js += "\n" + GLOSSARY_JS + "\ninitGlossary(" + json.dumps(GLOSSARIES["lesson1"], ensure_ascii=False) + ");\n"
    render_shell(ROOT, "第 1 课：标准式与重复剔除劣战略（交互版）", toc_items, content, hero, "gt-lesson1-checklist", js)


if __name__ == "__main__":
    main()
