@echo off
chcp 65001 >nul
title Natal Imobiliario - Instalador
echo.
echo  Natal Imobiliario - instalando ou atualizando...
echo.
set "ORIGEM=%~dp0Natal-Imobiliario"
powershell -NoProfile -ExecutionPolicy Bypass -Command "$ErrorActionPreference='Stop';" ^
 "$raiz=Join-Path $env:LOCALAPPDATA 'Programs\NatalImobiliario'; $jogo=Join-Path $raiz 'Atual'; $origem=$env:ORIGEM;" ^
 "if(Get-Process -Name 'Natal-Imobiliario' -ErrorAction SilentlyContinue){Write-Host ' Feche o jogo antes de instalar e rode de novo.' -ForegroundColor Yellow; exit 1};" ^
 "$tmp=$null; if(-not (Test-Path (Join-Path $origem 'Natal-Imobiliario.exe'))){" ^
 "  $tmp=Join-Path $env:TEMP ('natal-'+[guid]::NewGuid()); New-Item -ItemType Directory -Force $tmp | Out-Null; $zip=Join-Path $tmp 'natal.zip';" ^
 "  Write-Host ' Baixando o jogo (cerca de 50 MB)...'; [Net.ServicePointManager]::SecurityProtocol='Tls12'; $ProgressPreference='SilentlyContinue';" ^
 "  Invoke-WebRequest -Uri 'https://github.com/vctg1/natal-imobiliario/archive/refs/heads/main.zip' -OutFile $zip -UseBasicParsing;" ^
 "  Expand-Archive -Path $zip -DestinationPath $tmp -Force; $origem=Join-Path $tmp 'natal-imobiliario-main\Natal-Imobiliario'};" ^
 "if(-not (Test-Path (Join-Path $origem 'Natal-Imobiliario.exe'))){Write-Host ' Nao encontrei os arquivos do jogo.' -ForegroundColor Red; exit 1};" ^
 "if(Test-Path $jogo){$v=Join-Path $raiz ('versoes\anterior-'+(Get-Date -Format 'yyyyMMdd-HHmmss')); New-Item -ItemType Directory -Force (Split-Path $v) | Out-Null; Move-Item $jogo $v};" ^
 "Write-Host ' Instalando...'; New-Item -ItemType Directory -Force $jogo | Out-Null; Copy-Item -Path (Join-Path $origem '*') -Destination $jogo -Recurse -Force;" ^
 "if($tmp){Remove-Item $tmp -Recurse -Force};" ^
 "$exe=Join-Path $jogo 'Natal-Imobiliario.exe'; $desk=[Environment]::GetFolderPath('Desktop'); $sh=New-Object -ComObject WScript.Shell;" ^
 "$l=$sh.CreateShortcut((Join-Path $desk 'Natal Imobiliario.lnk')); $l.TargetPath=$exe; $l.WorkingDirectory=$jogo; $l.IconLocation=$exe; $l.Save();" ^
 "Write-Host ''; Write-Host ' Pronto! Abra pelo atalho Natal Imobiliario na Area de Trabalho.' -ForegroundColor Green"
echo.
echo  Na primeira vez que abrir, o Windows pode pedir para permitir a rede:
echo  clique em Permitir para os celulares conseguirem entrar na sala.
echo.
pause
