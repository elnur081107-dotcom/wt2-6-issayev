# Road-Trip Cost & Trips Manager (Assignment 2)

Express 5 + EJS web application organized with MVC architecture (Routes, Controllers, Services, Repository) and JSON file persistence. The Assignment 1 calculator remains integrated as a dedicated page and JSON endpoint.

## Student Info
* **Name:** Elnur Issayev
* **Student ID / Repo:** `wt2-6-issayev`
* **Variant:** Variant 6 — Road-Trip Cost Calculator

## Running Locally
1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the server:
   ```bash
   npm start
   ```
3. Run in watch mode:
   ```bash
   npm run dev
   ```
4. Run unit tests:
   ```bash
   npm test
   ```

## Pages (EJS)
| Method | Path | Purpose | Status |
| :--- | :--- | :--- | :--- |
| GET | `/` | Home page | 200 |
| GET | `/trips` | List with search (`?q=`), filter (`?status=`), sort (`?sort=&order=`), pagination (`?page=&limit=`) | 200 / 400 |
| GET | `/trips/new` | Empty create form | 200 |
| POST | `/trips` | Create trip (PRG) | 303 / 400 / 409 |
| GET | `/trips/:id` | Trip details | 200 / 404 |
| GET | `/trips/:id/edit` | Edit form | 200 / 404 |
| POST | `/trips/:id` | Update trip (PRG) | 303 / 400 / 404 / 409 |
| POST | `/trips/:id/delete` | Delete trip with confirmation | 303 / 404 |
| GET | `/calculator` | A1 Road-Trip Calculator | 200 / 400 |
| GET | `/about` | Student & variant info | 200 |

## JSON API (Read-Only)
| Method | Path | Purpose | Status |
| :--- | :--- | :--- | :--- |
| GET | `/api/trips` | JSON list with same `q`, `status`, `sort`, `order`, `page`, `limit` | 200 / 400 |
| GET | `/api/trips/:id` | Single trip JSON | 200 / 404 |
| GET | `/api/calculate` | A1 calculator JSON result | 200 / 400 |

## Business Rule
In `services/trips.service.js`, trip titles must be unique (case-insensitive) across all stored trips. Attempting to create or rename a trip with an existing title throws a **409 Conflict** error, which renders the form again with the entered values and a clear message.

## Screenshots
Place screenshots in `docs/screenshots/`:
* list with filters
* form with errors
* details page
* 404 page
* `<script>alert(1)</script>` escaping test
