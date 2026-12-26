import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Dock, onNotebook } from '../src/neo/dock.ts';

function scene(t) {
  let ms = 0;
  t.mock.method(performance, 'now', () => ms);
  const original = globalThis.requestAnimationFrame;
  globalThis.requestAnimationFrame = cb => setImmediate(() => cb(ms += 20));
  t.after(() => {
    if (original) globalThis.requestAnimationFrame = original;
    else delete globalThis.requestAnimationFrame;
  });
  const start = { x: 1540, y: 950 };
  const state = { pet: start, desk: start, saved: 0, visible: false, scruff: false, away: false, strides: 0 };
  const dock = new Dock({
    setNeoAway(v) { state.away = v; },
    setDragging(v) { state.scruff = v; },
    updateDragVelocity() {},
    notebookLayer() { return {}; },
    setTeaserWandVisuals(v) { if (v.active) state.strides++; },
  }, {
    route: async () => ({
      home: state.pet,
      area: { x: 0, y: 40, width: 1600, height: 1000, scale: 2 },
      move: async p => { state.pet = p; },
    }),
    show: async (_, p) => { state.visible = true; state.desk = p; },
    hide: async () => { state.visible = false; },
    move: async p => { state.desk = p; },
    save: async () => { state.saved++; },
  });
  async function until(check) {
    for (let i = 0; i < 360 && !check(); i++) await new Promise(r => setImmediate(r));
    assert.ok(check(), 'movement timed out');
  }
  const settled = () => until(() => !dock.active && !state.visible && !state.away && !state.scruff);
  return { dock, start, state, until, settled };
}

test('screen and trackpad can be grabbed, with priority for the sleeping face', () => {
  assert.ok(onNotebook(.69,.52));
  assert.ok(onNotebook(.44,.80));
  assert.ok(!onNotebook(.35,.36));
  assert.ok(!onNotebook(.52,.73,true));
});

test('a near drop snaps into place without a running stride', async t => {
  const { dock, start, state, settled } = scene(t);
  dock.grab('pet');
  dock.offset(-32, 0, true);
  await settled();
  assert.deepEqual(state.pet, start);
  assert.equal(state.saved, 0);
  assert.equal(state.strides, 0);
});

test('the laptop stays fixed during scruff drag and a far return', async t => {
  const { dock, start, state, until, settled } = scene(t);
  dock.grab('pet');
  dock.offset(-300, -125);
  await until(() => state.scruff);
  assert.deepEqual(state.pet, { x: 940, y: 700 });
  assert.deepEqual(state.desk, start);
  dock.offset(-300, -125, true);
  await settled();
  assert.deepEqual(state.pet, start);
  assert.equal(state.saved, 0);
  assert.ok(state.strides > 0);
});

test('dragging the computer sets the next home and saves only after docking', async t => {
  const { dock, start, state, until, settled } = scene(t);
  dock.grab('desk');
  dock.offset(-200, -130);
  await until(() => state.desk.x !== start.x);
  assert.deepEqual(state.pet, start);
  assert.equal(state.scruff, false);
  assert.equal(state.saved, 0);
  dock.offset(-200, -130, true);
  await settled();
  assert.deepEqual(state.pet, { x: 1140, y: 690 });
  assert.equal(state.saved, 1);
  void dock.walk();
  await until(() => state.pet.x < 1000);
  dock.recall();
  await settled();
  assert.deepEqual(state.desk, { x: 1140, y: 690 });
  assert.deepEqual(state.pet, state.desk);
});

test('a new drag interrupts a walk, clamps to the display and keeps the original home', async t => {
  const { dock, start, state, until, settled } = scene(t);
  void dock.walk();
  await until(() => state.pet.x < 1300);
  dock.grab('pet');
  dock.offset(-3000, -3000);
  await until(() => state.scruff);
  assert.deepEqual(state.pet, { x: 0, y: 40 });
  dock.offset(-3000, -3000, true);
  dock.recall();
  await settled();
  assert.deepEqual(state.pet, start);
});

test('macOS routes both native entry points to the split drag before any whole-window movement', async () => {
  // The browser tests start downstream of AppKit. Guard against accidentally
  // installing the handoff in the similar Windows loop (which macOS skips).
  const { readFile } = await import('node:fs/promises');
  const lib = await readFile(new URL('../src-tauri/src/lib.rs', import.meta.url), 'utf8');
  const begin = lib.indexOf('fn run_macos_native_drag(');
  const stop = lib.indexOf('\n}', begin);
  assert.ok(begin > 0 && stop > begin);
  const native = lib.slice(begin, stop);
  const split = native.indexOf('neo::track_drag(');
  assert.ok(split > 0 && split < native.indexOf('macos_drag_target_origin('));
  assert.ok(native.slice(0, split).includes('neo::split_enabled()'));
  assert.ok(!lib.slice(0, begin).includes('neo::track_drag('));
  assert.ok(lib.includes('run_macos_native_drag(app, None)'));
  assert.ok(lib.includes('run_macos_native_drag(app_for_drag, Some((px, py)))'));
});

import { overPet } from '../src/neo/drop.ts';
import { footfall } from '../src/neo/trot.ts';
import { finishKey, finishes } from '../src/neo/finishes.ts';

test('diagonal paw pairs take turns supporting the body with no airborne frame', () => {
  for (let i=0;i<120;i++) {
    const phase=i/120;
    const air=(side,hind)=>footfall(phase,side,hind).lift>0;
    assert.equal(air(-1,false),air(1,true));
    assert.equal(air(1,false),air(-1,true));
    assert.ok(!air(1,true) || !air(-1,true));
  }
  assert.ok(footfall(.05,1,false).stride>footfall(.42,1,false).stride);
});
test('only the head, body and sleeping curl are food targets on the Neo', () => {
  assert.ok(overPet(.34,.34,false,true));
  assert.ok(overPet(.38,.62,false,true));
  assert.ok(overPet(.56,.64,true,true));
  assert.ok(!overPet(.76,.58,false,true));
  assert.ok(!overPet(.35,.85,false,true));
  assert.ok(!overPet(-1,.45,true,true));
  assert.ok(!overPet(NaN,.51,false,false));
});
test('each finish has a matching metal and screen, unknown preferences revert to citrus', () => {
  assert.equal(new Set(Object.values(finishes).map(f=>f.metal)).size,4);
  assert.equal(new Set(Object.values(finishes).map(f=>f.bands.join())).size,4);
  for (const key of Object.keys(finishes)) assert.equal(finishKey(key),key);
  assert.equal(finishKey('__proto__'),'citrus');
});
