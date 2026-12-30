@echo off
chcp 65001 >nul
cd /d "%~dp0"

rem 如果 8791 已经有服务在跑，直接打开浏览器，不重复启动
curl --noproxy "*" -s -o nul -w "%%{http_code}" http://127.0.0.1:8791/ 2>nul | findstr /b "200" >nul
if %errorlevel%==0 (
    start "" "http://127.0.0.1:8791/"
    exit /b 0
)

rem 独立最小化窗口运行本地服务器（关闭该窗口即可停止服务）
start "博弈论笔记本地服务(8791端口)" /min python "%~dp0scripts\serve_local.py"
timeout /t 1 /nobreak >nul
start "" "http://127.0.0.1:8791/"
