// Serves the site and opens it in a browser, for the *-in-browser.cjs scripts.
const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
const { chromium } = require("playwright");

const ROOT = path.join(__dirname, "../..");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css" };

exports.open = async function (contextOptions) {
  const server = http.createServer((req, res) => {
    let file = path.join(ROOT, decodeURIComponent(new URL(req.url, "http://x").pathname));
    if (file.endsWith("/")) file += "index.html";
    if (!file.startsWith(ROOT) || !fs.existsSync(file)) return res.writeHead(404).end();
    res.writeHead(200, { "Content-Type": TYPES[path.extname(file)] || "application/octet-stream" }).end(fs.readFileSync(file));
  });
  await new Promise((done) => server.listen(0, done));

  const chrome = ["/usr/local/bin/google-chrome", "/usr/bin/google-chrome"].some(fs.existsSync);
  const browser = await chromium.launch({ channel: chrome ? "chrome" : undefined });
  const context = await browser.newContext(Object.assign({ viewport: { width: 1440, height: 900 } }, contextOptions));
  const page = await context.newPage();

  const problems = [];
  page.on("pageerror", (e) => problems.push(e.message));
  // Failed requests are logged by the browser itself; the scripts check how the page reports them.
  page.on("console", (m) => m.type() === "error" && !/Failed to load resource|CORS policy/.test(m.text()) && problems.push(m.text()));

  return {
    page,
    context,
    problems,
    base: "http://localhost:" + server.address().port,
    close: async () => {
      await context.close();
      await browser.close();
      server.close();
    },
  };
};
