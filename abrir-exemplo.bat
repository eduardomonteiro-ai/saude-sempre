@echo off
chcp 65001 >nul
title Saude Sempre
cd /d "%~dp0"
where python >nul 2>nul
if errorlevel 1 (
  echo O Python nao foi encontrado. Instale em https://www.python.org e tente de novo.
  pause
  exit /b 1
)
python servidor.py --exemplo
if errorlevel 1 pause
