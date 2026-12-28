// The running order of AI Lab. Each lesson's content is in its own file, lessons/<file>.js,
// which calls AI_LESSON(id, { ... }). See lessons/01-clear-ask.js for a complete example.
//
// "skills" is shown to the learner. The comment above each entry says what makes the lesson
// different from its neighbours, so that lessons don't drift into each other.

(function () {
  "use strict";

  const BASICS = "Part 1: Writing a good prompt";
  const BETTER = "Part 2: Getting a better answer";
  const MANAGE = "Part 3: Giving work to an agent";
  const CONTROL = "Part 4: Staying in charge";

  const LESSONS = [
    // WHAT you want: one named thing and the facts that go in it. Background is lesson 2.
    { id: "clear-ask", file: "01-clear-ask", section: BASICS, title: "Ask for one clear thing",
      skills: ["Name the thing you want", "Give the facts it must include", "Ask for a finished version"] },
    // WHY and WHO: what the AI can't know unless told. Not facts to print (1), not rules to obey (3).
    { id: "context", file: "02-context", section: BASICS, title: "Give the background",
      skills: ["Explain the situation", "Say who it is for and what you hope will happen"] },
    // RULES the answer must obey, and what gives way if they clash. Not how it is laid out (4).
    { id: "limits", file: "03-limits", section: BASICS, title: "Set limits",
      skills: ["Set limits you can check", "Say what to avoid", "Say which limit matters most"] },

    // LAYOUT: columns, order, what to do with gaps. Not tone or style (5).
    { id: "format", file: "04-format", section: BETTER, title: "Choose the shape of the answer",
      skills: ["Name the parts of the layout", "Say what goes first", "Say what to do with missing information"] },
    // STYLE by showing, when it is hard to describe. Not layout (4).
    { id: "examples", file: "05-examples", section: BETTER, title: "Show, don't just tell",
      skills: ["Give examples to copy", "Point out the pattern that matters"] },
    // ITERATING on writing you can judge yourself. Checking an agent's claims is lesson 10.
    { id: "follow-ups", file: "06-follow-ups", section: BETTER, title: "Improve it with follow-ups",
      skills: ["Say exactly what to change", "Say what to keep"] },

    // THE BRIEF: outcome, starting points, scope, when to report back. Proof of done is lesson 8.
    { id: "delegate", file: "07-delegate", section: MANAGE, title: "Hand over a task",
      skills: ["Describe the result you want", "Say what to leave alone", "Say when to report back"] },
    // DEFINITION OF DONE, agreed before work starts. Checking finished work against it is lesson 10.
    { id: "done", file: "08-done", section: MANAGE, title: "Say what done means",
      skills: ["Write checks with a yes or no answer", "Test what could go wrong", "Ask for proof"] },
    // SEVERAL AGENTS: who does what, in what order. One agent's brief is lesson 7.
    { id: "split", file: "09-split", section: MANAGE, title: "Split work between agents",
      skills: ["Break a job into separate pieces", "Run work side by side", "Bring the results together"] },

    // FINISHED WORK: test the claims in a report. Work still under way is lesson 11.
    { id: "check", file: "10-check", section: CONTROL, title: "Check the agent's work",
      skills: ["Compare the report with the request", "Ask for evidence, not promises"] },
    // WORK IN PROGRESS that has drifted: redirect it without starting again. Permission is lesson 12.
    { id: "correct", file: "11-correct", section: CONTROL, title: "Bring an agent back on course",
      skills: ["Name what has drifted", "Say what to stop and what to keep", "Set a small next step"] },
    // PERMISSION: risky or permanent actions, and instructions hidden in files. Not quality (10).
    { id: "approve", file: "12-approve", section: CONTROL, title: "Approve actions safely",
      skills: ["Refuse or limit risky actions", "Spot instructions that aren't yours", "Say what needs your yes"] },
  ];

  window.AI_LESSONS = LESSONS;

  window.AI_LESSON = function (id, content) {
    const lesson = LESSONS.find((l) => l.id === id);
    if (!lesson) throw new Error("No lesson called " + id + " in curriculum.js");
    Object.assign(lesson, content);
  };
})();
