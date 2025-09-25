const VALID_EXPRESSION = /^[0-9+\-*/().\s^eE]*$/;

export function evaluateExpression(expression) {
  if (typeof expression !== 'string') {
    throw new Error('Expression must be provided as text.');
  }

  const trimmed = expression.trim();
  if (!trimmed) {
    throw new Error('Please enter an expression to evaluate.');
  }

  if (!VALID_EXPRESSION.test(trimmed)) {
    throw new Error('Expression contains unsupported characters.');
  }

  const normalised = trimmed.replace(/\^/g, '**');

  let value;
  try {
    const fn = new Function(`"use strict"; return (${normalised});`);
    value = fn();
  } catch (error) {
    throw new Error('Invalid expression syntax.');
  }

  if (typeof value !== 'number' || Number.isNaN(value)) {
    throw new Error('The expression did not evaluate to a number.');
  }

  if (!Number.isFinite(value)) {
    throw new Error('The expression evaluated to an infinite value.');
  }

  return value;
}

export function formatResult(result) {
  const abs = Math.abs(result);
  if (abs !== 0 && (abs < 0.0001 || abs > 1_000_000)) {
    return result.toExponential(6);
  }

  return Number.isInteger(result)
    ? result.toString()
    : result
        .toFixed(6)
        .replace(/0+$/, '')
        .replace(/\.$/, '');
}
