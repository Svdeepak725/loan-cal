# General Loan EMI Predictor

A responsive React + Vite calculator that estimates a loan's monthly EMI, total interest and total repayment. Users type their own amount, annual interest rate and repayment tenure. No loan category or loan type is required.

## Features

- Manual inputs for loan amount, annual interest rate and tenure.
- Tenure can be entered in whole years or whole months.
- Live field validation after a field is touched, plus full-form validation on submit.
- Required-field, numeric-format, finite-number, positive-value, range and decimal-precision checks.
- Rejects malformed comma grouping, letters, symbols, negative values and fractional tenure.
- Loan amount: ₹1 to ₹100 crore, up to 2 decimal places.
- Annual interest rate: 0% to 100%, up to 2 decimal places. Zero-interest loans are supported.
- Tenure: 1 to 360 months (up to 30 years).
- Clear/reset action and recalculation when inputs change.
- Results: monthly EMI, total interest and total repayment.
- Accessible labels, inline error messages and responsive layout.

## Run locally

Requirements: Node.js 18+ and npm.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173`).

## Production build

```bash
npm run build
npm run preview
```

## EMI formula

For principal `P`, monthly interest rate `r` and number of monthly payments `n`:

`EMI = P × r × (1 + r)^n / ((1 + r)^n − 1)`

The monthly rate is annual interest rate divided by 12 and 100. When the annual rate is 0%, EMI is `P / n`.

> This calculator provides an estimate. Lender fees, rate changes and payment rounding may affect actual repayments.


## Number input formats

- **Loan amount:** accepts ungrouped numbers (`500000`), Indian comma grouping (`5,00,000`), international comma grouping (`500,000`), and up to two decimal places (`5,00,000.50`).
- **Annual interest rate:** accepts whole numbers and decimals up to two places (`8`, `8.5`, `8.75`). A zero-percent rate is supported.
- **Tenure:** accepts positive whole numbers only, with years or months selected separately.

Comma separators are removed before calculations. Invalid grouping, negative values, excess decimal places, and values outside the supported limits are rejected with field-level messages.
