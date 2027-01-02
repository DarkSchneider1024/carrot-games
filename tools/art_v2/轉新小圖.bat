@echo off
chcp 65001 >nul
cd /d "%~dp0..\.."
python tools\art_v2\fit_art.py
pause
