// Loads AI Lab's scripts outside a browser, for the tests in this folder.
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const AI = path.join(__dirname, "..");

module.exports = function load(extra) {
  const sandbox = Object.assign({ crypto, URL, AbortController, setTimeout, clearTimeout, console }, extra);
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  const run = (file) => vm.runInContext(fs.readFileSync(path.join(AI, file), "utf8"), sandbox, { filename: file });
  ["provider.js", "reviewer.js", "curriculum.js"].forEach(run);
  sandbox.AI_LESSONS.forEach((l) => run("lessons/" + l.file + ".js"));
  return sandbox;
};
