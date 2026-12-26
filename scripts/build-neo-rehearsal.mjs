// A single local page for filming the actual checklist and 3D pet together.
import { build } from 'vite';
import { readFile, writeFile } from 'node:fs/promises';
const read = file => readFile(file, 'utf8');
async function inline(html, entry) {
  const result = await build({
    configFile:false, assetsInclude:['**/*.glb'],
    build:{ lib:{entry,formats:['es']}, write:false, target:'es2022',
      rollupOptions:{output:{inlineDynamicImports:true}} },
  });
  const assets = result[0].output;
  const script = assets.find(chunk=>chunk.type==='chunk' && chunk.isEntry).code;
  const styles = assets.filter(a=>a.type==='asset' && a.fileName.endsWith('.css')).map(a=>a.source).join('\n');
  return (await read(html)).replace(/<script type="module" src="[^"]+"><\/script>/,
    ()=>`<style>${styles}</style><script type="module">${script.replace(/<\/script/gi,'<\\/script')}</script>`);
}
const panel = await inline('neo.html','src/neo/panel.ts');
const desktop = await inline('neo-preview.html','src/neo/preview.ts');
const licenses = await Promise.all(['LICENSE','node_modules/three/LICENSE','src/neo/fonts/OFL.txt'].map(read));
const page = desktop.replace('src="neo.html"',()=>`data-rehearsal srcdoc="${panel.replaceAll('&','&amp;').replaceAll('"','&quot;')}"`)
  .replace('<title>',`<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'wasm-unsafe-eval'; style-src 'unsafe-inline'; font-src data:; img-src data: blob:; frame-src 'self' about:; connect-src data: blob:"><title>`);
await writeFile(process.argv[2] || 'dist/小柚拍摄.html',page+'\n<!-- '+licenses.join('\n')+' -->');
