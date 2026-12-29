const MAX_LENGTH = 12;
const SYMBOLS = { '+': '+', '-': '−', '*': '×', '/': '÷' };

const display = document.querySelector('#display');
const expression = document.querySelector('#expression');
const decimalButton = document.querySelector('#decimal');

// The three parts of an operation. Numbers are kept as strings while typing.
let firstNumber = '';
let operator = null;
let secondNumber = '';
let showingResult = false;

// ----- Math -----
const add = (a, b) => a + b;
const subtract = (a, b) => a - b;
const multiply = (a, b) => a * b;
const divide = (a, b) => a / b;

function operate(op, a, b) {
  switch (op) {
    case '+': return add(a, b);
    case '-': return subtract(a, b);
    case '*': return multiply(a, b);
    case '/': return divide(a, b);
  }
}

// ----- Display -----
function format(value) {
  if (value.length <= MAX_LENGTH + 1) return value;

  // Round long decimals; use scientific notation only if that still won't fit.
  const rounded = String(Number(Number(value).toPrecision(10)));
  return rounded.length <= MAX_LENGTH + 1 ? rounded : Number(value).toExponential(6);
}

function updateDisplay(value) {
  display.classList.remove('message');
  display.textContent = format(value);
  expression.textContent = operator ? `${format(firstNumber)} ${SYMBOLS[operator]}` : '';

  const typing = operator ? secondNumber : firstNumber;
  decimalButton.disabled = !showingResult && typing.includes('.');
}

function showError(message) {
  clearAll();
  showingResult = true;
  updateDisplay('0');
  display.textContent = message;
  display.classList.add('message');
}

// ----- Input -----
function appendTo(number, char) {
  if (char === '.') {
    if (number.includes('.')) return number;
    return (number || '0') + '.';
  }
  if (number === '0') return char;
  if (number.length >= MAX_LENGTH) return number;
  return number + char;
}

function inputCharacter(char) {
  // Typing after a result (or an error) starts a new calculation.
  if (showingResult && !operator) clearAll();

  if (operator) {
    secondNumber = appendTo(secondNumber, char);
    updateDisplay(secondNumber);
  } else {
    firstNumber = appendTo(firstNumber, char);
    updateDisplay(firstNumber);
  }
}

function evaluate() {
  const a = Number(firstNumber);
  const b = Number(secondNumber);

  if (operator === '/' && b === 0) {
    showError('Divide by zero? Nice try.');
    return false;
  }

  const result = operate(operator, a, b);

  if (!Number.isFinite(result)) {
    showError('Too big. Calm down.');
    return false;
  }

  // 12 significant digits hides noise such as 0.1 + 0.2 = 0.30000000000000004
  firstNumber = String(Number(result.toPrecision(12)));
  secondNumber = '';
  operator = null;
  showingResult = true;
  return true;
}

function chooseOperator(nextOperator) {
  if (firstNumber === '') return;

  // Only evaluate if the user has actually typed a second number.
  if (secondNumber !== '' && !evaluate()) return;

  firstNumber = String(Number(firstNumber)); // turns "12." into "12"
  operator = nextOperator;
  showingResult = false;
  updateDisplay(firstNumber);
}

function pressEquals() {
  if (!operator || secondNumber === '') return;
  if (evaluate()) updateDisplay(firstNumber);
}

function clearAll() {
  firstNumber = '';
  operator = null;
  secondNumber = '';
  showingResult = false;
  updateDisplay('0');
}

function backspace() {
  // Results and error messages aren't user input, so there's nothing to undo.
  if (showingResult && !operator) return;

  if (operator) {
    if (secondNumber === '') return;
    secondNumber = secondNumber.slice(0, -1);
    updateDisplay(secondNumber || '0');
  } else {
    firstNumber = firstNumber.slice(0, -1);
    updateDisplay(firstNumber || '0');
  }
}

// ----- Events -----
document.querySelector('.keys').addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;

  const { digit, operator: op, action } = button.dataset;

  if (digit) inputCharacter(digit);
  else if (op) chooseOperator(op);
  else if (action === 'decimal') inputCharacter('.');
  else if (action === 'equals') pressEquals();
  else if (action === 'clear') clearAll();
  else if (action === 'backspace') backspace();
});

document.addEventListener('keydown', (event) => {
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  const { key } = event;

  if (/^[0-9.]$/.test(key)) inputCharacter(key);
  else if (key in SYMBOLS) chooseOperator(key);
  else if (key === 'Enter' || key === '=') pressEquals();
  else if (key === 'Backspace') backspace();
  else if (key === 'Escape' || key.toLowerCase() === 'c') clearAll();
  else return;

  // Stops Enter from also "clicking" a focused button, and "/" from opening search.
  event.preventDefault();
});
