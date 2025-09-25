import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateExpression, formatResult } from '../calculatorCore.js';

test('adds numbers correctly', () => {
  assert.equal(evaluateExpression('2 + 2'), 4);
  assert.equal(formatResult(evaluateExpression('2 + 2')), '4');
});

test('handles subtraction and multiplication', () => {
  assert.equal(evaluateExpression('10 - 3 * 2'), 4);
  assert.equal(formatResult(evaluateExpression('10 - 3 * 2')), '4');
});

test('respects parentheses', () => {
  assert.equal(evaluateExpression('(3 + 5) * 2'), 16);
  assert.equal(formatResult(evaluateExpression('(3 + 5) * 2')), '16');
});

test('supports division with decimals', () => {
  const result = evaluateExpression('7 / 3');
  assert.equal(result, 7 / 3);
  assert.equal(formatResult(result), '2.333333');
});

test('supports exponent shorthand with ^', () => {
  assert.equal(evaluateExpression('2 ^ 5'), 32);
  assert.equal(formatResult(evaluateExpression('2 ^ 5')), '32');
});

test('supports complex expression reuse', () => {
  const result = evaluateExpression('((2 + 3) * 4 - 5) / 3');
  assert.equal(result, ((2 + 3) * 4 - 5) / 3);
});

test('rejects unsupported characters', () => {
  assert.throws(() => evaluateExpression('2 + console.log(1)'), {
    message: 'Expression contains unsupported characters.',
  });
});

test('rejects invalid syntax', () => {
  assert.throws(() => evaluateExpression('(2 + 3'), {
    message: 'Invalid expression syntax.',
  });
});

test('rejects infinite results', () => {
  assert.throws(() => evaluateExpression('10 / 0'), {
    message: 'The expression evaluated to an infinite value.',
  });
});
