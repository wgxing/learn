#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""把 src/lesson-05-cournot.md 构建成交互式单文件网页 lessons/lesson-05-cournot.html。

用法（在仓库任意目录运行均可）：
    python scripts/build_lesson5.py
"""
from pathlib import Path
import html
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts" / "lesson5"))
import json
from glossary_data import GLOSSARIES
from glossary_js import GLOSSARY_JS

from widgets import WIDGETS  # noqa: E402

SRC = ROOT / "src" / "lesson-05-cournot.md"
OUT = ROOT / "lessons" / "lesson-05-cournot.html"
TPL_DIR = ROOT / "scripts" / "lesson5"

SECTION_MAP = [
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
    ("十一、", "sec-11"),
    ("十二、", "sec-12"),
    ("十三、", "sec-13"),
    ("附：", "sec-appendix"),
]

SUB_MAP = {
    "q1*": "q<sub>1</sub>*", "q2*": "q<sub>2</sub>*",
    "q1": "q<sub>1</sub>", "q2": "q<sub>2</sub>",
    "π1": "π<sub>1</sub>", "π2": "π<sub>2</sub>",
    "c1": "c<sub>1</sub>", "c2": "c<sub>2</sub>",
    "Q_m": "Q<sub>m</sub>", "P_m": "P<sub>m</sub>", "π_m": "π<sub>m</sub>",
    "q_m": "q<sub>m</sub>", "q_i": "q<sub>i</sub>", "q_j": "q<sub>j</sub>",
    "c_i": "c<sub>i</sub>", "π_i": "π<sub>i</sub>", "C_i": "C<sub>i</sub>",
    "R1": "R<sub>1</sub>", "R2": "R<sub>2</sub>",
}
SUB_RE = re.compile(r"(?<![\w<])(q1\*|q2\*|q1|q2|π1|π2|c1|c2|Q_m|P_m|π_m|q_m|q_i|q_j|c_i|π_i|C_i|R1|R2)(?![\w>])")


def add_sub(text: str) -> str:
    return SUB_RE.sub(lambda m: SUB_MAP[m.group(1)], text)


def inline(text: str) -> str:
    s = html.escape(text, quote=False)
    codes = []

    def stash_code(m):
        codes.append(m.group(1))
        return f"\x00{len(codes) - 1}\x00"

    s = re.sub(r"`([^`]+)`", stash_code, s)
    s = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", s)
    s = add_sub(s)
    for i, c in enumerate(codes):
        s = s.replace(f"\x00{i}\x00", f"<code>{add_sub(c)}</code>")
    return s


def formula_html(block: list[str], core=False) -> str:
    body = add_sub(html.escape("\n".join(block), quote=False))
    cls = "formula core" if core else "formula"
    return f'<div class="{cls}">{body}</div>'


CORE_HINTS = ("R1(q2) =", "R2(q1) =", "π_i(q_i, q_j)", "q1* = q2*", "q1* = (a − c)/3")


def md_to_html(md: str, drop_figures=True) -> str:
    lines = md.splitlines()
    out = []
    i = 0
    n = len(lines)
    while i < n:
        line = lines[i]
        stripped = line.strip()
        if not stripped:
            i += 1
            continue

        if drop_figures and (stripped.startswith("![") or stripped.startswith("▲ **图 5-")):
            i += 1
            continue

        if stripped.startswith("```"):
            block = []
            i += 1
            while i < n and not lines[i].strip().startswith("```"):
                block.append(lines[i])
                i += 1
            i += 1
            txt = "\n".join(block)
            core = any(h in txt for h in CORE_HINTS)
            out.append(formula_html(block, core=core))
            continue

        if stripped.startswith("### "):
            out.append(f"<h3>{inline(stripped[4:])}</h3>")
            i += 1
            continue

        if stripped.startswith("> "):
            q = []
            while i < n and lines[i].strip().startswith(">"):
                t = lines[i].strip().lstrip(">").strip()
                q.append(inline(t) if t else "")
                i += 1
            inner = "<br>".join(q)
            out.append(f"<blockquote>{inner}</blockquote>")
            continue

        if stripped.startswith("|"):
            rows = []
            while i < n and lines[i].strip().startswith("|"):
                row = [c.strip() for c in lines[i].strip().strip("|").split("|")]
                if not all(re.fullmatch(r":?-{3,}:?", c) for c in row):
                    rows.append(row)
                i += 1
            if rows:
                th = "".join(f"<th>{inline(c)}</th>" for c in rows[0])
                body_rows = "".join(
                    "<tr>" + "".join(f"<td>{inline(c)}</td>" for c in r) + "</tr>"
                    for r in rows[1:]
                )
                out.append(f"<table><thead><tr>{th}</tr></thead><tbody>{body_rows}</tbody></table>")
            continue

        if re.match(r"^-\s+", stripped):
            items = []
            while i < n and re.match(r"^\s*-\s+", lines[i]):
                t = re.sub(r"^\s*-\s+", "", lines[i])
                items.append(f"<li>{inline(t)}</li>")
                i += 1
            out.append("<ul>" + "".join(items) + "</ul>")
            continue

        if re.match(r"^\d+\.\s+", stripped):
            items = []
            while i < n and re.match(r"^\d+\.\s+", lines[i].strip()):
                t = re.sub(r"^\d+\.\s+", "", lines[i].strip())
                items.append(f"<li>{inline(t)}</li>")
                i += 1
            out.append("<ol>" + "".join(items) + "</ol>")
            continue

        out.append(f"<p>{inline(stripped)}</p>")
        i += 1
    return "\n".join(out)


def split_sections(src: str):
    secs = []
    cur_title, cur_lines = None, []
    for line in src.splitlines():
        if line.startswith("## "):
            if cur_title is not None:
                secs.append((cur_title, "\n".join(cur_lines)))
            cur_title, cur_lines = line[3:].strip(), []
        else:
            cur_lines.append(line)
    if cur_title is not None:
        secs.append((cur_title, "\n".join(cur_lines)))
    return secs


def sec_id(title: str) -> str:
    for prefix, sid in SECTION_MAP:
        if title.startswith(prefix):
            return sid
    raise ValueError(f"未知章节：{title}")


def build_checklist(sec_md: str) -> str:
    items = []
    for line in sec_md.splitlines():
        m = re.match(r"^-\s+(.*)", line.strip())
        if m:
            items.append(f'<li><label><input type="checkbox"><span>{inline(m.group(1))}</span></label></li>')
    intro = '<p class="w-explain">勾选会自动保存在这台设备的浏览器里（localStorage），下次打开进度还在。</p>'
    bar = (
        '<div class="check-progress"><span id="checkCount">已完成 0 / 7</span>'
        '<div class="mini-bar"><i id="checkBar"></i></div>'
        '<button class="btn" id="checkReset" type="button">重置勾选</button></div>'
    )
    return intro + bar + '<ul class="check-list">' + "".join(items) + "</ul>"


def build_exercises(sec_md: str) -> str:
    pre, ans = sec_md.split("### 答案", 1)
    pre_blocks = re.split(r"\*\*练习\s*(\d)（[^*]+）\*\*", pre)
    ans_blocks = re.split(r"\*\*练习\s*(\d)\*\*", ans)
    # pre_blocks: ['', '1', body1, '2', body2, '3', body3]
    titles = {}
    for m in re.finditer(r"\*\*(练习\s*\d（[^*]+）)\*\*", pre):
        titles[m.group(1)[3:].strip()] = m.group(1)
    p_map = {pre_blocks[i]: pre_blocks[i + 1].strip() for i in range(1, len(pre_blocks), 2)}
    a_map = {ans_blocks[i]: ans_blocks[i + 1].strip() for i in range(1, len(ans_blocks), 2)}

    out = []
    labels = {"1": "练习 1（基础：套用 a=10,c=1 的公式）", "2": "练习 2（推导：成本不对称）", "3": "练习 3（概念：均衡能不能直接预测现实）"}
    for num in ("1", "2", "3"):
        out.append(f'<div class="exercise-card"><h4>{labels[num]}</h4>')
        out.append(md_to_html(p_map[num]))
        out.append(
            '<details class="answer"><summary>查看答案与解析（建议先自己在纸上算一遍）</summary>'
            f'<div class="answer-body">{md_to_html(a_map[num])}</div></details></div>'
        )
    out.append(WIDGETS["asym"])
    return "\n".join(out)


def build_appendix(sec_md: str) -> str:
    m = re.search(r"```\n(.*?)\n```", sec_md, re.S)
    body = add_sub(html.escape(m.group(1), quote=False)) if m else ""
    tail = sec_md[m.end():].strip() if m else ""
    return (
        '<div class="cheat-wrap">'
        '<button class="btn copy-btn" id="copyCheat" type="button">复制速查表</button>'
        f'<div class="formula core" id="cheatText">{body}</div></div>'
        + md_to_html(tail)
    )


def main():
    src = SRC.read_text(encoding="utf-8")
    sections = split_sections(src)
    toc_items = []
    content_parts = []
    for title, body in sections:
        sid = sec_id(title)
        toc_items.append(f'<a href="#{sid}">{html.escape(title)}</a>')
        if sid == "sec-11":
            inner = build_checklist(body)
        elif sid == "sec-12":
            inner = build_exercises(body)
        elif sid == "sec-appendix":
            inner = build_appendix(body)
        else:
            inner = md_to_html(body)
        extra = {
            "sec-01": "demand",
            "sec-03": "parabola",
            "sec-04": "reaction",
            "sec-06": "cartel",
            "sec-07": "nfirms",
            "sec-08": "elimination",
        }.get(sid)
        if extra:
            inner += "\n" + WIDGETS[extra]
        content_parts.append(f'<section class="lesson-sec" id="{sid}">\n<h2>{inline(title)}</h2>\n{inner}\n</section>')

    shell = (TPL_DIR / "shell.html").read_text(encoding="utf-8")
    css = (TPL_DIR / "style.css").read_text(encoding="utf-8")
    js = (TPL_DIR / "lesson5.js").read_text(encoding="utf-8")
    js += "\n" + GLOSSARY_JS + "\ninitGlossary(" + json.dumps(GLOSSARIES["lesson5"], ensure_ascii=False) + ");\n"
    page = (
        shell.replace("{{TITLE}}", "第 5 课：古诺的双头垄断模型（交互版）")
        .replace("{{CSS}}", css)
        .replace("{{TOC}}", "\n      ".join(toc_items))
        .replace("{{CONTENT}}", "\n\n".join(content_parts))
        .replace("{{KICKER}}", "Gibbons · 第 1.2.A 节")
        .replace("{{SIDE_TITLE}}", "第 5 课<br>古诺的双头垄断模型")
        .replace("{{HERO_TAGS}}", '<span class="tag tag-blue">第 5 课</span><span class="tag">1.2.A 古诺模型</span><span class="tag tag-green">7 个交互沙盘</span><span class="tag tag-amber">离线可用</span>')
        .replace("{{HERO_TITLE}}", "古诺的双头垄断模型")
        .replace("{{HERO_SUB}}", "两家企业卖一模一样的产品，各自决定生产多少——为什么它们不会合谋吃独食，也不会打到零利润？")
        .replace("{{HERO_GUIDE}}", "<span><b>读法建议：</b>每个交互沙盘都可以直接拖滑块或点按钮，先玩图、再看公式。</span>")
        .replace("{{SRC_MD}}", "../src/lesson-05-cournot.md")
        .replace("{{PAGER}}", '<a class="pager-item" href="lesson-04-existence.html">← 上一课：第 4 课（均衡的存在性）</a><a class="pager-item" href="#sec-13">下一课预告：贝特兰德（价格竞争）→</a>')
        .replace("{{SRC_REL}}", "src/lesson-05-cournot.md")
        .replace("{{LESSON_KEY}}", "gt-lesson5-checklist")
        .replace("{{JS}}", js)
    )
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(page, encoding="utf-8")
    print(f"已生成：{OUT}（{OUT.stat().st_size / 1024:.1f} KB）")


if __name__ == "__main__":
    main()
