/**
 * Optional zero-dependency Node.js local server for WebPulse AI.
 * Serves the static files (index.html, style.css, script.js) and provides
 * a /api/scrape?url=... proxy endpoint to bypass browser CORS restrictions.
 *
 * Run with: node server.js
 */

const http = require("http");
const fs = require("fs");
const path = require("path");
const { URL } = require("url");

const PORT = process.env.PORT || 3000;

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8"
};

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(payload));
}

function isBlockedHost(hostname) {
  const lower = hostname.toLowerCase();
  if (lower === "localhost" || lower === "127.0.0.1" || lower === "::1" || lower.endsWith(".local")) {
    return true;
  }
  // Block private IPv4 ranges
  if (/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|169\.254\.)/.test(lower)) {
    return true;
  }
  return false;
}

const server = http.createServer(async (req, res) => {
  const reqUrl = new URL(req.url, `http://localhost:${PORT}`);

  // API endpoint for server-side scraping
  if (reqUrl.pathname === "/api/scrape") {
    const target = reqUrl.searchParams.get("url");
    if (!target) {
      return sendJson(res, 400, { error: "Missing url query parameter" });
    }

    let parsedTarget;
    try {
      parsedTarget = new URL(target);
      if (parsedTarget.protocol !== "http:" && parsedTarget.protocol !== "https:") {
        return sendJson(res, 400, { error: "Only http and https URLs are supported" });
      }
      if (isBlockedHost(parsedTarget.hostname)) {
        return sendJson(res, 403, { error: "Local or private network URLs are blocked" });
      }
    } catch {
      return sendJson(res, 400, { error: "Invalid URL" });
    }

    try {
      const response = await fetch(parsedTarget.href, {
        headers: {
          "User-Agent": "WebPulseAI-Scraper/1.0 (+Assignment3)"
        },
        signal: AbortSignal.timeout(12000)
      });

      if (!response.ok) {
        return sendJson(res, response.status, { error: `Upstream returned HTTP ${response.status}` });
      }

      const html = await response.text();
      return sendJson(res, 200, { url: parsedTarget.href, html });
    } catch (err) {
      return sendJson(res, 502, { error: err.message || "Failed to fetch target URL" });
    }
  }

  // Serve static project files
  const safePath = reqUrl.pathname === "/" ? "/index.html" : reqUrl.pathname;
  const filePath = path.join(__dirname, path.normalize(safePath));

  if (!filePath.startsWith(__dirname)) {
    res.writeHead(403);
    return res.end("Forbidden");
  }

  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      return res.end("Not Found");
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { "Content-Type": MIME_TYPES[ext] || "application/octet-stream" });
    res.end(content);
  });
});

server.listen(PORT, () => {
  console.log(`WebPulse AI running at http://localhost:${PORT}`);
});
