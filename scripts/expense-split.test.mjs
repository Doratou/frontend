import assert from 'node:assert/strict';
import test from 'node:test';
import { calculateExpenseSplit } from '../src/features/dong/components/register-expense/expense-split-utils.ts';

const members = ['first', 'second', 'third'];

test('distributes leftover tomans in equal and weighted splits', () => {
  for (const splitMethod of ['equal', 'weight']) {
    const split = calculateExpenseSplit({
      selectedMemberIds: members,
      splitMethod,
      numTotal: 10_000,
      percentages: {},
      weights: {},
      customAmounts: {},
    });
    assert.deepEqual([...split.amounts.values()], [3_334, 3_333, 3_333]);
    assert.equal(split.totalAllocated, 10_000);
    assert.equal(split.isComplete, true);
  }
});

test('percentage splits round their total once and preserve partial allocation', () => {
  const input = {
    selectedMemberIds: members,
    splitMethod: 'percentage',
    numTotal: 10_001,
    percentages: { first: 33.34, second: 33.33, third: 33.33 },
    weights: {},
    customAmounts: {},
  };
  const full = calculateExpenseSplit(input);
  assert.deepEqual([...full.amounts.values()], [3_335, 3_333, 3_333]);
  assert.equal(full.totalAllocated, 10_001);
  assert.equal(full.isComplete, true);

  const partial = calculateExpenseSplit({
    ...input,
    percentages: { first: 25, second: 25, third: 0 },
  });
  assert.equal(partial.totalAllocated, 5_001);
  assert.equal(partial.isComplete, false);
});
