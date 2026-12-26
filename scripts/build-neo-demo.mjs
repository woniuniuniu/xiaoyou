// Standalone, offline pointer/typing test. Run from the repository root.
import { build } from 'vite';
import { readFile, writeFile } from 'node:fs/promises';
const result = await build({
  configFile: false,
  assetsInclude: ['**/*.glb'],
  build: {
    lib: { entry: 'src/neo/demo.ts', formats: ['es'] },
    rollupOptions: { output: { inlineDynamicImports: true } },
    write: false,
    target: 'es2022',
  },
});
const js = result[0].output.find(item => item.type === 'chunk' && item.isEntry);
const licenses = await Promise.all(['LICENSE', 'node_modules/three/LICENSE', 'src/neo/fonts/OFL.txt'].map(file => readFile(file, 'utf8')));
await writeFile(process.argv[2] || 'dist/小柚互动.html', `<!doctype html>
<html lang="zh-CN">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'wasm-unsafe-eval'; style-src 'unsafe-inline'; font-src data:; img-src data: blob:">
<title>小柚 · MacBook Neo</title>
<style>
* { box-sizing:border-box }
body { margin:0; overflow:hidden; height:100vh; height:100dvh; display:grid; place-items:center;
  background:radial-gradient(ellipse at 18% 10%,#fff7bd 0,transparent 54%),
    radial-gradient(ellipse at 85% 90%,#c1f3e2,transparent 55%),#f3f4d6;
  color:#24372b; font:15px "Yuzu UI",-apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif; user-select:none }
header, footer, span { display:flex; align-items:center; justify-content:center }
header { position:absolute; left:4vw; top:4vh; gap:10px; font-weight:600; font-size:18px }
header span { border-radius:11px; height:34px; width:34px; background:#ffffffae; box-shadow:0 3px 10px #4f63351a }
svg { width:23px; height:23px }
small { font-size:13px; color:#586347; margin-left:3px; font-weight:500; letter-spacing:.2px }
main { position:absolute; width:min(80vw,61vh,560px); aspect-ratio:1; cursor:grab; touch-action:none }
canvas { display:block; width:100%; height:100%; touch-action:none }
footer { position:absolute; bottom:5vh; margin:0 12px; gap:20px; background:#ffffffa1; border:1px solid #ffffffbc;
  box-shadow:0 10px 28px #52603c15; border-radius:40px; padding:7px 7px 7px 23px; font-size:14px }
input { width:180px; font:inherit; color:inherit; border:1px solid #2f493c20; border-radius:20px;
  padding:9px 14px; background:#ffffffb8; outline-offset:2px; outline-color:#34724f }
input::placeholder { color:#6c786b }
button { background:#283f32; color:white; border:none; font:inherit; font-weight:500; border-radius:25px;
  padding:10px 18px; cursor:pointer; white-space:nowrap }
button:hover { background:#405b44 } button:active { transform:scale(.97) }
@media(max-width:590px) { footer span { display:none } footer { font-size:13px; gap:9px; padding-left:7px }
  input { width:min(54vw,180px) } button { padding:9px 12px } }
</style>
<header><span></span>小柚<small>MacBook Neo</small></header>
<main><canvas aria-label="小柚双爪打字，移动光标时换一只爪子滑触控板"></canvas></main>
<footer><span>分开拖动小柚和电脑，右键试试</span>
<input placeholder="试打中文或英文" aria-label="试打中文或英文" autocomplete="off" spellcheck="false" autocorrect="off" autocapitalize="off">
<button type="button">重播动作</button></footer>
<!-- ${licenses.join('\n')} -->
<script type="module">${js.code.replace(/<\/script/gi, '<\\/script')}</script>
</html>`);
