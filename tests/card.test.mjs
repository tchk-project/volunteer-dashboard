import test from 'node:test';
import assert from 'node:assert/strict';
import { groups, initialResults, levelAt, levels, milestones, progressOf, stories, validTotal } from '../src/model.js';

const items = groups.flatMap(group => group.items);
const awards = result => items.filter(item => progressOf(item, result).earned);

test('the demo has three earned items and checking the notes adds only the rook', () => {
  const before = awards(initialResults);
  const updated = awards({ ...initialResults, notes: true });
  assert.equal(before.length, 3);
  assert.deepEqual(updated.filter(item => !before.includes(item)).map(item => item.flag), ['notes']);
  assert.ok(before.every(item => updated.includes(item)));
});

test('each threshold earns its own shield and keeps earlier shields', () => {
  milestones.forEach((value, i) => {
    assert.equal(levelAt(value - 1), levels[i - 1]);
    assert.equal(levelAt(value), levels[i]);
    assert.deepEqual(awards({ total: value, notes: false }).filter(item => item.level).map(item => item.level), levels.slice(0, i + 1));
  });
});

test('adjusting the total also caps the light-case subset', () => {
  const item = items.find(item => item.subset && item.value === 1);
  assert.deepEqual(progressOf(item, { total: 0 }), { count: 0, earned: false, started: false });
  assert.deepEqual(progressOf(item, { total: 4 }), { count: 1, earned: false, started: true });
});

test('totals and Russian plural forms cover boundaries', () => {
  assert.ok([0, 4, 9999].every(validTotal));
  assert.ok([-1, 0.1, 10000, null, NaN].every(n => !validTotal(n)));
  assert.deepEqual([1, 2, 5, 11, 14, 21, 22].map(stories), ['сопровождение', 'сопровождения', 'сопровождений', 'сопровождений', 'сопровождений', 'сопровождение', 'сопровождения']);
});
