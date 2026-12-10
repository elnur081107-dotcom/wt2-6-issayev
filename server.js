import http from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { calculateRoadTrip } from "./lib/calculator.js";
import { validateTripInput } from "./lib/validate.js";
import { appendHistoryEntry, clearHistory, getHistory } from "./lib/storage.js";
import {
  escapeHtml,
  parseQuery,
  PayloadTooLargeError,
  readFormBody,
  sendHtml,
  sendJson
} from "./lib/http-utils.js";

const PORT = Number(process.env.PORT) || 3000;
const STUDENT_NAME = "Elnur Issayev";
const STUDENT_ID = "254849";
const VARIANT_INFO = "Variant 6: Travel Planner (Road-Trip Cost)";

function renderLayout(title, bodyHtml) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(title)}</title>
  <link rel="stylesheet" href="/style.css">
</head>
<body>
  <div class="container">
    <header>
      <h1>${escapeHtml(title)}</h1>
      <nav>
        <a href="/">Calculator</a>
        <a href="/about">About</a>
        <a href="/api/history">History JSON</a>
        <a href="/api/history.csv">Export CSV</a>
      </nav>
    </header>
    <main>${bodyHtml}</main>
  </div>
  <footer>
    ${escapeHtml(STUDENT_NAME)} · Student ID: ${escapeHtml(STUDENT_ID)} · ${escapeHtml(VARIANT_INFO)}
  </footer>
