import { physicalKey, bindTyping, padInUse, typingPaw } from '../src/neo/typing.ts';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fresh, localPlan, planOK, makeTask, summarizeExisting, tick, rollDay, spend, today } from '../src/neo/tasks.ts';

import { rehearsalBook, rehearsalTasks } from '../src/neo/rehearsal.ts';

test('filming has its own dated tasks, food and progress for each take', () => {
  const demo = rehearsalBook();
  assert.ok(fresh().auto && fresh().laptop);
  assert.equal(demo.auto, false);
  demo.tasks = rehearsalTasks();
  assert.deepEqual(demo.tasks.map(t=>t.date), [1,2,3,0,0,0,0].map(today));
  assert.deepEqual(demo.stock, {big:2,small:3});
  for (const size of ['big','small']) {
    const task = demo.tasks.find(t => t.date === today() && t.size === size);
    assert.equal(tick(demo, task), size);
    assert.ok(spend(demo, size));
  }
  assert.equal(demo.fed, 2);
  assert.deepEqual(demo.stock, {big:2,small:3});
  assert.equal(rehearsalBook().fed, 0);
  assert.ok(rehearsalTasks().every(t=>!t.done && !t.paid));
  assert.deepEqual(fresh().stock, {big:0,small:0});
});

test('local plans distinguish work size from urgency', () => {
  const cut = localPlan('剪辑 MacBook Neo 短片');
  assert.equal(cut.size, 'big');
  assert.ok(cut.steps.length >= 3);
  assert.deepEqual(localPlan('马上回复品牌邮件'), { size: 'small', steps: [], priority: true });
  assert.equal(localPlan('确认视频封面').size, 'small');
  assert.equal(localPlan('录旁白，然后剪片，最后上传').steps.length, 3);
});
test('only a suitable structured result can replace the fallback', () => {
  const plan = localPlan('写一份活动方案');
  assert.ok(planOK(plan));
  for (const steps of [[], [''], [12, 14], ['a', 'b', ' '.repeat(90)]])
    assert.ok(!planOK({ ...plan, steps }));
});
test('one reward per parent, even after undo, spending and size changes', () => {
  const b = fresh(),
    t = makeTask('制作视频');
  b.tasks.push(t);
  assert.equal(tick(b, t), 'big');
  assert.ok(t.steps.every((s) => s.done));
  assert.ok(spend(b, 'big'));
  assert.ok(!spend(b, 'big'));
  tick(b, t);
  t.size = 'small';
  assert.equal(tick(b, t), null);
  assert.deepEqual(b.stock, { small: 0, big: 0 });
  assert.equal(b.fed, 1);
});
test('recurrence produces one new reward after midnight, no duplicate on reopen', () => {
  const b = fresh(),
    t = makeTask('每天喝水', undefined, today(-1));
  t.daily = true;
  b.tasks.push(t);
  assert.equal(tick(b, t), 'small');
  rollDay(b);
  rollDay(b);
  assert.equal(b.tasks.length, 2);
  assert.ok(!t.daily);
  assert.notEqual(t.id, b.tasks[1].id);
  assert.equal(tick(b, b.tasks[1]), 'small');
  assert.equal(b.stock.small, 2);
});
test('missed daily tasks roll forward once', () => {
  const b = fresh(),
    t = makeTask('每天回邮件', undefined, today(-3));
  t.daily = true;
  b.tasks.push(t);
  rollDay(b);
  rollDay(b);
  assert.equal(b.tasks.length, 1);
  assert.equal(t.date, today());
});

test('typing alternates both paws even on a single row of left keys', () => {
  let left = -100, right = -100;
  for (let i = 0; i < 12; i++) {
    const t = 2 + i * 0.085;
    const hand = typingPaw(false, t, left, right, -0.55);
    assert.equal(hand, i % 2 ? 'R' : 'L');
    if (hand === 'R') right = t;
    else left = t;
  }
  assert.equal(typingPaw(false, 5, left, right, 0.24), 'R');
});

test('pointer movement reserves one paw, and typing brings it back sooner', () => {
  assert.equal(padInUse(2.1, 2, 2.07), true);
  assert.equal(typingPaw(true, 2.1, 1.99, 2.07, -0.55), 'R');
  assert.equal(padInUse(2.22, 2, 2.18), false);
  assert.equal(typingPaw(false, 2.22, 1.99, 2.07, -0.55), 'L');
  assert.equal(padInUse(2.22, 2, 1), true);
  assert.equal(padInUse(2.75, 2, 1), false);
});

test('IME composition maps keys before commit and coalesces duplicate updates', () => {
  const target = new EventTarget();
  const strokes = [];
  bindTyping(target, (e) => strokes.push(e ? physicalKey(e) : 0));
  target.dispatchEvent(new Event('compositionupdate'));
  for (const code of ['KeyN', 'KeyI', 'Space', 'Digit1', 'Enter', 'Backspace']) {
    target.dispatchEvent(Object.assign(new Event('keydown'), { code, keyCode: 229 }));
    target.dispatchEvent(new Event('compositionupdate'));
  }
  assert.deepEqual(strokes, [0, 78, 73, 32, 49, 13, 8]);
  assert.equal(physicalKey({ code: 'Unidentified', keyCode: 229 }), 0);
  assert.equal(physicalKey({ code: '', keyCode: 65 }), 65);
});

test('multi-line tasks keep a searchable source alongside the short goal', () => {
  const raw = '我要做一期 MacBook Neo 的评测视频，先研究资料\n然后录旁白，最后上传';
  const t = makeTask(raw);
  assert.equal(t.title, '做 MacBook Neo 评测视频');
  assert.equal(t.original, raw);
  assert.deepEqual(t.steps.map(s=>s.title), ['先研究资料','录旁白','上传']);
  assert.equal(makeTask('回复品牌邮件').original, undefined);
  assert.equal(makeTask('回复品牌邮件').title, '回复品牌邮件');
});

test('valid model titles take precedence, invalid output stays local', () => {
  const raw = '撰写商业合作方案，先收集资料，再整理报价，然后发送给客户';
  const plan = localPlan(raw);
  assert.ok(!planOK({...plan,title:42}));
  const t = makeTask(raw, {...plan, title:'提交合作提案'});
  assert.equal(t.title,'提交合作提案');
  assert.equal(t.original,raw);
  assert.equal(makeTask(raw, {...plan,title:'标题'.repeat(100)}).title, makeTask(raw).title);
});

test('existing progress, manual edits and original survive migration and recurrence', () => {
  const raw = '每天准备一份产品测试报告，先测试各个功能，再汇总数据，最后写出结论';
  const task = {...makeTask(raw), title:raw, original:undefined, daily:true, date:today(-1)};
  task.steps[0].done = true;
  summarizeExisting(task);
  assert.equal(task.original,raw);
  assert.ok(task.steps[0].done);
  task.title = '手工调整的标题';
  summarizeExisting(task);
  const b = fresh();
  b.tasks.push(task);
  tick(b,task);
  rollDay(b);
  assert.equal(b.tasks[1].title,task.title);
  assert.equal(b.tasks[1].original,raw);
  assert.ok(b.tasks[1].steps.every(s=>!s.done));
  assert.equal(b.stock.big,1);
});
