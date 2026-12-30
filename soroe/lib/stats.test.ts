import { expect, test } from 'bun:test';

import { apart, median, stat } from './stats';

test('median takes the middle, or the mean of the two in the middle', () => {
  expect(median([3, 1, 2])).toBe(2);
  expect(median([4, 1, 2, 3])).toBe(2.5);
});
test('ranges that overlap are not called apart', () => {
  expect(apart(stat([1, 2]), stat([3, 4]))).toBe(true);
  expect(apart(stat([1, 3.5]), stat([3, 4]))).toBe(false);
});
