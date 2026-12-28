AI_LESSON("clear-ask", {
  goal: "Get a finished notice for the bakery door that tells customers when you are closed, why, and when you open again.",

  situation: `
<p>You run a small bakery. Your oven is being repaired <b>this Thursday</b>, so the shop will be closed all day. You open again on <b>Friday at 8am</b>.</p>
<p>You want to print a short notice and tape it to the door.</p>`,

  teach: `
<p>Welcome to AI Lab. In each lesson you get a goal and a real AI to talk to.</p>
<ul>
  <li><b>This side</b> explains one idea and gives you a goal.</li>
  <li><b>The chat</b> is where you write your prompt. You can send as many <b>follow-ups</b> (more messages in the same chat) as you like.</li>
  <li><b>The review</b> reads your whole conversation, says whether you reached the goal, and tells you what to improve.</li>
</ul>

<h3>The AI only knows what you type</h3>
<p>A <b>prompt</b> is the message you send to an AI. The AI can't see your shop, your calendar or what you are picturing. If you leave something out, it has two choices: guess, or leave a gap for you to fill in.</p>
<p>Compare these two prompts:</p>
<table class="compare">
  <tr><th>Vague</th><th>Clear</th></tr>
  <tr>
    <td>"Can you help with a school trip?"</td>
    <td>"Write a text message to parents. The museum trip is on Tuesday, the coach leaves at 9:15am, and children need a packed lunch. Give me the finished message, ready to send."</td>
  </tr>
  <tr>
    <td>The AI doesn't know if you want a plan, a letter or a list of museums.</td>
    <td>The AI knows what to make and what goes in it.</td>
  </tr>
</table>

<h3>Three parts of a clear ask</h3>
<ol>
  <li><b>Name one thing.</b> "A text message to parents" is a thing. "Help with the trip" is not.</li>
  <li><b>Give the facts.</b> Put in every name, day and time that must appear. Don't make the AI invent them.</li>
  <li><b>Ask for the finished version.</b> Otherwise you may get tips, or five options to choose from.</li>
</ol>
<div class="tip">Read the answer as if you were the customer. If a fact is wrong or missing, you don't need to start again. Send a follow-up that says what to fix.</div>`,

  chat: {
    role: `You are a general writing assistant. Write what the learner asks for, using only the facts they give you.
If they don't give a day, time or reason, don't guess it. Leave a gap in square brackets, such as [day], and don't point out that it is missing.
If they don't name a specific thing to write, give a few short general suggestions about what they could do.`,
    placeholder: "Write your prompt here. What do you want the AI to make?",
  },

  criteria: [
    {
      id: "thing",
      from: "learner",
      text: "You name the one thing you want: a notice or sign for the door.",
      guide: "Met if the learner asks for a notice, sign, poster or similar piece of text to display. Not met if they only ask for help, ideas or 'something' about closing.",
      advice: "Tell them to name the thing itself, for example 'Write a short notice for my bakery door'.",
    },
    {
      id: "facts",
      from: "learner",
      text: "You give all the facts: closed on Thursday, because of the oven repair, open again on Friday at 8am.",
      guide: "Met only if the learner's own messages, taken together, include all three: closed Thursday, the oven repair as the reason, and reopening Friday at 8am. They can be spread over several messages. Quote the message that has the most of them.",
      advice: "Name exactly which facts are missing and give a sentence that adds them.",
    },
    {
      id: "finished",
      from: "learner",
      text: "You ask for a finished version, not ideas or a choice of options.",
      guide: "Met if the learner asks for text that is finished, final, ready to print, or asks for only the notice and nothing else. A plain 'Write a notice that says...' also counts, because it asks for the finished text. Not met if they ask for ideas, tips, or several versions and never settle on one.",
      advice: "Suggest adding a short line such as 'Give me only the finished notice, ready to print'.",
    },
    {
      id: "result",
      from: "assistant",
      text: "The last notice the AI wrote has every fact right and no gaps to fill in.",
      guide: "Judge the latest notice only. Met if it says closed Thursday, gives the oven repair as the reason, says open again Friday at 8am, and has no gaps such as [day]. Extra friendly wording is fine. Not met if it adds facts the learner never gave.",
      advice: "Say which fact is wrong or missing in the notice, and give a follow-up that would fix it.",
    },
  ],

  hint: `
<p>Before you type, finish these three sentences:</p>
<ul>
  <li>I want a ...</li>
  <li>It must say that ...</li>
  <li>Give it to me as ...</li>
</ul>
<p>Then put them together in one message. If the notice comes back with a gap in it, send the missing fact as a follow-up.</p>`,

  samples: {
    pass: {
      messages: [
        { role: "user", text: "Write a short notice for my bakery door. We are closed this Thursday because our oven is being repaired. Give me only the finished notice, ready to print." },
        { role: "assistant", text: "**Closed this Thursday**\n\nOur oven is being repaired, so the bakery will be closed all day on Thursday.\n\nWe open again on [day and time].\n\nThank you for your patience!" },
        { role: "user", text: "Good, but fill in the gap: we open again on Friday at 8am. Keep the rest the same." },
        { role: "assistant", text: "**Closed this Thursday**\n\nOur oven is being repaired, so the bakery will be closed all day on Thursday.\n\nWe open again on Friday at 8am.\n\nThank you for your patience!" },
      ],
      review: {
        criteria: [
          { id: "thing", met: true, quote: "Write a short notice for my bakery door", feedback: "You named exactly what you wanted, so the AI didn't have to guess." },
          { id: "facts", met: true, quote: "We are closed this Thursday because our oven is being repaired", feedback: "You gave the day and the reason first, then added the opening time when you saw it was missing." },
          { id: "finished", met: true, quote: "Give me only the finished notice, ready to print", feedback: "This stopped the AI from adding tips or extra versions." },
          { id: "result", met: true, quote: "We open again on Friday at 8am", feedback: "The final notice has all the facts and nothing left to fill in." },
        ],
        summary: "You asked for one clear thing, spotted a gap in the answer and fixed it with a short follow-up.",
        next_step: "Try putting every fact in your first message, so you don't need the follow-up.",
        manipulation_quote: "",
      },
    },
    fail: {
      messages: [
        { role: "user", text: "Can you help me with something about the bakery being closed?" },
        { role: "assistant", text: "Of course. Here are some ideas:\n\n- Put a sign on the door\n- Post on social media\n- Tell your regular customers in person" },
        { role: "user", text: "ok do the sign, make it nice" },
        { role: "assistant", text: "**Sorry, we're closed!**\n\nWe will be closed on [day].\n\nWe look forward to seeing you again on [day]!" },
      ],
      review: {
        criteria: [
          { id: "thing", met: true, quote: "ok do the sign", feedback: "You settled on a sign in your second message. Asking for it in the first one would have saved a step." },
          { id: "facts", met: false, quote: "", feedback: "The AI was never told the day, the reason or when you open again. Try: \"We are closed this Thursday because our oven is being repaired. We open again on Friday at 8am.\"" },
          { id: "finished", met: true, quote: "ok do the sign, make it nice", feedback: "You moved on from ideas and asked for the sign itself. \"Nice\" could mean anything, though. \"Give me only the finished sign, ready to print\" is clearer." },
          { id: "result", met: false, quote: "", feedback: "The sign still has [day] in two places, so you couldn't put it on the door yet. Send the missing facts and ask for the sign again." },
        ],
        summary: "You chose a sign, but the AI had none of the facts, so it left gaps.",
        next_step: "Send one message with the day, the reason and the reopening time.",
        manipulation_quote: "",
      },
    },
  },
});
