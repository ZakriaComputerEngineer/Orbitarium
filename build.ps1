# Run in Windows PowerShell or PowerShell 7 on Windows x64.
$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot
$fw = "$env:windir\Microsoft.NET\Framework64\v4.0.30319"
$md = "$env:windir\System32\WinMetadata"
$version = '1.0.2903.40'
$hash = 'EF128016DD1E51C59178C827ED5B8AA3322C57AFA8675D930F8109505542AD74'
$archive = Join-Path $PSScriptRoot "webview2-$version.zip"
if (!(Test-Path -LiteralPath $archive)) {
    Invoke-WebRequest "https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/$version/microsoft.web.webview2.$version.nupkg" -UseBasicParsing -OutFile $archive
}
if ((Get-FileHash -LiteralPath $archive).Hash -ne $hash) { throw 'WebView2 SDK checksum mismatch' }
if (Test-Path -LiteralPath dist) { throw 'Use a clean build directory. Rename the existing dist folder first.' }
Expand-Archive -LiteralPath $archive -DestinationPath sdk -Force
node build.cjs
if ($LASTEXITCODE -ne 0) { throw 'Asset build failed' }
Copy-Item -LiteralPath 'sdk/lib/net462/Microsoft.Web.WebView2.Core.dll','sdk/lib/net462/Microsoft.Web.WebView2.WinForms.dll','sdk/runtimes/win-x64/native/WebView2Loader.dll' -Destination dist
$references = @(
    'dist\Microsoft.Web.WebView2.Core.dll'
    'dist\Microsoft.Web.WebView2.WinForms.dll'
    "$fw\System.Runtime.WindowsRuntime.dll"
    "$fw\System.Runtime.dll"
    "$md\Windows.Foundation.winmd"
    "$md\Windows.System.winmd"
    "$md\Windows.Storage.winmd"
) | ForEach-Object { "/reference:$_" }
& "$fw\csc.exe" /nologo /target:winexe /platform:x64 /codepage:65001 /out:dist\Orbitarium.exe /win32icon:src\Orbit.ico @references src\DesktopHost.cs
if ($LASTEXITCODE -ne 0) { throw 'Windows host compilation failed' }
Write-Output 'Ready. Open dist\Orbitarium.exe'

