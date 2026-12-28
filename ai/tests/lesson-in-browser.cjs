// Plays one lesson in a real browser: failing conversation, review, retry, passing conversation, review.
// The AI company's replies are replaced with the lesson's samples, so no key is needed.
//   npm install --prefix /tmp/pw playwright
//   NODE_PATH=/tmp/pw/node_modules node ai/tests/lesson-in-browser.cjs clear-ask /tmp/shots
// Uses Google Chrome if it is installed. Otherwise run "npx playwright install chromium" first.
const fs = require("node:fs");
const path = require("node:path");
const { open } = require("./browser.cjs");
const load = require("./load.cjs");

const [id = "clear-ask", shots] = process.argv.slice(2);
(async () => {
  const lessons = load().AI_LESSONS;
  const index = lessons.findIndex((l) => l.id === id);
  const lesson = lessons[index];
  if (!lesson || lesson.draft) throw new Error("No finished lesson called " + id);

  const { page, base, problems, close } = await open();
  page.on("dialog", (d) => d.accept());

  let sample;
  let turn = 0;
  await page.route("https://generativelanguage.googleapis.com/**", (route) => {
    const headers = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "*" };
    if (route.request().method() === "OPTIONS") return route.fulfill({ status: 200, headers });
    if (route.request().url().includes("/models?")) {
      return route.fulfill({ headers, json: { models: [{ name: "models/gemini-flash-latest", supportedGenerationMethods: ["generateContent"] }] } });
    }
    const isReview = !!route.request().postDataJSON().generationConfig.responseMimeType;
    const text = isReview ? JSON.stringify(sample.review) : sample.messages.filter((m) => m.role === "assistant")[turn++].text;
    return route.fulfill({ headers, json: { candidates: [{ content: { parts: [{ text }] }, finishReason: "STOP" }] } });
  });

  const shot = (name) => shots && page.screenshot({ path: path.join(shots, id + "-" + name + ".png") });
  if (shots) fs.mkdirSync(shots, { recursive: true });

  async function play(kind, verdict) {
    sample = lesson.samples[kind];
    turn = 0;
    for (const m of sample.messages.filter((x) => x.role === "user")) {
      await page.fill("#composer", m.text);
      await page.click("#sendBtn");
      await page.waitForFunction(() => !document.querySelector(".waiting") && document.querySelector("#composer").value === "");
    }
    await page.click("#reviewBtn");
    await page.waitForSelector(".verdict");
    const got = await page.textContent(".verdict h2");
    if (got !== verdict) throw new Error(`The ${kind} sample gave "${got}", expected "${verdict}"`);
    await shot(kind);
  }

  try {
    await page.goto(base + "/ai/");
    // Through the menu, because the page saves its own state over anything put in storage here.
    await page.click("#menuBtn");
    await page.locator(".lesson-item").nth(index).click();
    const title = await page.textContent("#lessonTitle");
    if (title !== `Lesson ${index + 1}: ${lesson.title}`) throw new Error(`Opened "${title}" instead of ${id}`);
    // The opening messages are part of both the chat and the example conversation.
    const opening = (lesson.chat.opening || []).length;
    const counts = [await page.locator("#chatLog .bubble").count(), await page.locator("#sampleBody .bubble").count()];
    const expected = [opening, opening + lesson.samples.pass.messages.length];
    if (String(counts) !== String(expected)) throw new Error(`Chat and example show ${counts} messages, expected ${expected}`);
    await page.click("#connectBtn");
    await page.fill("#keyInput", "test-key");
    await page.click("#connectSave");
    await page.waitForFunction(() => !document.querySelector("#connectDialog").open);
    await shot("start");

    await play("fail", "Not there yet");
    await page.click("text=Try again from the start");
    await play("pass", "Goal achieved");
    if ((await page.textContent("#progressText")) !== "1 / " + lessons.length) throw new Error("Passing did not count towards progress");
    if (problems.length) throw new Error("Errors in the page: " + problems.join("; "));
    console.log("OK: " + title + " (" + id + ") failed, was retried and passed, with no page errors.");
  } finally {
    await close();
  }
})().catch((e) => {
  console.error(e.message);
  process.exitCode = 1;
});
