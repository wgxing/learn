# -*- coding: utf-8 -*-
"""第 1、4 课共用的 Markdown → HTML 片段转换工具。

支持：标题、粗体、行内代码、引用、有序/无序列表、Markdown 表格、
代码块中的收益矩阵与对齐表格自动转为 HTML <table>。
"""
import html
import re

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


def split_cols(line: str):
    return [c for c in re.split(r"[\s　]{2,}", line.strip()) if c != ""]


def cell_html(cell: str) -> str:
    m = re.fullmatch(r"\s*([−+\-\d.]+)\s*/\s*([−+\-\d.]+)\s*", cell)
    if m:
        return f'<span class="pv1">{m.group(1)}</span> / <span class="pv2">{m.group(2)}</span>'
    return inline(cell)


def code_block_to_html(block: list[str]) -> str:
    non_empty = [ln for ln in block if ln.strip()]
    rows = []
    for ln in non_empty:
        if re.fullmatch(r"-{2,}(\s+-{2,})*", ln.strip()):
            continue
        rows.append(split_cols(ln))

    if len(rows) >= 2:
        lens = [len(r) for r in rows]
        if len(set(lens)) == 1 and lens[0] >= 2:
            # 每行等长：第一行第一格是角标，其余是列名
            hdr = rows[0]
            body = rows[1:]
            corner, cols = hdr[0], hdr[1:]
            is_payoff = any(re.fullmatch(r"\s*[−+\-\d.]+\s*/\s*[−+\-\d.]+\s*", c) for r in body for c in r)
            ths = f'<th class="mx-corner">{html.escape(corner)}</th>' + "".join(f"<th>{inline(c)}</th>" for c in cols)
            trs = "".join(
                "<tr><th>" + inline(r[0]) + "</th>" + "".join(f"<td>{cell_html(c)}</td>" for c in r[1:]) + "</tr>"
                for r in body
            )
            cls = ' class="payoff-static"' if is_payoff else ""
            return f"<table{cls}><thead><tr>{ths}</tr></thead><tbody>{trs}</tbody></table>"

        if lens[0] == lens[1] - 1 and all(n == lens[1] for n in lens[1:]) and lens[1] >= 3:
            # 收益矩阵：首行是列名（少一格），数据行带行名
            cols = rows[0]
            body = rows[1:]
            r0 = body[0][0]
            if "：" in r0 and "：" in cols[0]:
                corner = r0.split("：")[0] + "＼" + cols[0].split("：")[0]
            elif r0.startswith("我") and cols[0].startswith("对方"):
                corner = "我＼对方"
            else:
                corner = "行＼列"
            is_payoff = any(re.fullmatch(r"\s*[−+\-\d.]+\s*/\s*[−+\-\d.]+\s*", c) for r in body for c in r[1:])
            ths = f'<th class="mx-corner">{html.escape(corner)}</th>' + "".join(f"<th>{inline(c)}</th>" for c in cols)
            trs = "".join(
                "<tr><th>" + inline(r[0]) + "</th>" + "".join(f"<td>{cell_html(c)}</td>" for c in r[1:]) + "</tr>"
                for r in body
            )
            cls = ' class="payoff-static"' if is_payoff else ""
            return f"<table{cls}><thead><tr>{ths}</tr></thead><tbody>{trs}</tbody></table>"

    txt = "\n".join(block)
    return f'<div class="formula">{add_sub(html.escape(txt, quote=False))}</div>'


