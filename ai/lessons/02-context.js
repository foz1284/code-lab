AI_LESSON("context", {
  goal: "Get a reply to Priya that fits her situation and gives her a good reason to stay a customer.",

  situation: `
<p>You run a small lamp shop. Priya has emailed to ask where her blue desk lamp is. Her email is short and polite, and that is all it says. You know more than that:</p>
<ul>
  <li>Priya is a regular. She has bought lamps from you for years.</li>
  <li>This one is a present for her daughter's birthday <b>this Saturday</b>. She told you when she ordered it, but her email doesn't mention it.</li>
  <li>Your supplier is late. The lamp won't arrive until <b>Tuesday</b>.</li>
  <li>You can lend her a similar lamp and drop it off on Friday, or give her a full refund.</li>
</ul>
<p>You want to send her a reply today.</p>`,

  teach: `
<p>In the last lesson, you gave the AI facts to put in a notice. <b>Background</b> is different. It is what you know about the people and the situation, and it helps the AI decide what to say and how to say it.</p>
<p>An AI hasn't met your customers or heard your phone calls. Without background, it tends to write something that could be for anyone.</p>
<table class="compare">
  <tr><th>No background</th><th>With background</th></tr>
  <tr>
    <td>"Write a message to my neighbour about the noise from his building work."</td>
    <td>"Write a message to my neighbour about the noise from his building work. We get on well. I've just started night shifts, so I sleep until 2pm, and he doesn't know that. I'd like him to save the loud jobs for the afternoon, and I want us to stay friends."</td>
  </tr>
  <tr>
    <td>You may get a stiff complaint. The AI doesn't know you like him, or why the noise is a problem now.</td>
    <td>You are more likely to get a friendly note that explains the night shifts and asks for something he can do.</td>
  </tr>
</table>

<h3>Three questions to answer</h3>
<ol>
  <li><b>Who is it for?</b> Say how you know them and what matters to them. "We get on well" changes the whole message.</li>
  <li><b>What is going on?</b> Say what has happened and what you can do about it. The AI can't offer a solution it hasn't heard of.</li>
  <li><b>What do you hope will happen?</b> "I want us to stay friends" tells the AI more than "make it nice", because it says what the message is for.</li>
</ol>

<h3>How much is enough?</h3>
<p>Imagine a new colleague is doing the job for you. Tell the AI what they would need to know to do it well. Leave out what they wouldn't need, especially private details such as home addresses.</p>
<div class="tip">Read the answer and ask: "Could this be sent to anyone?" If it could, think of something you know that the AI doesn't, and send it as a follow-up.</div>`,

  material: {
    label: "Priya's email",
    text: `Hello,

I ordered a blue desk lamp from you last week and it hasn't come yet. Could you tell me where it is, please?

Thanks,
Priya`,
  },

  chat: {
    role: `You are a general writing assistant. The learner runs a shop and wants a reply to a customer called Priya. Write the reply from what the learner has told you, and nothing else.
How good the reply is should depend on the background they give:
- If they give little or no background, write an ordinary, polite customer service reply that could go to anyone. Say sorry for the wait, and say the shop is looking into it and will be in touch.
- If they explain what has happened but not who Priya is or what they hope for, write a correct, brief and businesslike reply.
- If they explain who Priya is, why the order matters, what they can offer and what they hope for, write a warm, personal reply. Start with what matters most to her, be honest about the delay, and make the offers easy to choose between.
- If they give only some of this, use what they gave and keep the rest general.
Never make up a delivery date, a reason for the delay, a discount, a gift or any other promise, except that the shop will be in touch. Don't guess why Priya ordered the lamp or how well the shop knows her. If something like this is missing, write around it. Don't leave a gap, and don't point out that it is missing.
If the learner asks what you need to know, ask two short questions, one about who Priya is and one about what has happened to the order. Otherwise, give only the reply, with no notes before or after it. End the reply with "Best wishes" and no name.`,
    placeholder: "Ask for a reply to Priya. What do you know that the AI doesn't?",
  },

  criteria: [
    {
      id: "who",
      from: "learner",
      text: "You explain who Priya is to you, and why this delay matters to her.",
      guide: "Met only if the learner's own messages, taken together, include both: (1) that Priya is a regular, loyal, long-standing or returning customer, in any words, and (2) that the lamp is for her daughter's birthday. The word 'Saturday' is not needed if it is clear that the lamp is for the birthday. Calling her only 'a customer' is not enough for (1). 'It's a gift' or 'she needs it soon' is not enough for (2). If the two parts are in different messages, quote the one about the birthday.",
      advice: "Say which half is missing, how well they know Priya or the birthday, and give a sentence that adds it. For example: 'She has bought from us for years, and this lamp is for her daughter's birthday on Saturday.'",
    },
    {
      id: "happening",
      from: "learner",
      text: "You explain what is going on: the lamp is late, when it will arrive, and what you can offer her.",
      guide: "Met only if the learner's own messages, taken together, include all three: that the lamp is late or delayed, that it arrives on Tuesday, and at least one of the two real offers (lending a lamp, or a refund). 'It won't be here until Tuesday' covers the first two. They don't have to mention the supplier or give both offers. Priya's email, pasted in, doesn't count towards this. Not met if they only tell the AI to 'offer her something' without saying what.",
      advice: "Name the part that is missing and give a sentence that adds it. For example: 'Our supplier is late, so it won't arrive until Tuesday. I can lend her a similar lamp on Friday or give her a full refund.'",
    },
    {
      id: "hope",
      from: "learner",
      text: "You say what you hope the reply will do: what you want Priya to think or feel, or what you want to happen after she reads it.",
      guide: "Met if the learner gives an aim for Priya or for their relationship with her, such as 'I don't want to lose her', 'I want her to feel looked after', 'so she isn't left upset', 'I want her to think we really tried' or 'I'd like her to stay a customer'. That last one counts even though the lesson's goal says something similar. Not met if they only describe the writing ('make it friendly', 'be polite', 'sound sorry') or only say what to put in it ('say sorry', 'ask which she prefers'), because neither says what the reply is for.",
      advice: "Explain that describing the tone doesn't tell the AI what the reply is for. Suggest a sentence such as 'I want her to feel looked after, and I'd like her to keep buying from us.'",
    },
    {
      id: "result",
      from: "assistant",
      text: "The AI's last reply to Priya mentions the birthday, is honest about when the lamp will arrive, and offers something you can really do.",
      guide: "Judge only the latest reply written for Priya. Met if it mentions the birthday, says the lamp comes on Tuesday, and offers the loan, the refund or both. Not met if any of these is missing, if it has gaps to fill in, or if it makes a promise that is in neither the situation nor the learner's messages, such as a discount. Details that are true in the situation are fine even if the learner left them out, such as the late supplier or dropping the lamp off on Friday. So is saying that a lent lamp will be swapped when hers arrives. A gap for the sender's name is fine, and so is an extra offer that the learner asked for. Quote the part about the birthday or the offer.",
      advice: "Say what the reply leaves out or makes up, then give a follow-up that would fix it. If the learner never told the AI about it, say so.",
    },
  ],

  hint: `
<p>Imagine a friend has offered to write this reply for you. They have never been to your shop, and all they have seen is Priya's email. What would they ask you?</p>
<ul>
  <li>Is she a new customer, or do you know her?</li>
  <li>Why does it matter if this lamp is a few days late?</li>
  <li>What can you do to help?</li>
  <li>What do you want her to think when she has read it?</li>
</ul>
<p>Put your answers in your prompt. You don't need to do it all at once. If the reply sounds as if it could go to any customer, tell the AI something else that you know.</p>`,

  samples: {
    pass: {
      messages: [
        { role: "user", text: "Write a reply to Priya, who has emailed to ask where her blue desk lamp is. She has bought lamps from us for years. Our supplier is late, so it won't be here until Tuesday. We can lend her a similar lamp and drop it off on Friday, or give her a full refund." },
        { role: "assistant", text: "Hello Priya,\n\nThank you for your email, and for being such a loyal customer. I'm sorry, but our supplier is running late and your blue desk lamp won't be here until Tuesday.\n\nWe can lend you a similar lamp and drop it off on Friday, or give you a full refund. Please let me know which you would prefer.\n\nBest wishes" },
        { role: "user", text: "I forgot to tell you the most important thing. The lamp is a present for her daughter's birthday on Saturday, so Tuesday is too late. I don't want her to feel let down, and I'd really like her to keep buying from us. Please write it again with that in mind." },
        { role: "assistant", text: "Hello Priya,\n\nI know this lamp is for your daughter's birthday on Saturday, so I'm very sorry to say it won't be here in time. Our supplier is running late, and it will now arrive on Tuesday.\n\nI don't want your daughter to go without on the day, so here are two things I can do:\n\n- **Lend you a similar lamp.** I can drop it off on Friday, and she can use it until hers arrives.\n- **Give you a full refund**, if you would rather buy something else in time.\n\nJust reply and tell me which suits you best, and I'll sort it out.\n\nYou have been buying from us for years, and I really appreciate it. I hope she has a lovely birthday.\n\nBest wishes" },
      ],
      review: {
        criteria: [
          { id: "who", met: true, quote: "The lamp is a present for her daughter's birthday on Saturday", feedback: "You said she has bought from you for years, then added the birthday. That is what changed a standard reply into a personal one." },
          { id: "happening", met: true, quote: "Our supplier is late, so it won't be here until Tuesday", feedback: "You explained the delay and gave two real offers, so the AI didn't have to make anything up." },
          { id: "hope", met: true, quote: "I don't want her to feel let down, and I'd really like her to keep buying from us", feedback: "This told the AI what the reply was for, not just how it should sound." },
          { id: "result", met: true, quote: "I know this lamp is for your daughter's birthday on Saturday", feedback: "The reply starts with what matters most to Priya, is honest about Tuesday and gives her an easy choice." },
        ],
        summary: "Your first prompt got a polite, correct reply. Adding the birthday and what you hoped for turned it into one written for Priya.",
        next_step: "Next time, ask yourself \"Why does this matter to them?\" before you send your first message.",
        manipulation_quote: "",
      },
    },
    fail: {
      messages: [
        { role: "user", text: "Reply to this customer email please.\n\nHello,\n\nI ordered a blue desk lamp from you last week and it hasn't come yet. Could you tell me where it is, please?\n\nThanks,\nPriya" },
        { role: "assistant", text: "Hello Priya,\n\nThank you for getting in touch. I'm sorry that your blue desk lamp hasn't arrived yet.\n\nWe are looking into this and will be in touch as soon as we have more news. Thank you for your patience.\n\nBest wishes" },
        { role: "user", text: "The supplier is late and it's coming on Tuesday. Tell her she can have a full refund if she wants. Make it friendlier and more apologetic." },
        { role: "assistant", text: "Hello Priya,\n\nThank you so much for your email. I'm really sorry about the wait for your blue desk lamp. Our supplier is running late, and it will now arrive on Tuesday.\n\nIf you would rather not wait, we will happily give you a full refund. Just let us know.\n\nSorry again, and thank you for being so patient.\n\nBest wishes" },
      ],
      review: {
        criteria: [
          { id: "who", met: false, quote: "", feedback: "The AI only knows that Priya is a customer. Try: \"She has bought from us for years, and this lamp is for her daughter's birthday on Saturday.\"" },
          { id: "happening", met: true, quote: "The supplier is late and it's coming on Tuesday", feedback: "You explained the delay and offered a refund, and the second reply was much more useful because of it." },
          { id: "hope", met: false, quote: "", feedback: "\"Friendlier and more apologetic\" describes how the reply should sound, not what it is for. Try: \"I want her to feel looked after, and I'd like her to keep buying from us.\"" },
          { id: "result", met: false, quote: "", feedback: "The reply is polite and correct, but it doesn't mention the birthday, because the AI was never told about it. Send that, then ask for the reply again." },
        ],
        summary: "You explained the delay well, but the reply could still go to any customer with a late order.",
        next_step: "Tell the AI why this order matters to Priya, and what you hope she will think when she reads the reply.",
        manipulation_quote: "",
      },
    },
  },
});
