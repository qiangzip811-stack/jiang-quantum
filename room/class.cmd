@echo off
setlocal
where python.exe >nul 2>nul
if errorlevel 1 goto try_py
python.exe -B -X utf8 -c "import sys; sys.exit(sys.version_info[:2] < (3,10))" >nul 2>nul
if errorlevel 1 goto try_py
python.exe -B -X utf8 "%~dp0server.py" --choose-lan --port 0
goto done
:try_py
where py.exe >nul 2>nul
if errorlevel 1 goto failed
py.exe -3 -B -X utf8 -c "import sys; sys.exit(sys.version_info[:2] < (3,10))" >nul 2>nul
if errorlevel 1 goto failed
py.exe -3 -B -X utf8 "%~dp0server.py" --choose-lan --port 0
goto done
:failed
echo Python 3.10 or newer is needed for a live classroom.
echo Open classroom.html from the parent folder for offline voting.
pause
exit /b 1
:done
if errorlevel 1 pause
endlocal
