// Rebuild local 3D widget artwork with the project's Three.js, esbuild and
// a Chrome installation. PLAYWRIGHT_CORE can point to a local playwright-core.
import { build } from 'esbuild';
import { createRequire } from 'node:module';
import { mkdir, writeFile } from 'node:fs/promises';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const bundle = await build({
  entryPoints: ['scripts/neo-sculptures.mjs'], bundle: true, write: false, format: 'iife',
});
const browser = await chromium.launch({channel:'chrome', headless:true, args:['--enable-unsafe-swiftshader']});
try {
  const out = new URL('../src/neo/media/',import.meta.url);
  await mkdir(out,{recursive:true});
  const page = await browser.newPage();
  page.on('pageerror', e => console.error(e));
  await page.addScriptTag({ content:bundle.outputFiles[0].text });
  const assets = await page.evaluate(() => window.renderWidgetArt());
  for (const [file,data] of Object.entries(assets)) {
    await writeFile(new URL(file+'.webp',out), Buffer.from(data.split(',')[1],'base64'));
    console.log(file);
  }
} finally { await browser.close(); }
