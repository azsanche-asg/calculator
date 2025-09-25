import { evaluateExpression, formatResult } from './calculatorCore.js';

const expressionInput = document.querySelector('#expression');
const labelInput = document.querySelector('#label');
const evaluateButton = document.querySelector('#evaluate');
const clearHistoryButton = document.querySelector('#clear-history');
const resultDisplay = document.querySelector('#result');
const errorDisplay = document.querySelector('#error');
const historyList = document.querySelector('#history-list');
const historyTemplate = document.querySelector('#history-item-template');
const emptyHistoryMessage = document.querySelector('#empty-history');

const HISTORY_STORAGE_KEY = 'expression-calculator-history';

let historyEntries = loadHistory();
renderHistory();

function loadHistory() {
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) {
      return [];
    }

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      throw new Error('Invalid history format.');
    }
    return parsed
      .map((entry) => normalizeEntry(entry))
      .filter((entry) => Boolean(entry))
      .sort((a, b) => b.timestamp - a.timestamp);
  } catch (error) {
    console.warn('Failed to load history, clearing stored data.', error);
    window.localStorage.removeItem(HISTORY_STORAGE_KEY);
    return [];
  }
}

function normalizeEntry(entry) {
  if (!entry || typeof entry !== 'object') {
    return null;
  }

  const expression = typeof entry.expression === 'string' ? entry.expression : String(entry.expression ?? '').trim();
  if (!expression) {
    return null;
  }

  const label = typeof entry.label === 'string' && entry.label.trim() ? entry.label.trim() : null;
  const result = typeof entry.result === 'string' ? entry.result : String(entry.result ?? '').trim();

  return {
    id: entry.id || generateId(),
    expression,
    label: label || fallbackLabel(expression),
    result: result || '—',
    timestamp: typeof entry.timestamp === 'number' ? entry.timestamp : Date.now(),
  };
}

function persistHistory() {
  window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(historyEntries));
}

function renderHistory() {
  historyList.innerHTML = '';

  if (historyEntries.length === 0) {
    emptyHistoryMessage.hidden = false;
    return;
  }

  emptyHistoryMessage.hidden = true;

  for (const entry of historyEntries) {
    const node = historyTemplate.content.firstElementChild.cloneNode(true);
    const labelEl = node.querySelector('.history-label');
    const expressionEl = node.querySelector('.history-expression');
    const resultEl = node.querySelector('.history-result');
    const loadBtn = node.querySelector('.load');
    const renameBtn = node.querySelector('.rename');
    const deleteBtn = node.querySelector('.delete');

    labelEl.textContent = entry.label;
    expressionEl.textContent = `Expression: ${entry.expression}`;
    resultEl.textContent = `Result: ${entry.result}`;

    loadBtn.addEventListener('click', () => {
      expressionInput.value = entry.expression;
      labelInput.value = entry.label;
      resultDisplay.textContent = entry.result;
      hideError();
      expressionInput.focus();
    });

    renameBtn.addEventListener('click', () => {
      const newLabel = window.prompt('Enter a new label for this expression:', entry.label);
      if (newLabel === null) {
        return;
      }

      const trimmed = newLabel.trim();
      if (!trimmed) {
        window.alert('Label cannot be empty.');
        return;
      }

      entry.label = trimmed;
      persistHistory();
      renderHistory();
    });

    deleteBtn.addEventListener('click', () => {
      historyEntries = historyEntries.filter((item) => item.id !== entry.id);
      persistHistory();
      renderHistory();
    });

    historyList.appendChild(node);
  }
}

function hideError() {
  errorDisplay.hidden = true;
  errorDisplay.textContent = '';
}

function showError(message) {
  errorDisplay.hidden = false;
  errorDisplay.textContent = message;
}

evaluateButton.addEventListener('click', () => {
  const expression = expressionInput.value.trim();
  const label = labelInput.value.trim();

  if (!expression) {
    showError('Please enter an expression to evaluate.');
    return;
  }

  try {
    const value = evaluateExpression(expression);
    const formattedResult = formatResult(value);
    resultDisplay.textContent = formattedResult;
    hideError();

    const entry = {
      id: generateId(),
      expression,
      label: label || generateDefaultLabel(),
      result: formattedResult,
      timestamp: Date.now(),
    };

    historyEntries = [entry, ...historyEntries];
    persistHistory();
    renderHistory();
    labelInput.value = '';
  } catch (error) {
    console.error(error);
    showError(error.message || 'Could not evaluate the expression.');
    resultDisplay.textContent = '—';
  }
});

clearHistoryButton.addEventListener('click', () => {
  if (historyEntries.length === 0) {
    return;
  }

  const confirmed = window.confirm('Clear all saved expressions? This cannot be undone.');
  if (!confirmed) {
    return;
  }

  historyEntries = [];
  persistHistory();
  renderHistory();
});

function generateDefaultLabel() {
  const nextNumber = historyEntries.length + 1;
  return `Expression ${nextNumber}`;
}

function generateId() {
  if (window.crypto && 'randomUUID' in window.crypto) {
    return window.crypto.randomUUID();
  }

  return `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}

function fallbackLabel(expression) {
  const trimmed = expression.trim();
  if (!trimmed) {
    return 'Expression';
  }

  return trimmed.length <= 32 ? trimmed : `${trimmed.slice(0, 29)}…`;
}