def md_to_html(md: str, drop_figures: bool = True) -> str:
    lines = md.splitlines()
    out = []
    i, n = 0, len(lines)
    while i < n:
        line = lines[i]
        s = line.strip()
        if not s:
            i += 1
            continue

        if drop_figures and (s.startswith("![") or s.startswith("▲ **图")):
            i += 1
            continue

        if s.startswith("```"):
            block = []
            i += 1
            while i < n and not lines[i].strip().startswith("```"):
                block.append(lines[i])
                i += 1
            i += 1
            out.append(code_block_to_html(block))
            continue

        if s.startswith("### "):
            out.append(f"<h3>{inline(s[4:])}</h3>")
            i += 1
            continue

        if s.startswith("> "):
            q = []
            while i < n and lines[i].strip().startswith(">"):
                t = lines[i].strip().lstrip(">").strip()
                q.append(inline(t) if t else "")
                i += 1
            out.append("<blockquote>" + "<br>".join(q) + "</blockquote>")
            continue

        if s.startswith("|"):
            rows = []
            while i < n and lines[i].strip().startswith("|"):
                row = [c.strip() for c in lines[i].strip().strip("|").split("|")]
                if not all(re.fullmatch(r":?-{3,}:?", c) for c in row):
                    rows.append(row)
                i += 1
            if rows:
                th = "".join(f"<th>{inline(c)}</th>" for c in rows[0])
                body_rows = "".join("<tr>" + "".join(f"<td>{cell_html(c)}</td>" for c in r) + "</tr>" for r in rows[1:])
                out.append(f"<table><thead><tr>{th}</tr></thead><tbody>{body_rows}</tbody></table>")
            continue

        if re.match(r"^-\s+", s):
            items = []
            while i < n and re.match(r"^\s*-\s+", lines[i]):
                t = re.sub(r"^\s*-\s+", "", lines[i])
                items.append(f"<li>{inline(t)}</li>")
                i += 1
            out.append("<ul>" + "".join(items) + "</ul>")
            continue

        if re.match(r"^\d+\.\s+", s):
            items = []
            while i < n and re.match(r"^\d+\.\s+", lines[i].strip()):
                t = re.sub(r"^\d+\.\s+", "", lines[i].strip())
                items.append(f"<li>{inline(t)}</li>")
                i += 1
            out.append("<ol>" + "".join(items) + "</ol>")
            continue

        out.append(f"<p>{inline(s)}</p>")
        i += 1
    return "\n".join(out)


def build_checklist(sec_md: str, initial_label: str = "") -> str:
    items = []
    for line in sec_md.splitlines():
        m = re.match(r"^-\s+(.*)", line.strip())
        if m:
            txt = re.sub(r"^\[[ xX]\]\s*", "", m.group(1))
            items.append(f'<li><label><input type="checkbox"><span>{inline(txt)}</span></label></li>')
    cnt = len(items)
    intro = '<p class="w-explain">勾选会自动保存在这台设备的浏览器里（localStorage），下次打开进度还在。</p>'
    bar = (
        f'<div class="check-progress"><span id="checkCount">{initial_label or f"已完成 0 / {cnt}"}</span>'
        '<div class="mini-bar"><i id="checkBar"></i></div>'
        '<button class="btn" id="checkReset" type="button">重置勾选</button></div>'
    )
    return intro + bar + '<ul class="check-list">' + "".join(items) + "</ul>"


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


def render_shell(root, title, toc_items, content, hero, lesson_key, js):
    tpl_dir = root / "scripts" / "lesson5"
    shell = (tpl_dir / "shell.html").read_text(encoding="utf-8")
    css = (tpl_dir / "style.css").read_text(encoding="utf-8")
    pager = "".join(hero.get("pager_items", []))
    hero_tags = "".join(f'<span class="{cls}">{t}</span>' for cls, t in hero["tags"])
    page = (
        shell.replace("{{TITLE}}", title)
        .replace("{{CSS}}", css)
        .replace("{{TOC}}", "\n      ".join(toc_items))
        .replace("{{CONTENT}}", "\n\n".join(content))
        .replace("{{KICKER}}", hero["kicker"])
        .replace("{{SIDE_TITLE}}", hero["side_title"])
        .replace("{{HERO_TAGS}}", hero_tags)
        .replace("{{HERO_TITLE}}", hero["title"])
        .replace("{{HERO_SUB}}", hero["sub"])
        .replace("{{HERO_GUIDE}}", hero["guide"])
        .replace("{{SRC_MD}}", hero["src_link"])
        .replace("{{PAGER}}", pager)
        .replace("{{SRC_REL}}", hero["src_rel"])
        .replace("{{LESSON_KEY}}", lesson_key)
        .replace("{{JS}}", js)
    )
    out = root / "lessons" / hero["out_name"]
    out.write_text(page, encoding="utf-8")
    print(f"已生成：{out}（{out.stat().st_size / 1024:.1f} KB）")
