@echo off
title A Small World Cup - Multiplayer Server
cd /d "%~dp0"
start "" http://localhost:8080
node server.js
pause
