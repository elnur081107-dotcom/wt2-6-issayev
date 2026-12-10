# Road-Trip Cost Calculator

Web application built with Node.js for calculating road-trip fuel and total travel costs, viewing calculation history, and querying results via a JSON API.

## Project Structure

* `server.js` — HTTP server and route handling
* `lib/calculator.js` — trip cost, fuel consumption, per-passenger cost, and round-trip calculations
* `lib/validate.js` — input validation for form and API requests
* `lib/storage.js` — reading and saving calculation history in `data/history.json`
* `lib/http-utils.js` — HTTP response helpers and static file handling
* `public/index.html` and `public/style.css` — user interface and styling
* `tests/calculator.test.js` — unit tests for calculation logic
* `data/history.json` — persisted calculation history
* `docs/screenshots/` — UI and API screenshots (`form.png`, `result.png`, `error-400.png`, `api-calculate.png`)

## Running Locally

1. Install dependencies:
   ```bash
   npm install
npm start
