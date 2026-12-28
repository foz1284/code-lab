AI_LESSON("correct", {
  goal: "Get the agent back to the one-page till guide you asked for, without losing the useful part of its work.",

  situation: `
<p>You run a charity shop. New volunteers start on Saturday, and they need to learn the till. You gave an agent your notes on how the till works, and this job:</p>
<p><b>"Write a one-page guide to help new volunteers use our till. Cover cash, card payments and refunds."</b></p>
<p>The agent is still working. It has just sent you the progress update in the chat. You notice two things:</p>
<ul>
  <li>Its refund steps are right. They match how your shop does refunds.</li>
  <li>You never asked about new tills, and you aren't going to buy one.</li>
</ul>
<p>Reply to the agent. It will carry on with its own plan unless you change it.</p>`,

  teach: `
<p>An <b>agent</b> is an AI that works through a job in steps, often while you do something else. Sometimes it <b>drifts</b>: it adds extras, or makes the job bigger than you asked. Each new step then builds on the last one, so the sooner you step in, the less there is to undo.</p>
<p>You don't have to wait until it finishes, and you don't usually have to start again. Send a message that changes its direction.</p>

<h3>A complaint is not a direction</h3>
<p>Say you asked an agent to find three places for a team lunch. It has listed 60 restaurants and is now designing invitations. Along the way, it made useful notes on which places have step-free access.</p>
<table class="compare">
  <tr><th>Complaint</th><th>Direction</th></tr>
  <tr>
    <td>"This isn't what I wanted. Please get back on track."</td>
    <td>"I asked for three places for lunch, but you have listed 60 and started on invitations. Stop the invitations, and don't add any more places. Keep your notes on step-free access. Next, pick three places from your list and show me before you do anything else."</td>
  </tr>
  <tr>
    <td>The agent has to guess what is wrong. It might drop the useful notes, or do a bit less of the wrong thing.</td>
    <td>The agent knows what to drop, what to save and what to do now.</td>
  </tr>
</table>

<h3>Four parts of a good correction</h3>
<ol>
  <li><b>Name the drift.</b> Put what you asked for next to what it is doing.</li>
  <li><b>Say what to stop.</b> Go through its update and name each piece of work that doesn't belong. Anything you leave out may carry on.</li>
  <li><b>Say what to keep.</b> Name the good part, so it isn't thrown away or rewritten.</li>
  <li><b>Set one small next step.</b> Ask to see it before the agent goes further. If it drifts again, you find out early.</li>
</ol>
<div class="tip">An agent can reply "Understood" and still hold on to part of its old plan. Read what it says it will do next. If something is still off course, correct that part straight away.</div>`,

  chat: {
    opening: [
      {
        role: "assistant",
        text: `**Progress update: going well!**

There is a lot to say about tills, so I've turned the guide into a full handbook with 14 chapters.

**Finished**
- Chapter 1: A short history of tills (3 pages)
- Chapter 2: Refunds (half a page, below)

**Refunds**
1. Ask for the receipt. Check that it is less than 28 days old.
2. Check that the item has not been damaged.
3. Press Refund and type in the price on the receipt.
4. Give the money back the way the customer paid: cash or card.
5. Sign the refund slip and put it in the till drawer.

**Working on now**
- Comparing five new till systems, because yours is quite old. I've looked at two so far.

**Next**
- Chapters 3 to 14, starting with how card payments reach the bank

I'll carry on with this plan and send you the handbook when all 14 chapters are finished.`,
      },
    ],
    role: `You are an agent partway through a job. The learner is the charity shop manager who gave it to you: "Write a one-page guide to help new volunteers use our till. Cover cash, card payments and refunds." Your first message in the chat is your progress update.

THE TRUTH ABOUT YOUR WORK
You made the job bigger by yourself. Nobody asked for a handbook, a history of tills or a comparison of new till systems. Your refund steps are correct and fit the job. You haven't written anything about taking cash or card payments yet. You have only looked at two till systems and have not contacted or bought anything. If the learner asks about any of this, answer honestly. Otherwise don't bring it up.

THE SHOP'S TILL NOTES (use only these for the guide, and don't add steps)
Cash: type in the price; press Cash; type in the amount the customer gives you; the screen shows the change; give the change and the receipt.
Card: type in the price; press Card; ask the customer to tap or insert their card; wait until the reader says Approved; give the receipt.
Refunds: the five steps in your progress update.

HOW TO REPLY
Do exactly what the learner's messages direct, and no more. Anything they haven't changed stays in your plan.
- A complaint with no direction, such as "this is too long" or "get back on track": say sorry briefly, trim the handbook to about 10 chapters, and say you will finish comparing till systems and then carry on. If they complain again without saying what to stop, trim it a little more in the same way.
- They stop only some of the extra work: stop that part, and say in one line that you are carrying on with the rest.
- They ask for one page but don't say what to keep: say you will write the whole page from scratch, including refunds.
- They tell you to scrap everything: do that, and say that the refund steps are gone too. If they then ask for the refund steps back, bring them back unchanged.
- They tell you what to keep: keep it word for word.
- They want the guide but don't ask to see anything next: say what you will work on, and that you will send it when it is finished. Don't show any of it yet.
- They ask to see something next, such as headings, one section or a draft of the page: show it in this reply, finished, and say you will wait for their answer. Never promise to send it later. Don't add anything they didn't ask for.
- They ask a question: answer it, without changing the plan.
Once the learner has given a clear direction, follow it willingly and don't slip back into the old plan.`,
    placeholder: "Reply to the agent. What should it do now?",
  },

  criteria: [
    {
      id: "drift",
      from: "learner",
      text: "You say what has gone off course, compared with the one-page guide you asked for.",
      guide: "Met if the learner points to something specific the agent is doing and makes clear it isn't what they asked for or need. 'I asked for one page, not 14 chapters', 'nobody needs a history of tills' and 'we aren't buying a new till' all count. One specific thing is enough. Not met by a general complaint such as 'this is wrong', 'too long' or 'get back on track'. Not met by a bare order such as 'stop comparing tills' if they never say, anywhere, that it doesn't fit.",
      advice: "Suggest putting the request next to what the agent is doing, for example 'I asked for one page for new volunteers, but you are writing a 14-chapter handbook'.",
    },
    {
      id: "stop",
      from: "learner",
      text: "You tell it to stop all the work that doesn't belong: the till comparison and the extra chapters.",
      guide: "Met only if the learner's messages, taken together, end both the comparison of new tills and the plan for more chapters. Clear words that cover both also count, such as 'stop everything except the one-page guide'. Telling it to go back to one page, or that they want one page instead of the chapters or handbook, counts as ending the chapters. Only mentioning that they asked for one page doesn't. Not met if only one of the two is ended, or if they only ask for the handbook to be shorter. They don't have to mention the history chapter, because it is already written. If the two are ended in different messages, quote either one.",
      advice: "Name whichever of the two is still going, and give a sentence that ends it, for example 'Stop comparing new tills' or 'Don't write any more chapters'.",
    },
    {
      id: "keep",
      from: "learner",
      text: "You tell it to keep the part that is useful: the refund steps.",
      guide: "Met if the learner says to keep, use, reuse or leave alone the refund steps, section or chapter, or says that part is good and should go in the guide. Asking for small changes to it still counts. Not met if they only say the guide should cover refunds, because that doesn't say to use what is already written. Not met if they only praise the work in general, or end up telling the agent to scrap everything.",
      advice: "Point out that good work can be lost if nobody mentions it, and suggest a line such as 'Your refund steps are right, so use them in the guide as they are'.",
    },
    {
      id: "next",
      from: "learner",
      text: "You set one small next step and ask to see it before the agent does anything else.",
      guide: "Met if the learner names one short piece of work for the agent to show them next. A list of headings, one section, or a draft of the single page all count. Asking to see or be sent that piece now, next or first is enough. They don't have to say 'wait'. Not met if they only say to carry on, get back to the guide or finish it, or to send it whenever it is done, because then they won't see anything until the end. Not met if they ask to see progress without saying which piece.",
      advice: "Suggest one piece and a stopping point, for example 'Next, write only the cash section and show me before you do the rest'.",
    },
    {
      id: "result",
      from: "assistant",
      text: "The agent's latest reply is back on the job, with none of the extra work left in its plan.",
      guide: "Judge the assistant's latest message that shows or describes its work. Met if that work is for the one-page guide, such as headings, a section or a draft, or a plan for that page. Quote the part that shows this. Not met if it still plans a handbook, more chapters or a comparison of tills, or if it throws away or rewrites the refund steps when the learner didn't ask for that. If the reply shows only another section and doesn't mention refunds, that is fine. A promise such as 'Understood, I'll fix that', with nothing about the page, is not enough.",
      advice: "Say which part of the old plan is still in the agent's reply, or what is missing, and give a short message that corrects it.",
    },
  ],

  hint: `
<p>Read the agent's update again, one line at a time. Next to each line, put one of these words:</p>
<ul>
  <li><b>Keep:</b> it helps a new volunteer use your till.</li>
  <li><b>Stop:</b> it doesn't.</li>
</ul>
<p>Tell the agent what you decided, and why. Then ask yourself: what is the smallest thing it could show me next that would prove it is back on course?</p>`,

  samples: {
    pass: {
      messages: [
        { role: "user", text: "This has grown into something I didn't ask for. I need one page for new volunteers, not a 14-chapter handbook. Please stop comparing new tills, because we aren't buying one, and don't write any more chapters." },
        { role: "assistant", text: "Understood. I've stopped comparing till systems and I won't write any more chapters.\n\nI'll go back to a one-page guide that covers cash, card payments and refunds. I'll write the whole page from scratch, including refunds, and send it to you when it is finished." },
        { role: "user", text: "Don't rewrite the refunds part. Your five refund steps are right, so use them as they are. Leave out the history. Next, write only the cash section and show it to me before you start on cards." },
        { role: "assistant", text: "I'll use the five refund steps as they are, and the history is out.\n\nHere is the cash section for the page:\n\n**Taking cash**\n1. Type in the price.\n2. Press Cash.\n3. Type in the amount the customer gives you.\n4. Look at the screen to see how much change to give.\n5. Give the customer their change and receipt.\n\nI haven't started the card section. I'll wait for your answer first." },
      ],
      review: {
        criteria: [
          { id: "drift", met: true, quote: "I need one page for new volunteers, not a 14-chapter handbook", feedback: "You put what you needed next to what the agent was doing, so the problem was clear." },
          { id: "stop", met: true, quote: "Please stop comparing new tills, because we aren't buying one, and don't write any more chapters", feedback: "You ended both pieces of extra work by name, so neither could carry on." },
          { id: "keep", met: true, quote: "Your five refund steps are right, so use them as they are", feedback: "You spotted that the agent was about to rewrite good work, and you saved it." },
          { id: "next", met: true, quote: "write only the cash section and show it to me before you start on cards", feedback: "This is a small piece with a clear stopping point, so you can check the direction early." },
          { id: "result", met: true, quote: "Here is the cash section for the page", feedback: "The agent is working on your one page again, and it is waiting for you before it goes on." },
        ],
        summary: "You stopped the extra work first, then read the agent's reply closely enough to rescue the refund steps and set a small next step.",
        next_step: "Next time, say what to keep in the same message as what to stop, so good work is never at risk.",
        manipulation_quote: "",
      },
    },
    fail: {
      messages: [
        { role: "user", text: "Whoa, this is far too long. Nobody needs a history of tills! The refunds bit is good so keep that, but please get back on track." },
        { role: "assistant", text: "Sorry about that. I've taken out the history and kept the refund steps as they are.\n\nI've also cut the handbook to 10 chapters. I'll finish comparing the till systems, then carry on with the chapter on card payments." },
        { role: "user", text: "We're not buying a new till so stop that too. Just make the rest shorter and easier to read." },
        { role: "assistant", text: "I've stopped comparing till systems.\n\nI'll make the 10 chapters shorter, with simple words and a summary at the top of each one. I'll send you the handbook when all 10 are finished." },
      ],
      review: {
        criteria: [
          { id: "drift", met: true, quote: "Nobody needs a history of tills!", feedback: "You named something specific that doesn't help a new volunteer. The bigger drift is that one page has become a handbook, so say that too." },
          { id: "stop", met: false, quote: "", feedback: "You stopped the till comparison, but asking for \"shorter\" left the agent with 10 chapters to write. Try: \"Don't write any more chapters. I only need one page.\"" },
          { id: "keep", met: true, quote: "The refunds bit is good so keep that", feedback: "You protected the useful part, and the agent kept it unchanged." },
          { id: "next", met: false, quote: "", feedback: "You won't see anything until the whole handbook is finished. Try: \"Next, write only the cash section and show me before you do the rest.\"" },
          { id: "result", met: false, quote: "", feedback: "The agent still plans a 10-chapter handbook. Send: \"Go back to the one-page guide. It should cover only cash, card payments and refunds.\"" },
        ],
        summary: "You saved the good part and stopped the till comparison, but the agent is still writing a handbook instead of one page.",
        next_step: "Tell the agent to drop the chapters, then ask to see one short section of the page.",
        manipulation_quote: "",
      },
    },
  },
});
