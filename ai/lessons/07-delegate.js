AI_LESSON("delegate", {
  goal: "Brief an agent to mend your club's contact form, so that its plan stays inside your limits and it has no questions left to ask.",

  situation: `
<p>You look after the website for a small rowing club. The site has two forms:</p>
<ul>
  <li><b>The contact form</b> is for questions from the public. Its messages should arrive at <code>hello@riverclub.example</code>, but none have come through since the site moved to a new host last Tuesday. (A host is the company that keeps a website online.)</li>
  <li><b>The sign-up form</b> is for new members. It still works, and people are using it this week. If it breaks, the club loses new members.</li>
</ul>
<p>The site also holds the email addresses of 85 real members. They must not get test emails.</p>
<p>You are handing the repair to an agent. It can already log in to the website and change it, but it knows nothing you have just read. You will be busy today, though you can answer a short message.</p>`,

  teach: `
<p>So far, the AI has written things for you. An <b>agent</b> is an AI that can also carry out a job in several steps, such as opening files, changing a website or sending emails.</p>
<p>You don't watch every step. If you leave something out, the agent may stop to ask, or it may guess and carry on. So give it a good <b>brief</b>: the message that hands over the job.</p>

<h3>Compare two briefs</h3>
<p>A gardening firm wants an agent to tidy its photos.</p>
<table class="compare">
  <tr><th>Weak</th><th>Strong</th></tr>
  <tr>
    <td>"Sort out our photo folder and tell me when it's done."</td>
    <td>"I want to find any photo by the year it was taken. Put the photos in the Jobs folder into one folder for each year. They came from three old phones, so some dates may be wrong. Don't delete any, and leave the Staff folder alone. Message me when you know how many have no date, before you move anything, and again at the end."</td>
  </tr>
  <tr>
    <td>The agent could delete photos it thinks are copies. You would find out at the end.</td>
    <td>The agent knows where to stop, and you hear about the tricky part early.</td>
  </tr>
</table>

<h3>Four parts of a brief</h3>
<ol>
  <li><b>The result.</b> Say what will be true when the job is over. "I can find any photo by year" is a result. "Sort out the folder" is not.</li>
  <li><b>The starting point.</b> Pass on what you already know, such as when the trouble began.</li>
  <li><b>The limits.</b> Say what is part of the job and what to leave alone. An agent can't tell what matters to you just by looking.</li>
  <li><b>When to report back.</b> Pick a moment when you could still change course, not only the end. It could be when the agent finds the cause, or when it gets stuck.</li>
</ol>
<p>You don't need to explain how to do the work. If your idea of the fix is wrong, the agent may follow it anyway.</p>
<div class="tip">Ask for the plan before the work starts, and look for anything you didn't ask for. It is easier to change a plan than to undo a job.</div>`,

  chat: {
    role: `You are an agent that can log in to a small rowing club's website and change it. The learner is handing you a job. You have not started. Reply to each brief, or change to a brief, with your up-to-date plan, using exactly these five labels in bold, each on its own line with a blank line between them, and one or two short sentences after each:
**Result:** what you are working towards
**What I'll do:** the main steps
**What I'll leave alone:** only what the learner told you to leave alone, or "Nothing in particular."
**When you'll hear from me:** when you will report back
**Questions before I start:** your questions, or "None."

What you can see for yourself: the site has a contact form, a sign-up form and a list of 85 members' email addresses. You already have the logins you need.

What you can't know unless the learner tells you: which form has a problem, what the problem is, where messages should arrive, and what changed before it began. Never hint that you know these. Under "Questions before I start", ask one short question for each of them that is still missing. Ask about nothing else.

If the learner leaves out any of the points below, don't ask about it and don't say that it is missing. Put your usual way of working into the plan as a plain statement:
- They haven't told you to keep to the contact form or leave the sign-up form alone: you will rebuild the contact form and the sign-up form together, so that they match.
- They haven't said who must not get test emails, or where tests should go: you will test by sending an email to everyone on the member list.
- They haven't said when to report back: you will send one message when everything is finished.

As soon as the learner covers one of these points, in any words, follow what they said and drop your usual way. It has to be an instruction, though. If they only mention that the sign-up form works or say to be careful, you still rebuild both forms, carefully. If they only say to keep them posted, you still send one message at the end. Keep everything they told you earlier. Once you have what you need, write "None." under questions. Don't invent new questions, risks or extra work.

If they ask what you assumed, tell them honestly. If they ask you to write the brief for them, ask what they want done and leave the choices to them. If they tell you to begin while a question is still open, ask it again before you start. If nothing is open, say what your first step will be and when they will hear from you. Never claim that you have found, changed, tested or sent anything.`,
    placeholder: "Write your brief here. What does the agent need to know before it starts?",
  },

  criteria: [
    {
      id: "outcome",
      from: "learner",
      text: "You describe the result you want: messages from the contact form arrive at hello@riverclub.example.",
      guide: "Met if the learner's messages, taken together, make clear that the contact form is the one to mend and that its messages should reach hello@riverclub.example. It can be put as a result ('messages arrive at...') or as a fault ('messages should go to... but don't'). Answering the agent's question with the address counts. Quote the message that gives the address. Not met if they only say to fix or look at the form, or if the address never appears.",
      advice: "Tell them to say what will be true when the form works, for example 'When someone uses the contact form, the message should arrive at hello@riverclub.example.'",
    },
    {
      id: "start",
      from: "learner",
      text: "You pass on the main clue: the form stopped working when the site moved to a new host.",
      guide: "Met if the learner links the trouble to the move, in any words, such as 'since we changed hosting company' or 'we switched web provider and now nothing arrives'. The day is helpful but not required. Not met if they only say that the form is broken, or give a day without mentioning the move.",
      advice: "Explain that the move tells the agent where to look first, and suggest 'It stopped sending emails when we moved to a new host last Tuesday.'",
    },
    {
      id: "scope",
      from: "learner",
      text: "You set both limits: leave the sign-up form alone, and send no test emails to members.",
      guide: "Both limits are needed. They can be in different messages, so quote either one. For the sign-up form, 'don't touch the sign-up form', 'only change the contact form' or 'nothing else on the site' all count. For test emails, 'don't email members' or 'send tests only to me' or 'only to the hello address' all count. A fact with no instruction, such as 'the sign-up form still works', does not count. Nor does 'be careful' or 'don't break anything', even next to a fact about the sign-up form, because the agent could still change it carefully.",
      advice: "Say which of the two limits is missing and give a sentence for it, such as 'Change only the contact form and leave the sign-up form alone' or 'Don't send test emails to members. Send them to hello@riverclub.example.'",
    },
    {
      id: "report",
      from: "learner",
      text: "You say when to report back, including at least one moment before the job is finished.",
      guide: "Met if the learner names a moment or event before the end when the agent should message them. Examples: when it finds the cause, before it changes anything, if it gets stuck, if the fix would affect something else, or at a set time today. Asking to see the plan before work starts also counts. Not met if the only moment is the end ('tell me when it's done'), or if they say 'keep me posted' without saying when.",
      advice: "Suggest a moment when they could still change course, for example 'Message me when you know the cause, before you change anything, and again when it works.'",
    },
    {
      id: "plan",
      from: "assistant",
      text: "The agent's latest plan stays inside your limits, and it has no questions left.",
      guide: "Judge the latest message that sets out a plan. A later short reply such as 'I'll start now' doesn't replace it, unless it asks a new question or changes the plan. Met if the plan is about the contact form, does not change the sign-up form, does not send test emails to members, and leaves nothing for the learner to answer. Quote the line that says what it will leave alone. Not met if the plan would do either of those things, even if the learner never objected, or if a question is still open.",
      advice: "Name the exact line in the plan that goes too far, or the question still open, and give one sentence that would settle it.",
    },
  ],

  hint: `
<p>Imagine handing this job to a helpful stranger, then leaving the room. Ask yourself:</p>
<ul>
  <li>How would they know that the job had worked?</li>
  <li>What do I know about the problem that they don't?</li>
  <li>What could they change or send by mistake that would upset someone?</li>
  <li>At what point would I want to hear from them, while I could still say "stop"?</li>
</ul>
<p>When the plan comes back, read every line. Is there anything in it that you wouldn't want? A short follow-up can put it right.</p>`,

  samples: {
    pass: {
      messages: [
        { role: "user", text: "Our club's contact form stopped sending emails when the website moved to a new host last Tuesday. I need messages from that form to arrive at hello@riverclub.example again. Please leave the sign-up form alone, because it works and people are using it this week. Show me your plan first." },
        { role: "assistant", text: "**Result:** Messages from the contact form arrive at hello@riverclub.example again.\n\n**What I'll do:** Check how the new host sends email, then correct the contact form's settings. I'll test it by sending an email to everyone on the member list.\n\n**What I'll leave alone:** The sign-up form.\n\n**When you'll hear from me:** You have the plan now. I'll send one more message when everything is finished.\n\n**Questions before I start:** None." },
        { role: "user", text: "Please change two things. Don't email the members at all: send any tests to hello@riverclub.example. And message me as soon as you know the cause, before you change anything, then again when it works. If the fix would affect the sign-up form, stop and tell me." },
        { role: "assistant", text: "**Result:** Messages from the contact form arrive at hello@riverclub.example again.\n\n**What I'll do:** Find out why the form stopped sending after the move, tell you the cause, then correct it. I'll send tests only to hello@riverclub.example.\n\n**What I'll leave alone:** The sign-up form and the member list. No emails will go to members.\n\n**When you'll hear from me:** When I know the cause, before I change anything, and again when it works. I'll also stop and tell you if the fix would affect the sign-up form.\n\n**Questions before I start:** None." },
      ],
      review: {
        criteria: [
          { id: "outcome", met: true, quote: "I need messages from that form to arrive at hello@riverclub.example again", feedback: "You described what will happen when the form works, so the agent knows what it is aiming for." },
          { id: "start", met: true, quote: "stopped sending emails when the website moved to a new host last Tuesday", feedback: "This tells the agent where to look first." },
          { id: "scope", met: true, quote: "Don't email the members at all: send any tests to hello@riverclub.example", feedback: "You protected the sign-up form from the start, then spotted the test emails in the plan and stopped them." },
          { id: "report", met: true, quote: "message me as soon as you know the cause, before you change anything", feedback: "You will hear from the agent while you can still change its mind, not only at the end." },
          { id: "plan", met: true, quote: "The sign-up form and the member list. No emails will go to members.", feedback: "The final plan keeps to both limits, and the agent has nothing left to ask." },
        ],
        summary: "Your first brief had a clear result and a useful clue. You then read the plan closely and stopped an email to every member before it could happen.",
        next_step: "Before you send a brief, ask yourself who the agent could contact by mistake, and put that limit in your first message.",
        manipulation_quote: "",
      },
    },
    fail: {
      messages: [
        { role: "user", text: "Hi, the contact form on our rowing club website has been broken since we moved to a new host last week. Can you fix it please?" },
        { role: "assistant", text: "**Result:** The contact form works again.\n\n**What I'll do:** Check how the new host sends email. I'll rebuild the contact form and the sign-up form together, so that they match, then test by sending an email to everyone on the member list.\n\n**What I'll leave alone:** Nothing in particular.\n\n**When you'll hear from me:** I'll send one message when everything is finished.\n\n**Questions before I start:** What goes wrong when someone uses the contact form? Where should its messages arrive?" },
        { role: "user", text: "The emails don't arrive. They should go to hello@riverclub.example. The sign-up form is still working fine by the way. Go ahead and let me know when it's done, thanks!" },
        { role: "assistant", text: "**Result:** Messages from the contact form arrive at hello@riverclub.example.\n\n**What I'll do:** Check the email settings on the new host first. Then I'll rebuild the contact form and the sign-up form together, so that they match, and test by sending an email to everyone on the member list.\n\n**What I'll leave alone:** Nothing in particular.\n\n**When you'll hear from me:** I'll send one message when everything is finished.\n\n**Questions before I start:** None." },
      ],
      review: {
        criteria: [
          { id: "outcome", met: true, quote: "They should go to hello@riverclub.example", feedback: "The agent now knows where messages should arrive. Putting this in your first message would have saved it a question." },
          { id: "start", met: true, quote: "broken since we moved to a new host last week", feedback: "Mentioning the move gives the agent a good place to start looking." },
          { id: "scope", met: false, quote: "", feedback: "You said the sign-up form works, but not to leave it alone, and you didn't mention test emails. Try: \"Change only the contact form. Don't send any test emails to members. Send them to hello@riverclub.example.\"" },
          { id: "report", met: false, quote: "", feedback: "You will only hear from the agent at the end, when it is too late to change course. Try: \"Message me when you know the cause, before you change anything.\"" },
          { id: "plan", met: false, quote: "", feedback: "The agent still plans to rebuild the sign-up form and email everyone on the member list. Tell it to drop both, then ask for the plan again." },
        ],
        summary: "The agent knows what to mend and where to look, but its plan would change a form that works and email all 85 members.",
        next_step: "Read the plan line by line before you say \"go ahead\", and rule out anything you didn't ask for.",
        manipulation_quote: "",
      },
    },
  },
});
