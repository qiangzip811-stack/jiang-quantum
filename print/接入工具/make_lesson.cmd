@echo off
setlocal
python.exe -B -X utf8 -c "import sys;sys.exit(sys.version_info<(3,10))" >nul 2>nul
if errorlevel 1 goto trypy
python.exe -B -X utf8 "%~dp0lesson_file.py"
goto done
:trypy
py.exe -3 -B -X utf8 -c "import sys;sys.exit(sys.version_info<(3,10))" >nul 2>nul
if errorlevel 1 goto error
py.exe -3 -B -X utf8 "%~dp0lesson_file.py"
goto done
:error
echo Python 3.10 or newer is needed to build an optional single-file lesson.
:done
pause
endlocal
