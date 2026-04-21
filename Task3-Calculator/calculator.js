// ===========================
// VARIABLES
// ===========================
var currentInput = '';   // stores what user is typing
var expression   = '';   // stores full expression shown on top
var justCalculated = false; // tracks if = was just pressed

// ===========================
// GET DISPLAY ELEMENTS
// ===========================
var resultDisplay    = document.getElementById('result');
var expressionDisplay = document.getElementById('expression');

// ===========================
// UPDATE DISPLAY FUNCTION
// ===========================
function updateDisplay(value, expr) {
  resultDisplay.textContent    = value;
  expressionDisplay.textContent = expr;
}

// ===========================
// EVENT LISTENERS — NUMBER BUTTONS
// ===========================
var numberButtons = document.querySelectorAll('.btn-number');

// Loop through all number buttons and add event listener
for (var i = 0; i < numberButtons.length; i++) {
  numberButtons[i].addEventListener('click', function() {
    var value = this.getAttribute('data-value');

    // If = was just pressed and user types a number, start fresh
    if (justCalculated) {
      currentInput  = '';
      expression    = '';
      justCalculated = false;
    }

    // Prevent multiple dots in one number
    if (value === '.') {
      // Get the last number in the expression
      var parts = currentInput.split(/[\+\-\*\/\%]/);
      var lastPart = parts[parts.length - 1];
      if (lastPart.includes('.')) {
        return; // already has a dot, do nothing
      }
      // If no number before dot, add 0 first
      if (lastPart === '' || lastPart === undefined) {
        value = '0.';
      }
    }

    // Add value to current input
    currentInput += value;
    updateDisplay(currentInput, expression);
  });
}

// ===========================
// EVENT LISTENERS — OPERATOR BUTTONS
// ===========================
var operatorButtons = document.querySelectorAll('.btn-operator');

// Loop through all operator buttons and add event listener
for (var j = 0; j < operatorButtons.length; j++) {
  operatorButtons[j].addEventListener('click', function() {
    var op = this.getAttribute('data-value');

    // If nothing typed, do nothing
    if (currentInput === '' && expression === '') {
      return;
    }

    // If = was just calculated, continue with result
    if (justCalculated) {
      expression     = currentInput;
      justCalculated = false;
    }

    // If input is not empty, append to expression
    if (currentInput !== '') {
      expression   += currentInput;
      currentInput  = '';
    }

    // Replace last operator if pressed again
    var lastChar = expression[expression.length - 1];
    if (lastChar === '+' || lastChar === '-' || lastChar === '*' || lastChar === '/' || lastChar === '%') {
      expression = expression.slice(0, -1);
    }

    // Add the operator to expression
    expression += op;

    // Show the operator symbol on display
    var displayOp = op;
    if (op === '*') { displayOp = '×'; }
    if (op === '/') { displayOp = '÷'; }
    if (op === '-') { displayOp = '−'; }

    var displayExpr = expression;
    displayExpr = displayExpr.replace(/\*/g, '×').replace(/\//g, '÷').replace(/-/g, '−');

    updateDisplay(currentInput || '0', displayExpr);
  });
}

// ===========================
// EVENT LISTENER — EQUALS BUTTON
// ===========================
document.getElementById('equals').addEventListener('click', function() {

  // If nothing to calculate, do nothing
  if (expression === '' && currentInput === '') {
    return;
  }

  // Build full expression to evaluate
  var fullExpression = expression + currentInput;

  // If expression ends with operator, remove it
  var lastChar = fullExpression[fullExpression.length - 1];
  if (lastChar === '+' || lastChar === '-' || lastChar === '*' || lastChar === '/' || lastChar === '%') {
    fullExpression = fullExpression.slice(0, -1);
  }

  // If nothing to evaluate
  if (fullExpression === '') {
    return;
  }

  // Show expression on top display
  var displayExpr = fullExpression;
  displayExpr = displayExpr.replace(/\*/g, '×').replace(/\//g, '÷').replace(/-/g, '−');
  expressionDisplay.textContent = displayExpr + ' =';

  // ── Calculate using if-else ──
  var result;

  try {
    // Evaluate the expression
    result = eval(fullExpression);

    // If result is undefined or NaN
    if (result === undefined || isNaN(result)) {
      resultDisplay.textContent = 'Error';
      currentInput  = '';
      expression    = '';
      return;
    }

    // If division by zero
    if (!isFinite(result)) {
      resultDisplay.textContent = 'Error';
      currentInput  = '';
      expression    = '';
      return;
    }

    // Round to avoid floating point issues (e.g. 0.1 + 0.2 = 0.30000000001)
    result = parseFloat(result.toFixed(10));

    // Remove trailing zeros after decimal
    result = +result;

    // Show result
    resultDisplay.textContent = result;

    // Store result as current input for next calculation
    currentInput   = String(result);
    expression     = '';
    justCalculated = true;

  } catch (error) {
    // If any error in evaluation
    resultDisplay.textContent = 'Error';
    currentInput  = '';
    expression    = '';
  }
});

// ===========================
// EVENT LISTENER — CLEAR (AC) BUTTON
// ===========================
document.getElementById('clear').addEventListener('click', function() {
  // Clear everything
  currentInput   = '';
  expression     = '';
  justCalculated = false;
  updateDisplay('0', '');
});

// ===========================
// EVENT LISTENER — DELETE (⌫) BUTTON
// ===========================
document.getElementById('delete').addEventListener('click', function() {

  // If = was just pressed, clear everything
  if (justCalculated) {
    currentInput   = '';
    expression     = '';
    justCalculated = false;
    updateDisplay('0', '');
    return;
  }

  // If currentInput has characters, delete last character
  if (currentInput.length > 0) {
    currentInput = currentInput.slice(0, -1);

    // If currentInput is empty after delete
    if (currentInput === '') {
      updateDisplay('0', expression.replace(/\*/g, '×').replace(/\//g, '÷').replace(/-/g, '−'));
    } else {
      updateDisplay(currentInput, expression.replace(/\*/g, '×').replace(/\//g, '÷').replace(/-/g, '−'));
    }
  } else if (expression.length > 0) {
    // If currentInput is empty but expression has chars, delete from expression
    expression = expression.slice(0, -1);
    updateDisplay('0', expression.replace(/\*/g, '×').replace(/\//g, '÷').replace(/-/g, '−'));
  }
});

// ===========================
// KEYBOARD SUPPORT
// ===========================
document.addEventListener('keydown', function(event) {
  var key = event.key;

  // Number keys 0-9
  if (key >= '0' && key <= '9') {
    document.querySelector('[data-value="' + key + '"]').click();
  }

  // Dot
  else if (key === '.') {
    document.querySelector('[data-value="."]').click();
  }

  // Operators
  else if (key === '+') { document.querySelector('[data-value="+"]').click(); }
  else if (key === '-') { document.querySelector('[data-value="-"]').click(); }
  else if (key === '*') { document.querySelector('[data-value="*"]').click(); }
  else if (key === '/') {
    event.preventDefault();
    document.querySelector('[data-value="/"]').click();
  }
  else if (key === '%') { document.querySelector('[data-value="%"]').click(); }

  // Enter or = for equals
  else if (key === 'Enter' || key === '=') {
    document.getElementById('equals').click();
  }

  // Backspace for delete
  else if (key === 'Backspace') {
    document.getElementById('delete').click();
  }

  // Escape for clear
  else if (key === 'Escape') {
    document.getElementById('clear').click();
  }
});