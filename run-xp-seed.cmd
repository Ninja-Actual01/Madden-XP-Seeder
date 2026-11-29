@echo off
set "NODE=%~dp0node.exe"
if not exist "%NODE%" set "NODE=node"
"%NODE%" "%~dp0xp-seed.mjs" %*
set "EXITCODE=%ERRORLEVEL%"
echo.
if %EXITCODE% EQU 0 (
  echo Done. Press any key to exit...
) else (
  echo Finished with an error. Press any key to exit...
)
pause >nul
exit /b %EXITCODE%
