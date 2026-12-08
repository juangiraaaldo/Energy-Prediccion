# Base de datos local de Energy-Prediccion (solo desarrollo).
#
# Usa los binarios de PostgreSQL ya instalados para levantar una instancia propia del
# proyecto en el puerto 5433, sin tocar el servidor PostgreSQL de Windows (puerto 5432)
# ni pedir la contraseña del usuario postgres.
#
#   .\scripts\base-local.ps1          -> crea la instancia la primera vez y la enciende
#   .\scripts\base-local.ps1 -Apagar  -> la apaga
#
# La primera vez genera un usuario "energy" con contraseña aleatoria y escribe
# DATABASE_URL en Backend/.env y ml_service/.env (ambos ignorados por git).
param([switch]$Apagar)

$ErrorActionPreference = 'Stop'
$bin = Get-ChildItem 'C:\Program Files\PostgreSQL' -Directory -ErrorAction SilentlyContinue |
  Sort-Object { [int]($_.Name -replace '\D', '') } -Descending |
  ForEach-Object { Join-Path $_.FullName 'bin' } | Where-Object { Test-Path (Join-Path $_ 'initdb.exe') } |
  Select-Object -First 1
if (-not $bin) { throw 'No encontré PostgreSQL en C:\Program Files\PostgreSQL. Instálalo primero.' }

$raiz = Split-Path $PSScriptRoot -Parent
# Fuera de OneDrive: la sincronización puede dañar los archivos de una base de datos.
$carpeta = Join-Path $env:LOCALAPPDATA 'energy-prediccion'
$datos = Join-Path $carpeta 'pgdata'
$log = Join-Path $carpeta 'postgres.log'
$puerto = 5433
$pgctl = Join-Path $bin 'pg_ctl.exe'

if ($Apagar) { & $pgctl stop -D $datos -m fast; return }

if (-not (Test-Path (Join-Path $datos 'PG_VERSION'))) {
  New-Item -ItemType Directory -Force $carpeta | Out-Null
  $clave = -join ((48..57) + (65..90) + (97..122) | Get-Random -Count 32 | ForEach-Object { [char]$_ })
  $archivoClave = Join-Path $carpeta 'clave.tmp'
  Set-Content -Path $archivoClave -Value $clave -NoNewline -Encoding ascii
  & (Join-Path $bin 'initdb.exe') -D $datos -U energy --pwfile=$archivoClave --auth=scram-sha-256 -E UTF8 --locale=C | Out-Null
  Remove-Item $archivoClave
  if ($LASTEXITCODE -ne 0) { throw 'initdb falló.' }

  $url = "postgresql://energy:$clave@localhost:$puerto/energy_prediccion"
  foreach ($env in 'Backend\.env', 'ml_service\.env') {
    $ruta = Join-Path $raiz $env
    $texto = if (Test-Path $ruta) { Get-Content $ruta -Raw } else { '' }
    if ($texto -match '(?m)^DATABASE_URL=') { $texto = $texto -replace '(?m)^DATABASE_URL=.*$', "DATABASE_URL=$url" }
    else { $texto = "DATABASE_URL=$url`r`n" + $texto }
    Set-Content -Path $ruta -Value $texto.TrimEnd() -Encoding utf8
  }
  Write-Host 'Instancia creada y DATABASE_URL escrita en Backend/.env y ml_service/.env.'
}

$listo = Join-Path $bin 'pg_isready.exe'
& $listo -h localhost -p $puerto -q
if ($LASTEXITCODE -ne 0) {
  Remove-Item (Join-Path $datos 'postmaster.pid') -ErrorAction SilentlyContinue
  # Proceso aparte y oculto: si comparte esta consola, la ventana queda colgada.
  Start-Process -FilePath $pgctl -WindowStyle Hidden `
    -ArgumentList @('start', '-D', "`"$datos`"", '-l', "`"$log`"", '-o', "`"-p $puerto`"")
  $intentos = 0
  do { Start-Sleep -Milliseconds 500; & $listo -h localhost -p $puerto -q; $intentos++ } while ($LASTEXITCODE -ne 0 -and $intentos -lt 40)
  if ($LASTEXITCODE -ne 0) { throw "No arrancó PostgreSQL. Revisa $log" }
}

# Crea la base del proyecto si todavía no existe.
$urlActual = ((Get-Content (Join-Path $raiz 'Backend\.env')) -match '^DATABASE_URL=')[0] -replace '^DATABASE_URL=', ''
$env:PGPASSWORD = [regex]::Match($urlActual, '//[^:]+:([^@]+)@').Groups[1].Value
$existe = & (Join-Path $bin 'psql.exe') -h localhost -p $puerto -U energy -d postgres -tAc "SELECT 1 FROM pg_database WHERE datname='energy_prediccion'"
if ($existe -ne '1') { & (Join-Path $bin 'createdb.exe') -h localhost -p $puerto -U energy energy_prediccion }
Remove-Item Env:PGPASSWORD

Write-Host "PostgreSQL del proyecto encendido en localhost:$puerto (base energy_prediccion)."
