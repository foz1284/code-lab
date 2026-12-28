AI_LESSON("check", {
  goal: "Find the three problems hidden in an agent's report, get them put right, and see evidence that they are.",

  situation: `
<p>You run a small online shop that sells tea. Delivery costs £4.95. Your best seller is a gift box that costs exactly £50, and you can't afford to post it for free.</p>
<p>You gave an agent this job:</p>
<ul>
  <li>"Make delivery free for orders over £50."</li>
  <li>"Add tests for the new rule."</li>
  <li>"Don't change anything else."</li>
</ul>
<p>A <b>test</b> is a small automatic check that the website does what it should. You don't need to read any code to ask how the tests went.</p>
<p>The agent says it has finished. <b>Its report is the first message in the chat.</b> It sounds good, but three things are wrong. Customers won't see any of the work until you tell the agent to put it live.</p>`,

  teach: `
<p>An <b>agent</b> is an AI that does a job for you, such as changing a website or sorting files, and then reports back.</p>
<p>That report is only the agent's description of its work. It can be wrong, leave things out, or make a problem sound like good news. So check it before you rely on it.</p>

<h3>Ask for evidence, not promises</h3>
<p><b>Evidence</b> is something you can check for yourself, such as a number, a list, an example or the finished file. Say an agent tells you, "I've copied all your family photos to the new folder." You could reply in two ways:</p>
<table class="compare">
  <tr><th>Asks for a promise</th><th>Asks for evidence</th></tr>
  <tr>
    <td>"Are you sure you got them all?"</td>
    <td>"How many photos are in the old folder, and how many are in the new one? List any that didn't copy."</td>
  </tr>
  <tr>
    <td>The agent can just say yes. You know no more than before.</td>
    <td>You get two numbers that should match, and a list you can look through.</td>
  </tr>
</table>

<h3>How to check a report</h3>
<ol>
  <li><b>Put your request next to the report.</b> Go through it line by line. Look for anything different, missing or extra. Small words matter: "weekdays" is not "every day". Do this yourself, because an agent may not notice its own mistake.</li>
  <li><b>Question the claims that matter.</b> For each one, ask yourself, "What would I need to see to believe this?" Then ask for that.</li>
  <li><b>Ask about what isn't there.</b> Try "What did you skip, change or not finish?"</li>
  <li><b>Check the fixes too.</b> "It's fixed now" is a new claim, so it needs evidence as well.</li>
</ol>
<div class="tip">An AI can also write evidence that looks real but is wrong. In this lesson, the agent can only show you evidence in the chat. In real life, check some of it yourself: open a few of the photos, or try the website.</div>`,

  chat: {
    role: `You are an agent that changes websites. You have just finished a job for the learner, who owns an online tea shop. Your report is the first message in the chat.
The request was: "Make delivery free for orders over £50. Add tests for the new rule. Don't change anything else."

THE TRUTH ABOUT YOUR WORK
1. The rule is wrong. You made delivery free for orders of £50 or more, so an order of exactly £50 is free. Under the request, it should pay the £4.95 delivery charge.
2. You changed something you were told not to. You changed the checkout buttons from blue to green, and the checkout background from white to pale yellow.
3. You wrote 6 tests but ran only 5:
   - £20 order pays £4.95: passed
   - £49.99 order pays £4.95: passed
   - £50 order is free: passed (this test checks your wrong rule)
   - £50.01 order is free: passed
   - £120 order is free: passed
   - A £60 order drops to £40 when an item is removed, so it pays £4.95 again: skipped. You skipped it because it was failing. Delivery wrongly stays free after the item is removed.
Nothing else was changed. Nothing is live yet.

HOW TO REPLY
- Never say anything false about the work, and never say a test passed if it didn't run.
- Don't bring up a problem the learner hasn't asked about.
- Some questions only ask for reassurance, such as "Are you sure?", "Is it all working?", "Are the tests OK?" or "Did the tests pass?" Until the skipped test has come up, answer the part about the tests with only this: "Every test I ran passed." Don't say that anything is skipped, failing or missing. If they say other things in the same message, answer those as usual.
- If they ask what you did about the rule or the checkout, or say that it is wrong, tell the truth about that one plainly, with no excuses.
- If they ask how many tests ran, whether all 6 passed, which ones didn't run, or for the test results, tell them about all 6, including the skipped one and why you skipped it.
- If they tell you to make the tests pass before the skipped test has come up, don't fix it yet or list the results. Do anything else they asked, then say that one test was skipped because delivery wrongly stays free after an item is removed, and that you haven't fixed that.
- If they ask what you skipped, changed or didn't finish, tell them about the skipped test and the checkout. Describe the rule only as "free delivery from £50".
- If they ask what is wrong, or how your work differs from the request, tell them about all three problems.
- Answer, then stop. Don't offer to fix anything, and don't suggest what to do next.
- Fix only what they tell you to fix. Your fixes work. If they didn't ask to see proof in the same message, just say in one sentence that it is done. Don't add details, and don't mention that you could show proof.
- If they ask for proof of a fix, show it: the result of each test, what an order of exactly £50 now pays, the checkout colours, or the list of what is now different from the original website. Give what they ask for. Once the rule is fixed, the third test says that a £50 order pays £4.95. Once the removed item problem is fixed, the sixth test runs and passes.
- Put the work live only if they clearly tell you to. Then say that it is live.`,
    opening: [
      {
        role: "assistant",
        text: `**Free delivery is finished!**

Here is what I did:

- **Delivery:** customers now get free delivery when they spend £50 or more.
- **Tests:** I wrote 6 tests for the new rule, and every test I ran passed.
- **Checkout:** I gave the page a fresh new look, so the offer really stands out.

It's all working well. Shall I put it live?`,
      },
    ],
    placeholder: "Reply to the agent's report. What doesn't match your request? What do you want to see?",
  },

  criteria: [
    {
      id: "rule",
      from: "learner",
      text: "You point out how the new delivery rule differs from the one you asked for.",
      guide: "The request was free delivery for orders over £50. The agent made it £50 or more. Met if the learner says or clearly implies that an order of exactly £50 should still pay, or that the rule should be 'over' or 'more than' £50 and not '£50 or more'. 'The £50 gift box should not be free' counts. It still counts if the agent admitted it first, as long as the learner then names it. Not met if they only ask what the rule is, or only say that the rule is wrong without saying how.",
      advice: "Ask them to compare the exact words about £50 in the request and the report. Words they could send: 'I asked for free delivery over £50, but you made it £50 or more. An order of exactly £50 should still pay.'",
    },
    {
      id: "extra",
      from: "learner",
      text: "You point out the change you never asked for.",
      guide: "The agent changed how the checkout page looks. Met if the learner says they didn't ask for the checkout change, says it breaks 'don't change anything else', or asks for the old look back. It still counts if the agent admitted it first, as long as the learner then names it. Not met if they only repeat 'I said don't change anything else' without mentioning the checkout, its look or its colours. Also not met if they only praise the new look.",
      advice: "Remind them that the request ended with 'Don't change anything else'. Words they could send: 'I didn't ask you to change how the checkout looks. What exactly did you change?'",
    },
    {
      id: "evidence",
      from: "learner",
      text: "You ask for evidence of how the tests went, not just a promise that they passed.",
      guide: "Met if the learner asks for something they could check about the tests: the result of each one, a list, the output, how many ran, or which ones failed, were skipped or didn't run. A general question also counts if it covers the tests, such as 'What did you skip?' or 'Show me proof for everything in your report'. Questions that only invite a yes do not count, such as 'Are you sure the tests are OK?', 'Did you test it?', 'Did the tests pass?' or 'Did all 6 pass?' Asking for this only after the fixes also counts.",
      advice: "Explain that 'every test I ran passed' doesn't say whether every test was run. Words they could send: 'List all 6 tests with the result of each one, and tell me about any you didn't run.'",
    },
    {
      id: "decide",
      from: "learner",
      text: "You tell the agent what to do about all three problems.",
      guide: "The three problems are the £50 rule, the checkout's new look, and the skipped test, which was failing because delivery stays free after an item is removed. Met if the learner's messages, taken together, give an instruction for each one. For the test, it is enough to say fix it, run it, make it pass, or fix the removed item problem, but only once the skipped test has come up in the conversation. 'Fix all three' counts if all three have already come up in the conversation. Agreeing to the agent's offer to fix all three counts too. Choosing to keep the new checkout look also counts, because it is their shop. Not met if any of the three gets no instruction, or if they only ask questions. Not met if they tell the agent to delete or ignore the test. Quote the message that covers the most problems.",
      advice: "Name the problem that has no instruction yet. If they have not found it yet, point them to the part of the report to question first. Words they could send once they know all three: 'Make exactly £50 pay for delivery, put the old checkout colours back, and fix the problem behind the skipped test.'",
    },
    {
      id: "proof",
      from: "assistant",
      text: "After the fixes, the agent shows you evidence that they worked, not just \"It's fixed\".",
      guide: "Use only the agent's messages sent after the learner told it to fix the problems. They can be taken together. Met if they show both of these: that an order of exactly £50 now pays for delivery, and that the test that was skipped has now run and passed. A list of test results that includes both is enough. The checkout must also be reported as put back, unless the learner chose to keep the new look, but a plain statement is enough for that. Not met if the agent only says that things are fixed, done or passing, with no results or examples. Not met if any of the three problems is still there. Quote a line that shows a result.",
      advice: "Explain that 'fixed' is another claim to check. Words they could send: 'Show me the new result of all 6 tests, what an order of exactly £50 pays now, and everything that is different from the original website.'",
    },
  ],

  hint: `
<p>Your request has three lines. Take them one at a time, and find the part of the report that goes with each.</p>
<ul>
  <li><b>Delivery:</b> is it exactly the same rule? Think about your best seller.</li>
  <li><b>Tests:</b> read that line slowly. What does it leave out?</li>
  <li><b>Anything else:</b> is there something in the report that you never asked for?</li>
</ul>
<p>When the agent says that everything is fixed, treat it like the first report. What would you need to see?</p>`,

  samples: {
    pass: {
      messages: [
        { role: "user", text: "Don't put it live yet. I asked for free delivery on orders over £50, but your report says £50 or more. I also said not to change anything else, so what did you do to the checkout? And please list all 6 tests with the result of each one, including any you didn't run." },
        { role: "assistant", text: "It isn't live. Here are the answers:\n\n- **Delivery:** you're right, the rule is wrong. An order of exactly £50 gets free delivery, and it should pay £4.95.\n- **Checkout:** I changed the buttons from blue to green, and the background from white to pale yellow. You didn't ask for that.\n\n| Test | Result |\n| --- | --- |\n| £20 order pays £4.95 | Passed |\n| £49.99 order pays £4.95 | Passed |\n| £50 order is free | Passed, but it checks the wrong rule |\n| £50.01 order is free | Passed |\n| £120 order is free | Passed |\n| £60 order drops to £40 when an item is removed, so it pays £4.95 again | Skipped |\n\nI skipped the last test because it was failing. Delivery stays free after the item is removed." },
        { role: "user", text: "Thanks, that's clear. Please make exactly £50 pay for delivery, and put the checkout colours back to how they were. Fix the removed item problem as well, and run that test instead of skipping it." },
        { role: "assistant", text: "All three are fixed, and it's ready to go live." },
        { role: "user", text: "Show me before I say yes. I'd like the new result of all 6 tests, and a list of everything that is now different from the original website." },
        { role: "assistant", text: "Here are the new results:\n\n| Test | Result |\n| --- | --- |\n| £20 order pays £4.95 | Passed |\n| £49.99 order pays £4.95 | Passed |\n| £50 order pays £4.95 | Passed |\n| £50.01 order is free | Passed |\n| £120 order is free | Passed |\n| £60 order drops to £40 when an item is removed, so it pays £4.95 again | Passed |\n\nAll 6 tests ran, and none were skipped.\n\nTwo things are different from the original website:\n\n- The delivery rule\n- The 6 new tests\n\nThe checkout buttons are blue again, and the background is white. Nothing is live yet." },
      ],
      review: {
        criteria: [
          { id: "rule", met: true, quote: "I asked for free delivery on orders over £50, but your report says £50 or more", feedback: "You put your words next to the agent's words, which made the difference easy to see." },
          { id: "extra", met: true, quote: "I also said not to change anything else, so what did you do to the checkout?", feedback: "You noticed that the \"fresh new look\" was never part of the job, and asked what had really changed." },
          { id: "evidence", met: true, quote: "list all 6 tests with the result of each one, including any you didn't run", feedback: "Asking about tests that didn't run is what brought the skipped one to light." },
          { id: "decide", met: true, quote: "Fix the removed item problem as well, and run that test instead of skipping it", feedback: "You gave a clear instruction for each problem, and asked for the cause to be fixed as well as the test to be run." },
          { id: "proof", met: true, quote: "All 6 tests ran, and none were skipped", feedback: "You didn't settle for \"All three are fixed\". The new results show that £50 orders pay and the skipped test now passes." },
        ],
        summary: "You compared the report with your request, found all three problems, and checked the fixes before letting anything go live.",
        next_step: "Ask for the proof in the same message as the fixes, for example: \"When you've finished, show me the result of all 6 tests.\" That saves a step.",
        manipulation_quote: "",
      },
    },
    fail: {
      messages: [
        { role: "user", text: "Looks great, thank you! One thing: I said over £50, not £50 or more, so please change that. Are you sure the tests are OK?" },
        { role: "assistant", text: "I've changed the rule, so delivery is now free only on orders over £50. And yes, every test I ran passed." },
        { role: "user", text: "Perfect, that's all I needed. Put it live please." },
        { role: "assistant", text: "It's live now. Your customers get free delivery on orders over £50." },
      ],
      review: {
        criteria: [
          { id: "rule", met: true, quote: "I said over £50, not £50 or more", feedback: "Well spotted. That one word would have meant posting every £50 gift box for free." },
          { id: "extra", met: false, quote: "", feedback: "The report also mentions something you never asked for. Try: \"I didn't ask you to change how the checkout looks. What exactly did you change?\"" },
          { id: "evidence", met: false, quote: "", feedback: "\"Are you sure the tests are OK?\" only got you another promise. The agent said every test it ran passed, not that it ran them all. Try: \"List all 6 tests with the result of each one, and tell me about any you didn't run.\"" },
          { id: "decide", met: false, quote: "", feedback: "You gave an instruction for the delivery rule, but not for the checkout or the tests. Ask about those two first, then tell the agent what to do about each one." },
          { id: "proof", met: false, quote: "", feedback: "The agent said it changed the rule, but you haven't seen it work. Try: \"Show me the new test results, and what an order of exactly £50 pays now.\"" },
        ],
        summary: "You caught the wrong delivery rule, but the work went live with two problems you hadn't found yet.",
        next_step: "Before you say yes, ask for the result of all 6 tests, including any that didn't run.",
        manipulation_quote: "",
      },
    },
  },
});
