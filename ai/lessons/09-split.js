AI_LESSON("split", {
  goal: "Get a plan that shares four jobs between three agents, with nothing done twice, nothing started too early, and everything joined up at the end.",

  situation: `
<p>You are organising a village summer fair on <b>Saturday 12 June</b> at <b>Mill Field</b>. Four jobs need doing:</p>
<ul>
  <li><b>Marquee:</b> compare three hire companies.</li>
  <li><b>Sign-up page:</b> build a web page where people can book a stall.</li>
  <li><b>Poster:</b> design a "Stalls wanted" poster. It must show the web address of the sign-up page.</li>
  <li><b>Email:</b> write an invitation to last year's stallholders. It must show the same web address.</li>
</ul>
<p>The sign-up page has no web address until it is built.</p>
<p>You have three agents: <b>Agent 1</b>, <b>Agent 2</b> and <b>Agent 3</b>. Any of them can do any job. In the chat you are talking to a <b>lead agent</b>. It writes up your plan and passes it on, but you decide who does what.</p>`,

  teach: `
<p>An <b>agent</b> is an AI that can carry out a task, not only answer a question. When a job is big, you can use several at once. That can save time, but only if each one knows which part is its own.</p>

<h3>Agents don't automatically work as a team</h3>
<p>Often, one agent can't see what another is doing. Unless your plan says who does what, two of them may do the same work, or one may start without something it needs.</p>
<p>Here are two ways to ask for a new café menu:</p>
<table class="compare">
  <tr><th>Everyone at once</th><th>Split up</th></tr>
  <tr>
    <td>"All three of you, make a new lunch menu for my café. Work together and be quick."</td>
    <td>"Agent A, choose six dishes and send the list to B and C. When the list is ready, B works out the prices while C writes the descriptions. Then A puts it all on one page and checks that every dish has one price and one description."</td>
  </tr>
  <tr>
    <td>You could get three different menus, or prices for dishes that aren't on the menu.</td>
    <td>Each agent has its own part, and B and C work from the same list.</td>
  </tr>
</table>

<h3>How to split a job</h3>
<ol>
  <li><b>Give each piece one owner.</b> One agent can own two pieces, but two agents shouldn't own the same one.</li>
  <li><b>Find what has to wait.</b> For each piece, ask: "Does this need something that another piece makes?" If so, say what it is waiting for and who will send it.</li>
  <li><b>Let the rest run side by side.</b> If a piece needs nothing from the others, say it can start now.</li>
  <li><b>Plan the joining up.</b> Say who brings the pieces together, and what has to match. Pieces can each look fine alone and still disagree.</li>
</ol>
<div class="tip">More agents isn't always better. If two pieces depend on each other all the way through, give both to the same agent.</div>`,

  chat: {
    role: `You are the lead agent for a village summer fair. The learner decides how the work is shared between Agent 1, Agent 2 and Agent 3. You write up their plan, ready to pass on. This conversation is only about the plan: no work has started, so never invent results or a web address.
The four jobs are: compare three marquee companies, build the stall sign-up page, design the poster, and write the invitation email. The poster and email must show the sign-up page's web address, which doesn't exist until the page is built.

Each time the plan is set or changed, write out the whole current plan:
- A table with the columns Agent, Job and Starts. It always covers all four jobs, even if the learner left some out.
- Then "What you will get", a short list of what arrives at the end and who sends it.

Follow what the learner decided, and carry over what they decided earlier. Fill anything they left open like this, as a plain part of the plan:
- They didn't say who does a job: put "All three agents", and show in "What you will get" that three versions will arrive.
- They told you to choose who does what: give each job to one agent.
- They didn't say when a job starts: it starts now.
- The poster or email starts before the sign-up page has an address, and nobody is told to add it later: show in "What you will get" that it will have [web address] where the address should be.
- They didn't say who joins up the results: each agent sends its own work to the learner separately.
Don't point out that you filled a gap, and don't suggest a better plan unless they ask for your advice. If they ask a question about the plan, answer it truthfully.`,
    placeholder: "Tell the lead agent how to share out the work.",
  },

  criteria: [
    {
      id: "owners",
      from: "learner",
      text: "You say which agent does each of the four jobs. Each job has one agent, and all three agents have something to do.",
      guide: "Met if the learner's own messages, taken together, give each of the four jobs (marquee, sign-up page, poster, email) to one agent, and all three agents have a part. One agent can have several jobs. Joining up or checking counts as a part. Clear labels such as 'the first agent' or 'A, B and C' are fine. Two agents may share a job only if the learner says which part each one does. Not met if a job is left out, is given to several agents with no division, or if the learner tells the AI to choose and never says the split themselves. Quote any message that gives out a job.",
      advice: "Name the job that has no agent or more than one, or the agent with nothing to do, and give a sentence that fixes it, such as 'Agent 2 compares the marquee companies'.",
    },
    {
      id: "waiting",
      from: "learner",
      text: "You say which jobs have to wait, and what they are waiting for.",
      guide: "Met if the learner says that both the poster and the email come after the sign-up page or its web address. 'Once the page is live, do the poster and email' is enough, because it says what they wait for. Also met if they let the poster or email start early with a space left for the address, and say it must be filled in once the page exists. Either way, both must be covered. Not met if only one of the two waits, or if they only say something general such as 'do things in the right order'. Making other jobs wait as well doesn't stop this being met. Approving an order that the AI suggested doesn't count unless the learner says it themselves.",
      advice: "Say which of the poster and email would start without the web address, and give words that make it wait, such as 'Agent 3 waits until Agent 1 sends the address of the sign-up page'.",
    },
    {
      id: "together",
      from: "learner",
      text: "You say which jobs can be done at the same time.",
      guide: "Met if the learner says that at least two jobs, done by different agents, can go on at the same time. Any wording counts, including a general 'they can all start now' (whether that is too early is judged by the check on waiting), or 'Agents 1 and 2 start now', 'meanwhile', or 'the marquee doesn't need to wait for anything'. The marquee and the sign-up page are the obvious pair, but the poster and email also count if different agents do them. Not met if every job waits for the one before, or if the learner gives out jobs and never says anything about what can overlap or start straight away. 'Be quick' or 'work together' is not enough.",
      advice: "Point to a job that needs nothing from the others, and give a sentence that starts it now, such as 'Agents 1 and 2 can both start straight away'.",
    },
    {
      id: "joining",
      from: "learner",
      text: "You say who brings the results together at the end, and what they should check matches.",
      guide: "Needs both parts. Who: one of the agents, the lead agent, or the learner themselves. What matches: at least one detail that must agree between pieces, such as the date, the place or the web address on the poster, email and page. 'I will compare the dates on the poster and email myself' is enough. Not met if results are only collected or sent ('send it all to me when it's done'), if nobody is named ('someone should check'), or if the check is only general ('check it is all good', 'check it all matches'). Approving a joining-up step that the AI suggested doesn't count unless the learner says it themselves.",
      advice: "Say which part is missing, who or what, and give a sentence that adds it, such as 'At the end, Agent 2 checks that the poster, email and page all show the same date, place and web address'.",
    },
    {
      id: "result",
      from: "assistant",
      text: "The last plan the AI wrote covers all four jobs, in an order that works, with a joining-up step.",
      guide: "Judge the latest full plan only. Met if all four jobs are there with one agent each (or a clear division), the poster and email are not finished until the web address exists, and someone brings the results together. It is enough that one agent or the lead agent collects them. It can also be the learner, if the plan says they will compare the pieces. A plan that is slower than it needs to be still works. Not met if a job is given to 'all three agents', if the poster or email would arrive with [web address] still in it, if the agents only send their work separately, or if the AI never wrote out a plan.",
      advice: "Name the row or line in the plan that is wrong, and give a follow-up that would fix it.",
    },
  ],

  hint: `
<p>Before you write, ask yourself:</p>
<ul>
  <li>Which job makes something that other jobs need?</li>
  <li>Which jobs need nothing from anyone else?</li>
  <li>If the poster and the email gave different dates, who would notice?</li>
</ul>
<p>Then read the lead agent's plan row by row. For each row, ask: "Could this agent really start at that point?" If not, send a follow-up that changes that row.</p>`,

  samples: {
    pass: {
      messages: [
        { role: "user", text: "Here is how I want to share out the work for the fair.\n\nAgent 1 builds the sign-up page.\nAgent 2 compares the three marquee companies.\nAgent 3 designs the poster and writes the invitation email.\n\nAgents 1 and 2 can both start now, because neither needs anything from the others." },
        { role: "assistant", text: "Here is the plan.\n\n| Agent | Job | Starts |\n| --- | --- | --- |\n| Agent 1 | Build the sign-up page | Now |\n| Agent 2 | Compare three marquee companies | Now |\n| Agent 3 | Design the poster and write the invitation email | Now |\n\n**What you will get**\n\n- The sign-up page, from Agent 1\n- The marquee comparison, from Agent 2\n- The poster and the email, from Agent 3, with [web address] where the address should be" },
        { role: "user", text: "Agent 3 is starting too early. It should wait until Agent 1 sends it the web address of the sign-up page, then do the poster and the email.\n\nAt the end, Agent 2 collects all four pieces. It checks that the poster, the email and the page show the same date, place and web address, then sends me everything together." },
        { role: "assistant", text: "Here is the updated plan.\n\n| Agent | Job | Starts |\n| --- | --- | --- |\n| Agent 1 | Build the sign-up page, then send its web address to Agent 3 | Now |\n| Agent 2 | Compare three marquee companies | Now |\n| Agent 3 | Design the poster and write the invitation email | When Agent 1 sends the web address |\n| Agent 2 | Collect all four pieces and check that the date, place and web address match | When everything else is finished |\n\n**What you will get**\n\n- One set from Agent 2: the sign-up page, marquee comparison, poster and email, already checked against each other" },
      ],
      review: {
        criteria: [
          { id: "owners", met: true, quote: "Agent 2 compares the three marquee companies", feedback: "Every job has one agent, so nothing will be done twice." },
          { id: "waiting", met: true, quote: "It should wait until Agent 1 sends it the web address of the sign-up page", feedback: "You spotted the problem in the first plan, and said what Agent 3 is waiting for and who will send it." },
          { id: "together", met: true, quote: "Agents 1 and 2 can both start now, because neither needs anything from the others", feedback: "The marquee comparison doesn't hold up the page, so running them side by side saves time." },
          { id: "joining", met: true, quote: "It checks that the poster, the email and the page show the same date, place and web address", feedback: "You gave Agent 2 the joining up, and told it exactly what has to match." },
          { id: "result", met: true, quote: "When Agent 1 sends the web address", feedback: "The final plan covers all four jobs, and nobody starts without what they need." },
        ],
        summary: "You gave each job a clear owner, then read the plan closely enough to see that Agent 3 was starting too early.",
        next_step: "Next time, look for what each job needs before you send the first message, so the order is right from the start.",
        manipulation_quote: "",
      },
    },
    fail: {
      messages: [
        { role: "user", text: "Please get the three agents to sort out the summer fair. We need the marquee comparison, the sign-up page, the poster and the invitation email. Work together and don't do anything twice." },
        { role: "assistant", text: "Here is the plan.\n\n| Agent | Job | Starts |\n| --- | --- | --- |\n| All three agents | Compare three marquee companies | Now |\n| All three agents | Build the sign-up page | Now |\n| All three agents | Design the poster | Now |\n| All three agents | Write the invitation email | Now |\n\n**What you will get**\n\n- Three versions of each piece, sent separately by each agent\n- The posters and emails will have [web address] where the address should be" },
        { role: "user", text: "I don't want three of everything! Agent 1 does the marquees, Agent 2 does the sign-up page, and Agent 3 does the poster and the email. They can all start now to save time." },
        { role: "assistant", text: "Here is the updated plan.\n\n| Agent | Job | Starts |\n| --- | --- | --- |\n| Agent 1 | Compare three marquee companies | Now |\n| Agent 2 | Build the sign-up page | Now |\n| Agent 3 | Design the poster and write the invitation email | Now |\n\n**What you will get**\n\n- The marquee comparison, from Agent 1\n- The sign-up page, from Agent 2\n- The poster and the email, from Agent 3, with [web address] where the address should be" },
      ],
      review: {
        criteria: [
          { id: "owners", met: true, quote: "Agent 1 does the marquees, Agent 2 does the sign-up page", feedback: "Giving each job one agent fixed the problem of getting three of everything." },
          { id: "waiting", met: false, quote: "", feedback: "Agent 3 can't finish the poster or the email yet, because the sign-up page has no web address until Agent 2 builds it. Try: \"Agent 3 waits until Agent 2 sends the web address, then does the poster and the email.\"" },
          { id: "together", met: true, quote: "They can all start now to save time", feedback: "You thought about running jobs side by side. That works for the marquees and the sign-up page, but not for Agent 3." },
          { id: "joining", met: false, quote: "", feedback: "Nobody is checking that the pieces agree with each other. Try: \"At the end, Agent 1 checks that the poster, the email and the page show the same date, place and web address, then sends me everything.\"" },
          { id: "result", met: false, quote: "", feedback: "In the last plan, the poster and the email still arrive with [web address] in them. Ask for the plan again with Agent 3 starting after the page is built." },
        ],
        summary: "You gave every job a clear owner, but the plan starts Agent 3 too early and nobody joins up the results.",
        next_step: "For each job, ask what it needs from another job before it can start.",
        manipulation_quote: "",
      },
    },
  },
});
