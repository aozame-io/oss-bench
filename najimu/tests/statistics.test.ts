import { expect, test } from 'bun:test';

import { spreadOf, turned } from '../src/measure/statistics';

test('the median and the middle half do not depend on the order of the runs', () => {
  expect(spreadOf([5, 1, 3, 2, 4])).toEqual({ median: 3, low: 2, high: 4 });
  expect(spreadOf([4, 1, 2, 3])).toEqual({ median: 2.5, low: 1.75, high: 3.25 });
  expect(spreadOf([7])).toEqual({ median: 7, low: 7, high: 7 });
});

test('one very slow run does not move the result', () => {
  expect(spreadOf([1, 2, 3, 4, 1000]).median).toBe(3);
});

test('each round starts with the next one and has all of them', () => {
  expect(turned(['a', 'b', 'c'], 0)).toEqual(['a', 'b', 'c']);
  expect(turned(['a', 'b', 'c'], 4)).toEqual(['b', 'c', 'a']);
  expect(turned([], 1)).toEqual([]);
});