</body>
</html>`;
}

function renderFormWithErrors(values, errors) {
  const fields = [
    { name: "distance", label: "Distance (km)", step: "0.1", min: "0.1", max: "10000" },
    { name: "consumption", label: "Fuel Consumption (L / 100 km)", step: "0.1", min: "0.1", max: "100" },
    { name: "fuelPrice", label: "Fuel Price (KZT / L)", step: "0.1", min: "1", max: "5000" },
    { name: "passengers", label: "Passengers", step: "1", min: "1", max: "50" },
    { name: "tollCosts", label: "Toll Costs (KZT)", step: "1", min: "0", max: "1000000" }
  ];

  const errorList = Object.values(errors)
    .map((msg) => `<li>${escapeHtml(msg)}</li>`)
    .join("");

  const inputsHtml = fields
    .map((f) => {
      const val = escapeHtml(values[f.name] ?? "");
      const err = errors[f.name]
        ? `<div class="field-error">${escapeHtml(errors[f.name])}</div>`
        : "";
      return `<div class="form-group">
        <label for="${f.name}">${escapeHtml(f.label)}</label>
        <input id="${f.name}" name="${f.name}" type="number" step="${f.step}" min="${f.min}" max="${f.max}" required value="${val}">
        ${err}
      </div>`;
    })
    .join("");

  return renderLayout(
    "Validation Error — Road-Trip Calculator",
    `<div class="error-banner">
      <strong>Please fix the following errors:</strong>
      <ul>${errorList}</ul>
    </div>
    <section class="card">
      <form method="POST" action="/calculate">
        ${inputsHtml}
        <button type="submit">Calculate Trip Cost</button>
      </form>
    </section>`
  );
}

function renderResultPage(input, result, recentHistory) {
  const rows = recentHistory
    .map(
      (item) => `<tr>
        <td>${escapeHtml(item.input.distance)} km</td>
        <td>${escapeHtml(item.result.fuelNeeded)} L</td>
        <td>${escapeHtml(item.result.totalCost)} KZT</td>
        <td>${escapeHtml(item.result.costPerPassenger)} KZT</td>
        <td><span class="badge badge-${escapeHtml(item.result.category)}">${escapeHtml(item.result.categoryLabel)}</span></td>
      </tr>`
    )
    .join("");

  return renderLayout(
    "Trip Cost Result",
    `<section class="card">
      <p><span class="badge badge-${escapeHtml(result.category)}">${escapeHtml(result.categoryLabel)}</span></p>
      <table>
        <tbody>
          <tr><th>Distance</th><td>${escapeHtml(input.distance)} km</td></tr>
          <tr><th>Consumption</th><td>${escapeHtml(input.consumption)} L/100 km</td></tr>
          <tr><th>Fuel Price</th><td>${escapeHtml(input.fuelPrice)} KZT/L</td></tr>
          <tr><th>Passengers</th><td>${escapeHtml(input.passengers)}</td></tr>
          <tr><th>Toll Costs</th><td>${escapeHtml(input.tollCosts)} KZT</td></tr>
          <tr><th>Fuel Needed</th><td><strong>${escapeHtml(result.fuelNeeded)} L</strong></td></tr>
          <tr><th>Total Cost</th><td><strong>${escapeHtml(result.totalCost)} KZT</strong></td></tr>
          <tr><th>Cost per Passenger</th><td><strong>${escapeHtml(result.costPerPassenger)} KZT</strong></td></tr>
          <tr><th>Round-Trip Cost</th><td><strong>${escapeHtml(result.roundTripCost)} KZT</strong></td></tr>
        </tbody>
      </table>
      <p style="margin-top: 16px;"><a class="btn" href="/">Calculate again</a></p>
    </section>
    <section class="card">
      <h2>Last 10 Calculations</h2>
      <table>
        <thead>
          <tr>
            <th>Distance</th>
            <th>Fuel</th>
            <th>Total</th>
            <th>Per Person</th>
            <th>Category</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </section>`
  );
}

const routes = new Map([
  [
    "GET /",
    async (_req, res) => {
      const html = await readFile(path.resolve("public/index.html"), "utf8");
      sendHtml(res, 200, html);
    }
  ],
  [
    "GET /style.css",
    async (_req, res) => {
      const css = await readFile(path.resolve("public/style.css"), "utf8");
      res.writeHead(200, { "Content-Type": "text/css; charset=utf-8" });
      res.end(css);
    }
  ],
  [
    "GET /about",
    async (_req, res) => {
      const html = renderLayout(
        "About Project",
        `<section class="card">
          <p><strong>Student:</strong> ${escapeHtml(STUDENT_NAME)}</p>
          <p><strong>Student ID:</strong> ${escapeHtml(STUDENT_ID)}</p>
          <p><strong>Variant:</strong> ${escapeHtml(VARIANT_INFO)}</p>
          <p><strong>Course:</strong> Web Technologies 2 (Back End) — WT (B) 1208</p>
        </section>`
      );
      sendHtml(res, 200, html);
    }
  ],
  [
    "POST /calculate",
    async (req, res) => {
      const rawBody = await readFormBody(req);
      const validation = validateTripInput(rawBody);
      if (!validation.ok) {
        sendHtml(res, 400, renderFormWithErrors(validation.values, validation.errors));
        return;
      }
      const result = calculateRoadTrip(validation.values);
      await appendHistoryEntry(validation.values, result);
      const recent = await getHistory(10);
      sendHtml(res, 200, renderResultPage(validation.values, result, recent));
    }
  ],
  [
    "GET /api/calculate",
    async (_req, res, urlObj) => {
      const rawQuery = parseQuery(urlObj);
      const validation = validateTripInput(rawQuery);
      if (!validation.ok) {
        sendJson(res, 400, {
          error: "ValidationError",
          details: validation.errors
        });
        return;
      }
      const result = calculateRoadTrip(validation.values);
      const record = await appendHistoryEntry(validation.values, result);
      sendJson(res, 200, {
        input: validation.values,
        result,
        calculatedAt: record.createdAt
      });
    }
  ],
  [
    "GET /api/history",
    async (_req, res, urlObj) => {
      const limitParam = urlObj.searchParams.get("limit");
      let limit = 20;
      if (limitParam !== null) {
        const parsed = Number(limitParam);
        if (!Number.isInteger(parsed) || parsed < 1 || parsed > 100 || limitParam.trim() === "") {
          sendJson(res, 400, {
            error: "ValidationError",
            details: { limit: "Limit must be an integer between 1 and 100" }
          });
          return;
        }
        limit = parsed;
      }
      const items = await getHistory(limit);
      sendJson(res, 200, items);
    }
  ],
  [
    "GET /api/history.csv",
    async (_req, res) => {
      const items = await getHistory(100);
      const header = "id,distance,consumption,fuelPrice,passengers,tollCosts,fuelNeeded,totalCost,costPerPassenger,roundTripCost,category,createdAt";
      const lines = items.map((item) =>
        [
          item.id,
          item.input.distance,
          item.input.consumption,
          item.input.fuelPrice,
          item.input.passengers,
          item.input.tollCosts,
          item.result.fuelNeeded,
          item.result.totalCost,
          item.result.costPerPassenger,
          item.result.roundTripCost,
          item.result.category,
          item.createdAt
        ].join(",")
      );
      res.writeHead(200, {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="history.csv"'
      });
      res.end(`${[header, ...lines].join("\n")}\n`);
    }
  ],
  [
    "DELETE /api/history",
    async (_req, res) => {
      await clearHistory();
      res.writeHead(204);
      res.end();
    }
  ]
]);

const knownPaths = new Map();
for (const key of routes.keys()) {
  const [method, routePath] = key.split(" ");
  if (!knownPaths.has(routePath)) {
    knownPaths.set(routePath, []);
  }
  knownPaths.get(routePath).push(method);
}

const server = http.createServer(async (req, res) => {
  const start = performance.now();
  const urlObj = new URL(req.url || "/", "http://localhost");
  const pathname = urlObj.pathname;
  const method = req.method || "GET";

  res.on("finish", () => {
    const durationMs = (performance.now() - start).toFixed(1);
    console.log(`${new Date().toISOString()} ${method} ${pathname} ${res.statusCode} ${durationMs}ms`);
  });

  try {
    const handler = routes.get(`${method} ${pathname}`);
    if (handler) {
      await handler(req, res, urlObj);
      return;
    }

    if (knownPaths.has(pathname)) {
      const allowHeader = knownPaths.get(pathname).join(", ");
      if (pathname.startsWith("/api/")) {
        sendJson(res, 405, { error: "MethodNotAllowed", allowed: knownPaths.get(pathname) }, { Allow: allowHeader });
      } else {
        sendHtml(
          res,
          405,
          renderLayout("405 Method Not Allowed", `<div class="card"><p>Allowed methods: ${escapeHtml(allowHeader)}</p></div>`),
          { Allow: allowHeader }
        );
      }
      return;
    }

    if (pathname.startsWith("/api/")) {
      sendJson(res, 404, { error: "NotFound", message: "API endpoint not found" });
    } else {
      sendHtml(
        res,
        404,
        renderLayout("404 Not Found", `<div class="card"><p>Page not found.</p><p><a href="/">Back to calculator</a></p></div>`)
      );
    }
  } catch (err) {
    if (err instanceof PayloadTooLargeError) {
      sendHtml(
        res,
        413,
        renderLayout("413 Payload Too Large", `<div class="error-banner">Request body exceeds 10 KB limit.</div>`)
      );
      return;
    }
    console.error(err);
    if (pathname.startsWith("/api/")) {
      sendJson(res, 500, { error: "InternalServerError", message: "Unexpected server error" });
    } else {
      sendHtml(
        res,
        500,
        renderLayout("500 Internal Server Error", `<div class="error-banner">Unexpected server error.</div>`)
      );
    }
  }
});

server.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
