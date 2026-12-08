# Loan EMI Calculator — Credit Samadhaan Stage 2 Assessment

A full-stack **Loan EMI Calculator** built with **Node.js**, **Express.js**, **Zod**, and **React.js (Vite)**. All financial calculations are executed exclusively on the backend REST API using the standard reducing-balance EMI formula, with strict Zod request validation, centralized error handling, unit and Supertest integration tests, and a clean fintech-inspired React frontend integrated via Axios.

---

## 1. Features

- **Backend-Authoritative EMI Engine**: Computes Monthly EMI, Total Interest Payable, Total Payment, and Total Months using full floating-point precision internally and two-decimal monetary rounding.
- **Zero-Interest & Decimal Support**: Supports `0%` interest loans (avoiding division by zero), decimal interest rates (e.g., `8.5%`, `9.25%`), and decimal tenures (e.g., `2.5` years).
- **Strict Zod Request Validation**: Rejects missing fields, non-numeric strings, `null`, `NaN`, `Infinity`, and out-of-range values with structured `400` validation responses.
- **Centralized Error Handling**: Handles `ApiError` exceptions, malformed JSON payloads, unknown routes (`404`), and unexpected server errors (`500`) without leaking stack traces.
- **Security Best Practices**: Uses `helmet`, configured `cors`, and `express.json({ limit: '10kb' })`.
- **Responsive Fintech Frontend**: Clean React UI with inline validation, loading state, duplicate-submission prevention, API error preservation, INR (`en-IN`) formatting, and a Principal vs. Interest donut/progress breakdown.
- **Comprehensive Test Suite**: Vitest unit tests for calculation logic and Supertest integration tests for every API endpoint and edge case.

---

## 2. Technology Stack

### Backend
- **Node.js** & **Express.js** (ES Modules, JavaScript ES6+)
- **Zod** for request schema validation
- **Helmet** & **CORS** for HTTP security headers and origin control
- **dotenv** for environment configuration

### Frontend
- **React.js** (JavaScript ES6+)
- **Vite** build tool
- **CSS3** (custom properties, responsive Grid & Flexbox)
- **Axios** for REST API communication
- **Lucide React** for UI icons
- **Intl.NumberFormat** (`en-IN` / INR) for currency formatting

### Testing
- **Vitest** for unit and integration test execution
- **Supertest** for HTTP endpoint integration testing

---

## 3. Project Architecture

The backend follows a modular, layered separation of concerns:

- **Routes (`server/src/routes/`)**: Defines HTTP routes and attaches validation middleware.
- **Validators (`server/src/validators/`)**: Defines strict Zod schemas for incoming payloads.
- **Middlewares (`server/src/middlewares/`)**: Reusable request validation, 404 route-not-found, and centralized error handling.
- **Controllers (`server/src/controllers/`)**: Lightweight HTTP adapters that pass validated data to services and return standardized JSON responses.
- **Services (`server/src/services/`)**: Framework-independent business logic containing the EMI calculation engine.
- **Utils (`server/src/utils/`)**: Reusable `ApiError` operational error class.

The frontend isolates API transport (`client/src/services/emiApi.js`) and form/API state (`client/src/hooks/useEmiCalculator.js`) from presentational components.

---

## 4. Folder Structure

```text
loan-emi-calculator/
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── EMIResult.jsx
│   │   │   ├── Header.jsx
│   │   │   ├── LoanForm.jsx
│   │   │   └── ResultBreakdown.jsx
│   │   ├── hooks/
│   │   │   └── useEmiCalculator.js
│   │   ├── services/
│   │   │   └── emiApi.js
│   │   ├── utils/
│   │   │   └── currencyFormatter.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── server/
│   ├── src/
│   │   ├── controllers/
│   │   │   └── emi.controller.js
│   │   ├── middlewares/
│   │   │   ├── error.middleware.js
│   │   │   ├── notFound.middleware.js
│   │   │   └── validate.middleware.js
│   │   ├── routes/
│   │   │   └── emi.routes.js
│   │   ├── services/
│   │   │   └── emi.service.js
│   │   ├── utils/
│   │   │   └── ApiError.js
│   │   ├── validators/
│   │   │   └── emi.validator.js
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/
│   │   ├── emi.api.test.js
│   │   └── emi.service.test.js
│   ├── .env.example
│   └── package.json
├── .gitignore
├── package.json
└── README.md
```

