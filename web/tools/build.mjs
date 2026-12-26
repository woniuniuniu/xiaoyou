import {build} from '../../node_modules/vite/dist/node/index.js';
import {transform} from '../../node_modules/esbuild/lib/main.js';
import {writeFile,readFile} from 'node:fs/promises';
const out=await build({configFile:false,plugins:[{
  name:'skip-unused-wardrobe-and-sound',enforce:'pre',
  load(id) { if (/\.(mp3|glb|webp)(\?|$)|\.json\?url/.test(id)) return 'export default ""' }
}],assetsInclude:['**/*.glb'],build:{lib:{entry:'tools/companion.ts',formats:['es']},write:false,target:'es2022',rollupOptions:{output:{inlineDynamicImports:true}}}});
const code=out[0].output.find(i=>i.type==='chunk'&&i.isEntry).code;
const result=await transform(code,{format:'esm',minify:true,target:'es2022',legalComments:'inline'});
await writeFile('site/assets/pet.js',result.code);
const logos=await readFile('../src/neo/mochi.ts','utf8');
const {avatar}=await import('data:text/javascript;base64,'+Buffer.from((await transform(logos,{loader:'ts',format:'esm'})).code).toString('base64'));
await writeFile('site/assets/logo.svg',avatar.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" ').replace('viewBox="0 0 112 99"','viewBox="-11 -15 134 134"><rect x="-11" y="-15" rx="38" width="134" height="134" fill="#f4df70"/><g ').replace('</svg>','</g></svg>'));
const license=(await Promise.all(['LICENSE','node_modules/three/LICENSE','src/neo/fonts/OFL.txt'].map(f=>readFile('../'+f,'utf8')))).join('\n\n')
await writeFile('site/licenses.txt',license)
