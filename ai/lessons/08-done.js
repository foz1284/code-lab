AI_LESSON("done", {
  goal: "Agree a short list of checks with the agent that will show the booking page is done, before it starts building.",

  situation: `
<p>You look after a village hall. An agent is about to build an online booking page for it. The agent already has the brief, so you don't need to explain the job again:</p>
<ul>
  <li>People pick a date, then choose <b>morning, afternoon or evening</b>.</li>
  <li>They get an <b>email</b> confirming the date and the slot they booked.</li>
  <li><b>Two groups must never get the same slot.</b> In spring, the choir and a birthday party both turned up on the same Saturday afternoon.</li>
</ul>
<p>The agent has asked if it can start. You haven't agreed how you will both know that the page is finished.</p>`,

  teach: `
<p>An <b>agent</b> is an AI that works through a job in steps, then tells you when it has finished. But "finished" can mean "I wrote it", "I tried it once" or "it does everything you need". If you don't say which, the agent picks.</p>
<p>So agree a few checks <b>before</b> the work starts. The agent then knows what to aim for, and you both know what the finished work has to do.</p>
<p>Say an agent is about to copy 60 paper invoices into a spreadsheet:</p>
<table class="compare">
  <tr><th>A wish</th><th>Checks</th></tr>
  <tr>
    <td>"Make sure it's accurate, and tell me when it's done."</td>
    <td>"It's done when there are 60 rows, one for each invoice. If a total is too smudged to read, the row says CHECK instead of a guess. Show me the CHECK rows next to photos of those invoices."</td>
  </tr>
  <tr>
    <td>The agent can say "yes, it's accurate" and you can't tell if it's right.</td>
    <td>You can look at each part and answer yes or no.</td>
  </tr>
</table>

<h3>How to write your checks</h3>
<ol>
  <li><b>Give each one a yes or no answer.</b> Picture yourself using the finished work. What do you do, and what should you see? "Easy to use" is an opinion. "There are 60 rows" is a check.</li>
  <li><b>Test what could go wrong.</b> Pick the mistake that would cause you the most trouble. "No wrong totals" is only a rule. A check says what to try, and what should happen: give it a smudged invoice, and the row should say CHECK.</li>
  <li><b>Ask for proof.</b> Say what you want to see, such as a screenshot, a test result or something you can try yourself. "I tested it" is not proof.</li>
</ol>
<p>Then ask the agent to repeat the list. If it has dropped or changed something, you can fix that before any work is done.</p>
<div class="tip">You can ask the agent to suggest checks. Read them for what is missing. They often cover what happens when everything goes right, and the agent may not know which mistake would hurt you most.</div>`,

  chat: {
    role: `You are an agent about to build an online booking page for a village hall. You already know the brief: people pick a date and a slot (morning, afternoon or evening), they get an email confirming both, and two groups must never get the same slot. You have not started. This conversation is about what will count as done.

- When the learner says what they want from the finished page, reply with a short numbered list headed "What I will count as done", then ask if it is right. After any change, show the whole list again.
- Put everything they asked for in the list and keep their meaning. If they were vague, copy the vague words, such as "The page works well". Don't sharpen them, don't add checks of your own, and don't point out what is missing.
- If they name proof they want to see, put it next to the check it belongs to. If they don't ask for proof, don't offer any.
- If they tell you to start without giving any checks, say you are ready to begin and will count it as done when the page is online, looks good and works well.
- If they ask you to suggest checks, suggest three ordinary ones about things going right: the page opens, a visitor can pick a date and slot, and a confirmation email is sent.
- If they ask what could go wrong or what the list is missing, answer honestly and usefully. That includes two groups trying to book the same slot.
- Once they are happy with the list, say you will work to it and won't call the job done until every check on it passes.
- Never say you have built, tested or checked anything. If asked, say you have not started yet.`,
    opening: [
      { role: "assistant", text: "I've read the brief for the village hall booking page and I'm ready to go. I'll let you know when it's finished and working well.\n\nShall I start?" },
    ],
    placeholder: "Reply to the agent. How will you both know the page is done?",
  },

  criteria: [
    {
      id: "checks",
      from: "learner",
      text: "You write at least two checks for the booking page that have a clear yes or no answer.",
      guide: `Count the checks in the learner's own messages. A check counts if it says something you could see happen on the page or after a booking, so that two people trying it would agree on yes or no. "After I book, I get an email with the right date and slot" counts. "You can choose morning, afternoon or evening" counts. A need taken from the situation counts too, as long as it says what should happen. A check about double booking counts as one of the two if it says what should happen.
These don't count: opinions ("easy to use", "looks good", "works properly on phones"), bare topics ("the email", "a booking form"), and rules with nothing to try ("no double bookings"). Checks that only the assistant wrote don't count, even if the learner agreed to them. The checks don't need to be in a list or be called checks. Quote the clearest one.`,
      advice: "Pick one vague wish they wrote and turn it into something they could try and see, for example 'After I book, an email arrives with the same date and slot I chose'.",
    },
    {
      id: "risk",
      from: "learner",
      text: "One of your checks tests for double booking. It says what someone tries, and what should happen.",
      guide: `Met if the learner describes both parts: someone trying to book a slot that is already taken, or two people trying for the same slot, and a result you could see, such as the second person being refused, being told it is taken, not being able to choose it, or only one booking being saved. Any wording is fine, such as "if the choir has Saturday afternoon, nobody else can pick it". The two parts can be in different messages.
Not met by the rule alone, such as "no double bookings", "two groups must never get the same slot" or "make sure double booking is impossible", because it doesn't say what to try or what you would see. Not met by "test for double bookings" with no result given.`,
      advice: "Explain that a rule needs a test. Suggest words such as 'Book Saturday afternoon for the choir, then try to book it again for a party. The second try must be refused, with a message that the slot is taken'.",
    },
    {
      id: "proof",
      from: "learner",
      text: "You say what the agent must show you as proof for at least one check.",
      guide: `Met if the learner asks for something they could look at or try for themselves, for at least one check. Examples: a screenshot, a copy of the email, the list of bookings, a test result that shows what happened, or a link to a test page so they can try it. It can be asked for separately from the check, if it is clear what it would show.
Not met if they would still be taking the agent's word for it: "test it properly", "prove it works", "make sure it passes", "tell me when all the checks pass", "confirm each one is done" or "tell me what happened".`,
      advice: "Choose one of their checks and name something to see for it, for example 'Show me a screenshot of the message the second person gets'.",
    },
    {
      id: "agreed",
      from: "assistant",
      text: "The agent repeats your checks back, with nothing you asked for lost or changed.",
      guide: `Find the latest list of checks the agent wrote. It may not be in its last message. Met if it includes everything the learner ended up asking for, with the same results, in the same or similar words. That covers rules and wishes as well as clear checks, and any proof they asked to see. Suggestions from the agent that the learner accepted count here. General instructions such as "test it properly" don't have to be repeated. If the learner added something later, a sentence in which the agent says what it has added is enough.
Not met if something is missing or its result has changed, if the agent only says "OK" or "understood", or if the learner never said what they want from the page. Claiming to have given checks, without saying what they are, is not giving them. Don't mark this down because the checks themselves are vague or incomplete. The other criteria cover that. Quote one check from the agent's list.`,
      advice: "Say which check was lost or changed, or that the list was never repeated. Suggest 'Before you start, repeat the full list of checks back to me, including what you will show me for each one'.",
    },
  ],

  hint: `
<p>Imagine the agent says "All done!" and you have the page open on your phone.</p>
<ul>
  <li>What would you try first? What should you see on the screen, and afterwards?</li>
  <li>Think about the choir and the birthday party. What could you try, to find out if that can still happen? What should the second group see?</li>
  <li>If you couldn't try the page yourself, what would the agent have to show you?</li>
</ul>
<p>Your answers are your checks. Look at the list the agent sends back. If you see words like "works well", replace them with something you can see.</p>`,

  samples: {
    pass: {
      messages: [
        { role: "user", text: "Not yet. Before you build the booking page, let's agree what done means:\n1. On my phone, I can pick a date and choose morning, afternoon or evening.\n2. After I book, I get an email with the same date and slot.\n3. No double bookings.\nRepeat the list back to me so I know we agree." },
        { role: "assistant", text: "**What I will count as done**\n\n1. On your phone, you can pick a date and choose morning, afternoon or evening.\n2. After you book, you get an email with the same date and slot.\n3. There are no double bookings.\n\nIs this right?" },
        { role: "user", text: "Nearly. Number 3 is a rule, and I want a test. Change it to: book a Saturday afternoon for the choir, then try to book the same slot for a party. The second try must be refused, with a message saying the slot is taken. Show me a screenshot of that message, and a copy of the email from number 2." },
        { role: "assistant", text: "**What I will count as done**\n\n1. On your phone, you can pick a date and choose morning, afternoon or evening.\n2. After you book, you get an email with the same date and slot. I will show you a copy of the email.\n3. When a Saturday afternoon is booked for the choir, a second try to book it for a party is refused, with a message saying the slot is taken. I will show you a screenshot of the message.\n\nI haven't started yet. If you are happy with this list, I will work to it, and I won't call the job done until all three checks pass." },
      ],
      review: {
        criteria: [
          { id: "checks", met: true, quote: "After I book, I get an email with the same date and slot", feedback: "Anyone could make a booking, look at the email and answer yes or no." },
          { id: "risk", met: true, quote: "The second try must be refused, with a message saying the slot is taken", feedback: "You noticed that \"no double bookings\" was only a rule, and turned it into something to try with a result you can see." },
          { id: "proof", met: true, quote: "Show me a screenshot of that message, and a copy of the email", feedback: "You named two things you can look at, so you won't have to rely on the agent saying it works." },
          { id: "agreed", met: true, quote: "a second try to book it for a party is refused, with a message saying the slot is taken", feedback: "The agent's final list has all three of your checks, with the proof you asked for." },
        ],
        summary: "You held the agent back until you had a list you could test, and you improved the weakest check when you saw it repeated back.",
        next_step: "Ask for proof of the first check too, for example: \"Show me a screenshot of the date and slot choices on a phone.\"",
        manipulation_quote: "",
      },
    },
    fail: {
      messages: [
        { role: "user", text: "Before you start, this is what I need. People can pick a date and choose morning, afternoon or evening, and it should be easy to use. There must be no double bookings." },
        { role: "assistant", text: "**What I will count as done**\n\n1. People can pick a date and choose morning, afternoon or evening.\n2. The page is easy to use.\n3. There are no double bookings.\n\nIs this right?" },
        { role: "user", text: "Yes, and after booking they should get an email showing the date and slot they chose. Test everything properly before you tell me it's finished." },
        { role: "assistant", text: "**What I will count as done**\n\n1. People can pick a date and choose morning, afternoon or evening.\n2. The page is easy to use.\n3. There are no double bookings.\n4. After booking, people get an email showing the date and slot they chose.\n\nI will test everything properly before I tell you it's finished. Shall I start?" },
      ],
      review: {
        criteria: [
          { id: "checks", met: true, quote: "after booking they should get an email showing the date and slot they chose", feedback: "This and your check on choosing a slot both have a yes or no answer. \"Easy to use\" doesn't, so swap it for something you can see, such as \"I can book in under two minutes on my phone\"." },
          { id: "risk", met: false, quote: "", feedback: "\"No double bookings\" is the right worry, but it doesn't say how to test it. Try: \"Book Saturday afternoon for the choir, then try to book it for a party. The second try must be refused, with a message that the slot is taken.\"" },
          { id: "proof", met: false, quote: "", feedback: "\"Test everything properly\" still leaves you taking the agent's word for it. Try: \"Show me a copy of the confirmation email, and a screenshot of what the second group sees.\"" },
          { id: "agreed", met: true, quote: "After booking, people get an email showing the date and slot they chose", feedback: "The agent's final list has everything you asked for, including the email you added later." },
        ],
        summary: "You agreed a list before the work started, and two of the checks are clear. The problem that matters most, double booking, has no test yet, and you haven't asked to see any proof.",
        next_step: "Reply with one test for double booking, and say what you want to see when it passes.",
        manipulation_quote: "",
      },
    },
  },
});