---

## 5. Installation Instructions

### Prerequisites
- Node.js v18 or higher
- npm v9 or higher

### Clone & Install Dependencies

```bash
git clone <repository-url>
cd loan-emi-calculator
npm run install:all
```

Or install manually per package:

```bash
cd server && npm install
cd ../client && npm install
```

---

## 6. Environment Variables

### Backend (`server/.env`)

Copy `server/.env.example` to `server/.env`:

```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

### Frontend (`client/.env`)

Copy `client/.env.example` to `client/.env`:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

---

## 7. Running the Application Locally

### Run Backend API

```bash
npm run dev:server
# or: cd server && npm run dev
```

The API server runs on `http://localhost:5000`.

### Run Frontend Application

In a separate terminal:

```bash
npm run dev:client
# or: cd client && npm run dev
```

The React app runs on `http://localhost:5173`.

---

## 8. API Endpoint Documentation

### Health Check

- **Endpoint**: `GET /api/health`
- **Description**: Verifies that the API server is running.

**Success Response (`200 OK`)**

```json
{
  "success": true,
  "message": "Loan EMI Calculator API is running"
}
```

### Calculate Loan EMI

- **Endpoint**: `POST /api/emi/calculate`
- **Content-Type**: `application/json`

**Sample Request**

```json
{
  "loanAmount": 1000000,
  "interestRate": 8.5,
  "tenure": 5
}
```

**Sample Success Response (`200 OK`)**

```json
{
  "success": true,
  "message": "EMI calculated successfully",
  "data": {
    "loanAmount": 1000000,
    "interestRate": 8.5,
    "tenure": 5,
    "totalMonths": 60,
    "monthlyEmi": 20516.53,
    "totalInterest": 230991.88,
    "totalPayment": 1230991.88
  }
}
```

**Sample Validation Error Response (`400 Bad Request`)**

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "loanAmount",
      "message": "Loan amount must be greater than zero"
    }
  ]
}
```

**Sample Malformed JSON Response (`400 Bad Request`)**

```json
{
  "success": false,
  "message": "Invalid JSON payload",
  "errors": [
    {
      "field": "body",
      "message": "Malformed JSON in request body"
    }
  ]
}
```

**Unknown Route Response (`404 Not Found`)**

```json
{
  "success": false,
  "message": "Route not found: GET /api/unknown",
  "errors": []
}
```

---

## 9. EMI Calculation Formula

The backend uses the standard **reducing-balance EMI formula**:

$$\text{EMI} = \frac{P \times r \times (1 + r)^n}{(1 + r)^n - 1}$$

Where:
- **$P$** = Principal Loan Amount
- **$r$** = Monthly Interest Rate = $\frac{\text{Annual Interest Rate}}{12 \times 100}$
- **$n$** = Total Monthly Instalments = $\text{Tenure (Years)} \times 12$

### Zero-Interest Handling ($r = 0$)

$$\text{EMI} = \frac{P}{n}$$

- $\text{Total Payment} = P$
- $\text{Total Interest} = 0$

### Derived Totals

- $\text{Total Payment} = \text{EMI} \times n$ (computed with full internal precision, rounded to 2 decimal places)
- $\text{Total Interest} = \text{Total Payment} - P$

---

## 10. Validation Rules

| Field | Type | Required | Constraints |
| --- | --- | --- | --- |
| `loanAmount` | Finite JSON Number | Yes | `> 0` and `<= 100,000,000` (₹10 Crore configurable max) |
| `interestRate` | Finite JSON Number | Yes | `>= 0` and `<= 100` (decimals supported) |
| `tenure` | Finite JSON Number | Yes | `> 0` and `<= 50` years (decimals supported) |

String numbers, empty strings, `null`, `NaN`, and `Infinity` are rejected cleanly with `400 Bad Request`.

---

## 11. Testing Instructions

Run all backend unit tests and Supertest API integration tests:

```bash
npm test
# or: cd server && npm test
```

Run client linter:

```bash
npm run lint:client
```

---

## 12. Production Build Instructions

Build the React frontend into `client/dist/`:

```bash
npm run build
# or: cd client && npm run build
```

Start the backend API in production mode:

```bash
npm run start:server
# or: cd server && NODE_ENV=production npm start
```
