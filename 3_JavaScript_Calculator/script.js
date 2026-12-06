const display = document.getElementById('display');
const previousOperand = document.getElementById('previousOperand');

let currentExpression = '';
let isError = false;

function updateScreen(value) {
    display.value = value;
}

function appendNumber(num) {
    if (isError) {
        currentExpression = '';
        isError = false;
    }
    if (currentExpression === '0' && num === '0') return;
    if (currentExpression === '0' && num !== '.') {
        currentExpression = num;
    } else {
        currentExpression += num;
    }
    updateScreen(currentExpression);
}

function appendDecimal() {
    if (isError) {
        currentExpression = '0.';
        isError = false;
        updateScreen(currentExpression);
        return;
    }
    // Split by operators to check if current number already has a decimal
    const parts = currentExpression.split(/[+\-*/%]/);
    const lastPart = parts[parts.length - 1];
    if (!lastPart.includes('.')) {
        currentExpression += lastPart === '' ? '0.' : '.';
        updateScreen(currentExpression);
    }
}

function appendOperator(op) {
    if (isError) return;
    if (currentExpression === '') {
        if (op === '-') {
            currentExpression = '-';
            updateScreen(currentExpression);
        }
        return;
    }
    const lastChar = currentExpression.slice(-1);
    if (['+', '-', '*', '/', '%'].includes(lastChar)) {
        // Replace trailing operator to prevent invalid syntax like "5+*"
        currentExpression = currentExpression.slice(0, -1) + op;
    } else {
        currentExpression += op;
    }
    updateScreen(currentExpression);
}

function clearDisplay() {
    currentExpression = '';
    previousOperand.textContent = '';
    isError = false;
    updateScreen('0');
}

function deleteLast() {
    if (isError) {
        clearDisplay();
        return;
    }
    currentExpression = currentExpression.slice(0, -1);
    updateScreen(currentExpression === '' ? '0' : currentExpression);
}

function calculateResult() {
    if (isError || currentExpression === '') return;

    const lastChar = currentExpression.slice(-1);
    if (['+', '-', '*', '/', '%'].includes(lastChar)) {
        currentExpression = currentExpression.slice(0, -1);
    }

    try {
        // Validate allowed characters only
        if (!/^[0-9+\-*/%.()\s]+$/.test(currentExpression)) {
            throw new Error('Invalid Input');
        }

        const result = Function('"use strict"; return (' + currentExpression + ')')();

        if (!isFinite(result) || isNaN(result)) {
            throw new Error('Cannot divide by zero');
        }

        previousOperand.textContent = currentExpression + ' =';
        // Round floating point precision issues (e.g., 0.1 + 0.2)
        const formattedResult = Number(result.toFixed(8)).toString();
        currentExpression = formattedResult;
        updateScreen(formattedResult);
    } catch (err) {
        previousOperand.textContent = currentExpression;
        updateScreen(err.message === 'Cannot divide by zero' ? 'Error: Div by 0' : 'Syntax Error');
        isError = true;
    }
}

// Keyboard support for practical demo
document.addEventListener('keydown', (e) => {
    if (e.key >= '0' && e.key <= '9') appendNumber(e.key);
    else if (e.key === '.') appendDecimal();
    else if (['+', '-', '*', '/', '%'].includes(e.key)) appendOperator(e.key);
    else if (e.key === 'Enter' || e.key === '=') {
        e.preventDefault();
        calculateResult();
    } else if (e.key === 'Backspace') deleteLast();
    else if (e.key === 'Escape') clearDisplay();
});
