param([string]$Installer)
$ErrorActionPreference = "Stop"
if ($env:GITHUB_ACTIONS -ne 'true' -or $env:RUNNER_OS -ne 'Windows') { throw 'Run on Windows CI only' }
# Exercise the actual vault implementation with a test-only target, no network or user key.
$probe = Join-Path $env:RUNNER_TEMP "VaultTest-$([guid]::NewGuid())"
New-Item -ItemType Directory -Path $probe | Out-Null
Copy-Item src-tauri/src/neo_ai/vault.rs "$probe/lib.rs"
@'
[package]
name = "vault-test"
version = "0.1.0"
edition = "2021"
[lib]
path = "lib.rs"
[dependencies]
windows-sys = {version="=0.59.0",features=["Win32_Foundation","Win32_Security_Credentials"]}
'@ | Set-Content "$probe/Cargo.toml"
cargo test --offline --manifest-path "$probe/Cargo.toml" --lib
if ($LASTEXITCODE -ne 0) {throw "Windows credential test failed"}
$folder = Join-Path $env:RUNNER_TEMP "XiaoyouTest-$([guid]::NewGuid())"
$setup = Start-Process -FilePath $Installer -ArgumentList "/S /D=$folder" -Wait -PassThru
if ($setup.ExitCode -ne 0) {throw "Install failed $($setup.ExitCode)"}
foreach($file in 'Xiaoyou.exe','KuroCat-LICENSE.txt','GlowSans-OFL.txt','dafeiyu-LICENSE.txt','piano-ATTRIBUTION.txt'){
  if (!(Test-Path (Join-Path $folder $file))) {throw "Missing $file"}
}
Write-Host "Installed with all four attribution files"
Add-Type @'
using System;
using System.Runtime.InteropServices;
public static class PetWindows {
  private delegate bool Callback(IntPtr h, IntPtr l);
  [DllImport("user32.dll")] static extern bool EnumWindows(Callback cb, IntPtr l);
  [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr h, out uint id);
  [DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr h);
  [DllImport("user32.dll")] static extern bool GetWindowRect(IntPtr h, out Rect r);
  struct Rect {public int x,y,right,bottom;}
  public static int Count(uint id) {
    int n=0;
    EnumWindows((h,l)=>{
      uint pid; Rect r;
      GetWindowThreadProcessId(h,out pid);
      if(pid==id && IsWindowVisible(h) && GetWindowRect(h,out r) && r.right-r.x>100 && r.bottom-r.y>100)n++;
      return true;
    },IntPtr.Zero);
    return n;
  }
}
'@
$app = Start-Process -FilePath (Join-Path $folder 'Xiaoyou.exe') -ArgumentList '--neo-preview' -PassThru
try {
  $stable=0
  for ($i=0; $i -lt 45; $i++){
    Start-Sleep 1
    if ($app.HasExited) {
      Get-Content "$env:APPDATA/kuro-cat-pet-neo/crash.log" -Tail 12 -ErrorAction SilentlyContinue
      Get-WinEvent -FilterHashtable @{LogName='Application';Id=1000;StartTime=(Get-Date).AddMinutes(-2)} -ErrorAction SilentlyContinue | Where-Object Message -match 'Xiaoyou.exe' | Select-Object -First 1 -ExpandProperty Message
      throw "App exited $($app.ExitCode)"
    }
    $count=[PetWindows]::Count($app.Id)
    Write-Host "Startup second $i, windows $count"
    if ($count -ge 2) {$stable++} else {$stable=0}
    if ($stable -ge 12) {break}
  }
  if ($stable -lt 12) {throw "Expected pet and checklist, visible windows: $count"}
  Write-Host "PASS Windows startup: $count visible windows"
} finally {
  if (!$app.HasExited) {$app.Kill();$app.WaitForExit()}
}
