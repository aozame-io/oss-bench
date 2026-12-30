import { expect, test } from 'bun:test';

import { median, order, quantile, repeats, summarize, versus } from './stats';

test('中央値と四分位', () => {
  expect(median([3, 1, 2])).toBe(2);
  expect(median([4, 1, 2, 3])).toBe(2.5);
  expect(quantile([1, 2, 3, 4, 5], 0.25)).toBe(2);
});
test('2 回の差がばらつきに収まれば、同じ数字が出たとする', () => {
  expect(
    repeats([
      [100, 110, 120],
      [105, 112, 121],
    ]),
  ).toBe(true);
  expect(
    repeats([
      [100, 101, 102],
      [120, 121, 122],
    ]),
  ).toBe(false);
});
test('1 回しか流していなければ、同じ数字が出たとは言わない', () => {
  expect(repeats([[1, 2, 3]])).toBe(false);
});
test('ばらつきの無い大きさは、1% まで同じとみなす', () => {
  expect(repeats([[1000], [1009]])).toBe(true);
  expect(repeats([[1000], [1020]])).toBe(false);
});
test('どちらの回でも離れているときだけ、小さい・大きいと言う', () => {
  const low = [
    [10, 11, 12],
    [10, 11, 13],
  ];
  const high = [
    [20, 21, 22],
    [20, 22, 23],
  ];
  expect(versus(low, high)).toBe('less');
  expect(versus(high, low)).toBe('more');
  expect(versus(low, low)).toBe('same');
});
test('同じ数字が出なかったものは、比べられないと言う', () => {
  expect(
    versus(
      [
        [10, 11, 12],
        [30, 31, 32],
      ],
      [
        [50, 51, 52],
        [50, 51, 52],
      ],
    ),
  ).toBe('unclear');
});
test('回によって答えが変わるものは、比べられないと言う', () => {
  // どちらも自分の中では繰り返せているが、離れたのは 1 回目だけ
  expect(
    versus(
      [
        [10, 11, 12],
        [10, 12, 16],
      ],
      [
        [13, 14, 15],
        [12, 14, 16],
      ],
    ),
  ).toBe('unclear');
});
test('まとめは、全部の値の中央値と、回ごとの中央値を持つ', () => {
  expect(
    summarize([
      [1, 2, 3],
      [2, 3, 4],
    ]),
  ).toEqual({
    middle: 2.5,
    low: 2,
    high: 3,
    middles: [2, 3],
    repeats: true,
  });
});
test('数字がそろわなくても、どの回どうしでも離れていれば、順番だけは言う', () => {
  const drifted = [
    [28, 29, 30],
    [24, 25, 26],
  ];
  const small = [
    [12, 13, 14],
    [12, 13, 14],
  ];
  expect(versus(small, drifted)).toBe('unclear');
  expect(order(small, drifted)).toBe('less');
  expect(order(drifted, small)).toBe('more');
  // 1 回目の相手とは離れていても、2 回目の相手と重なるなら言わない
  expect(
    order(
      [
        [20, 21, 22],
        [25, 26, 27],
      ],
      drifted,
    ),
  ).toBeUndefined();
});
