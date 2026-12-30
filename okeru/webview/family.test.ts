import { expect, test } from 'bun:test';

import { familyOf } from './family';

const one = (id: number, parent: number): { id: number; parent: number; name: string } => ({
  id,
  parent,
  name: 'app',
});
test('子と孫を数え、関係ないものは数えない', () => {
  expect(familyOf(10, [one(10, 1), one(11, 10), one(12, 11), one(20, 1)], new Set())).toEqual([
    10, 11, 12,
  ]);
});
test('親の番号が輪になっていても止まる', () => {
  expect(familyOf(10, [one(10, 12), one(11, 10), one(12, 11), one(0, 0)], new Set())).toEqual([
    10, 11, 12,
  ]);
});
test('番号が使い回されて子に見える、前からあったものは数えない', () => {
  expect(familyOf(10, [one(10, 1), one(11, 10), one(5, 10)], new Set([5]))).toEqual([10, 11]);
});
