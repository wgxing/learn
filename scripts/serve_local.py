#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""本地静态预览服务器（默认端口 8791）。

不写访问日志到 stdout/stderr，保证后台无窗口静默运行、或管道关闭时都能正常响应。
用法：python scripts/serve_local.py
"""
import http.server
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PORT = 8791


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def main():
    handler = lambda *a, **kw: QuietHandler(*a, directory=str(ROOT), **kw)
    with http.server.ThreadingHTTPServer(("127.0.0.1", PORT), handler) as httpd:
        httpd.serve_forever()


if __name__ == "__main__":
    main()
