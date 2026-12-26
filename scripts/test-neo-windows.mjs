import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const config = name => JSON.parse(readFileSync(new URL('../src-tauri/'+name, import.meta.url), 'utf8'));
const base = config('tauri.conf.json');
const windows = config('tauri.windows.conf.json');

test('Windows WebView2 windows sharing one profile have identical startup arguments', () => {
  const views = windows.app?.windows ?? base.app.windows;
  const main = views.find(view => view.label === 'main');
  assert.ok(main?.additionalBrowserArgs);
  for (const view of views) {
    assert.equal(view.additionalBrowserArgs, main.additionalBrowserArgs, view.label);
  }
});

test('Windows Beta uses its own executable and does not run upstream installer hooks', () => {
  assert.equal(windows.mainBinaryName, 'Xiaoyou');
  assert.equal(windows.bundle.windows.nsis.installerHooks, null);
  assert.equal(windows.bundle.windows.nsis.installMode ?? base.bundle.windows.nsis.installMode, 'currentUser');
});
