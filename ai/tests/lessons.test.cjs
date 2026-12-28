// Checks every lesson file. No installs needed:
//   node --test ai/tests/lessons.test.cjs
//   LESSON=context node --test ai/tests/lessons.test.cjs     (one lesson, and it must be finished)
// The sample conversations go through the real reviewer code with the AI's reply replaced by the
// sample review, so quotes that aren't in the conversation are caught.
const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const load = require("./load.cjs");

const only = process.env.LESSON;
const lab = load();
const lessons = lab.AI_LESSONS.filter((l) => !only || l.id === only);

test("the page loads every lesson in curriculum.js", () => {
  const html = fs.readFileSync(path.join(__dirname, "../index.html"), "utf8");
  const listed = [...html.matchAll(/src="lessons\/(.+?)\.js"/g)].map((m) => m[1]);
  assert.deepStrictEqual(listed, Array.from(lab.AI_LESSONS, (l) => l.file));
  assert.ok(lessons.length, "no lesson called " + only);
});

for (const lesson of lessons) {
  test(lesson.id, { skip: lesson.draft && !only && "still a draft" }, async (t) => {
    assert.ok(!lesson.draft, "remove draft: true when the lesson is finished");

    await t.test("has every part", () => {
      for (const key of ["goal", "situation", "teach", "hint"]) {
        assert.ok(typeof lesson[key] === "string" && lesson[key].trim(), key + " is missing");
      }
      assert.ok(lesson.chat && lesson.chat.role.trim(), "chat.role is missing");
      for (const m of lesson.chat.opening || []) {
        assert.ok(["user", "assistant"].includes(m.role) && m.text.trim(), "chat.opening needs { role, text }");
      }
      if (lesson.material) assert.ok(lesson.material.label && lesson.material.text, "material needs label and text");
    });

    await t.test("uses only markup the page allows", () => {
      const html = lesson.teach + lesson.situation + lesson.hint;
      assert.doesNotMatch(html, /<(script|style|img|iframe|a)\b|\sstyle=|\son\w+=/i);
    });

    await t.test("teaches in a readable length", () => {
      const words = lesson.teach.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
      assert.ok(words >= 150 && words <= 450, "teach is " + words + " words; aim for 150 to 450");
    });

    await t.test("has clear criteria", () => {
      assert.ok(lesson.criteria.length >= 3 && lesson.criteria.length <= 5, "use 3 to 5 criteria");
      assert.strictEqual(new Set(lesson.criteria.map((c) => c.id)).size, lesson.criteria.length, "criteria ids must differ");
      for (const c of lesson.criteria) {
        assert.ok(c.id && c.text && c.advice, "each criterion needs id, text and advice");
        if (!c.minMessages) assert.ok(["learner", "assistant"].includes(c.from) && c.guide, c.id + " needs from and guide");
      }
      assert.ok(lesson.criteria.some((c) => c.from === "learner"), "judge at least one thing the learner wrote");
    });

    for (const kind of ["pass", "fail"]) {
      await t.test("sample " + kind + " reviews as " + kind, async () => {
        const sample = lesson.samples[kind];
        assert.ok(sample.messages.length >= 4, "show at least one follow-up");
        sample.messages.forEach((m, i) => assert.strictEqual(m.role, i % 2 ? "assistant" : "user", "messages must alternate, starting with user"));

        let calls = 0;
        lab.AI_PROVIDER.complete = async () => (calls++, { text: JSON.stringify(sample.review), truncated: false });
        const opening = (lesson.chat.opening || []).map((m) => ({ ...m, given: true }));
        const review = await lab.AI_REVIEWER.review(lesson, opening.concat(sample.messages));

        for (const c of review.criteria) {
          const want = sample.review.criteria.find((x) => x.id === c.id);
          if (want) assert.strictEqual(c.met, want.met, c.id + ": the quote is not in a message by the right author");
          assert.ok(c.feedback, c.id + " needs feedback");
        }
        assert.strictEqual(calls, 1);
        assert.strictEqual(review.passed, kind === "pass");
        assert.ok(review.summary && review.nextStep, "summary and next_step are needed");
      });
    }
  });
}
