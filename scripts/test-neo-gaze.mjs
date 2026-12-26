import { notebookGaze } from '../src/neo/gaze.ts';
import assert from 'node:assert/strict';
import { test } from 'node:test';

test('gaze originates between the eyes of a seated Neo cat', () => {
  assert.deepEqual(notebookGaze(.36, .35), {x:0,y:0});
  for (const [x,y] of [[-4,.35],[.36,-4],[.36,.9],[1.5,.35],[-100,100]]) {
    const look = notebookGaze(x,y);
    assert.equal(Math.sign(look.x), Math.sign(x-.36));
    assert.equal(Math.sign(look.y), Math.sign(.35-y));
    assert.ok(Math.abs(look.x) <= 1 && Math.abs(look.y) <= 1);
  }
});
test('a pointer in the display centre is upper left of a bottom right cat', () => {
  const gaze = notebookGaze((600-866)/310, (375-425)/310);
  assert.ok(gaze.x < -.7 && gaze.y > .35);
  assert.ok(notebookGaze(-9,-.1).y > .15);
});
test('a distant cursor does not lock gaze to a diagonal', () => {
  const up = notebookGaze(-8,-1);
  const left = notebookGaze(-1,-8);
  assert.ok(-up.x > up.y);
  assert.ok(-left.x < left.y);
});
