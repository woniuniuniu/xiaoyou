// Run only inside the disposable Windows packaging job for this fork.
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
const dir='src-tauri/target/release/bundle/nsis';
if(process.platform==='win32' && process.env.GITHUB_ACTIONS==='true' &&
   process.env.GITHUB_REPOSITORY==='woniuniuniu/xiaoyou' && existsSync(dir)){
  const artifact=readdirSync(dir).find(f=>f.endsWith('-setup.exe'));
  if(artifact) execFileSync('pwsh',['-NoProfile','-File','scripts/windows-smoke.ps1',dir+'/'+artifact],{stdio:'inherit',timeout:150000});
}
