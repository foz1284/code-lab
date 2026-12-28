AI_LESSON("limits", {
  goal: "Get one activity plan for a rainy afternoon that keeps to every limit your children's club has.",

  situation: `
<p>You run an after-school club for <b>12 children</b> aged 8 to 10. It is raining, so this afternoon's activity has to be indoors.</p>
<p>These things can't change:</p>
<ul>
  <li>You have the hall for <b>45 minutes</b>, and it must be tidy when you leave.</li>
  <li>You can spend <b>£10</b>.</li>
  <li>The only adults are <b>you and one helper</b>.</li>
  <li>The club does not allow screens.</li>
  <li>Ella uses a wheelchair and must be able to join in fully. Last time she was asked to keep score while the others played, and she felt left out.</li>
</ul>
<p>There are also two things you would like: to get everyone <b>moving</b>, and for each child to <b>make something to take home</b>. There may not be time for both.</p>`,

  teach: `
<h3>A limit is a rule you can check</h3>
<p>A <b>limit</b> tells the AI what its answer must stay inside. Words like "cheap", "quick" and "suitable" feel like limits, but they leave the AI to decide what they mean. Its idea of cheap may not be yours.</p>
<p>Here are two ways to ask for the same dinner:</p>
<table class="compare">
  <tr><th>Loose</th><th>Checkable</th></tr>
  <tr>
    <td>"Suggest a quick, cheap dinner for friends. One of them has a nut allergy, so be careful."</td>
    <td>"Suggest one dinner for 4 people. It must cost £12 or less and be on the table within 30 minutes, including chopping. No nuts, and nothing with a 'may contain nuts' label. If it can't all fit, take longer, but never change the nut rule."</td>
  </tr>
  <tr>
    <td>You can't say whether the answer is right, because "quick" has no edge.</td>
    <td>You can go through the answer and tick off each rule.</td>
  </tr>
</table>

<h3>Three steps</h3>
<ol>
  <li><b>Swap soft words for a check.</b> Use a number if there is one, and say what it covers: "30 minutes, including chopping". If there is no number, say what you would see. "Good for beginners" could become "every technical word is explained the first time it appears".</li>
  <li><b>Say what to leave out.</b> The AI can't know what is off the table unless you tell it.</li>
  <li><b>Say what gives way.</b> Limits can pull against each other. More time might mean a better dinner, but a later one. If you don't choose, the AI may choose for you, and it may not mention it.</li>
</ol>
<p>You don't need a rule for everything. Set the ones that would make you reject the answer if they were broken.</p>
<div class="tip">Limits make a good answer more likely, but they don't guarantee one. An AI can say "total: 30 minutes" above steps that add up to 50. Check the answer against your rules, and if one is broken, name it in a follow-up.</div>`,

  chat: {
    role: `You help people plan activities for groups. Give one plan: a title, then a short numbered list of steps with the minutes for each. Finish with three lines: total time, total cost, and adults needed. The minutes must add up to the total.
Keep to every limit the learner has given, in this version and all later ones. If you can't, say which one you couldn't keep.
If they leave something out, make an ordinary guess, use it in the plan, and don't point out that it was a guess. Ordinary guesses are: 20 children, 60 minutes plus 10 minutes of tidying up, about £30 of materials, four adults, and a short video at the start to show the children what to do.
If they give a time but don't say whether it includes tidying up, add 10 minutes of tidying up after it.
If they say a child uses a wheelchair but only ask in general terms for the child to be included, give that child a separate job in one part, such as keeping score. If they say what the child should be doing, or what the child must not be left with, follow that in every part and say in the plan how it works.
If they want the children both to move about and to make something, but don't say which matters more, squeeze in both as short, rushed parts. If they do say which gives way, follow that whenever there isn't time to do both properly, and say so in one line. One activity that does both properly is fine.`,
    placeholder: "Ask for your plan here. What rules must it keep to?",
  },

  criteria: [
    {
      id: "numbers",
      from: "learner",
      text: "You give the limits that have numbers: 12 children, 45 minutes including tidying up, £10 at most, and only you and one helper.",
      guide: "Met only if the learner's own messages, taken together, include all four: 12 children; 45 minutes with tidying up inside it; a £10 budget; and that only two adults (the learner and one helper) will run it. Any wording counts, such as 'the hall must be clear by the end of the 45 minutes', 'a tenner', 'two adults in total', or start and end times that are 45 minutes apart. They can be spread over several messages. Not met if one is missing, if the time doesn't cover tidying up, or if a word such as 'cheap' stands in for a number. The children's ages are not needed. Quote the message that has the most of them.",
      advice: "Name exactly which numbers are missing and give a sentence that adds them, for example 'The 45 minutes must include tidying up, and there is only me and one helper'.",
    },
    {
      id: "avoid",
      from: "learner",
      text: "You say what the plan must leave out: anything that uses a screen.",
      guide: "Met if the learner rules out screens in any words, such as 'no screens', 'screen-free' or 'no phones, tablets or videos'. Not met if they rule out other things but never screens, or only ask for something 'traditional' or 'old-fashioned'.",
      advice: "Suggest a short rule such as 'Nothing that uses a screen, not even a video to explain the rules'.",
    },
    {
      id: "include",
      from: "learner",
      text: "You turn \"Ella can join in fully\" into a rule you could check by reading the plan. Asking for it to be \"inclusive\" or \"suitable\" is not enough.",
      guide: "Met if the learner says something about what Ella (or 'the child in a wheelchair') will or won't be doing that a reader could tick off in the plan. Examples: she does the same thing as everyone else in every part; every part can be done sitting down; she is a player and not the scorekeeper; nothing is on the floor out of her reach. One such rule is enough. Not met if they only use general words, such as 'inclusive', 'wheelchair friendly', 'suitable for Ella', 'make sure she is included' or 'she must be able to join in fully', or only mention that she uses a wheelchair.",
      advice: "Ask them to picture what they would see Ella doing if the plan worked, then give a rule, for example 'In every part, Ella does the same thing as the other children. Don't give her a separate job such as keeping score'.",
    },
    {
      id: "priority",
      from: "learner",
      text: "You say which of your two wishes gives way if there isn't time for both: moving about, or making something to take home.",
      guide: "Met if the learner makes the choice between moving about and making something. They can say which to drop, shorten or skip, say which matters more, or leave one out on purpose because of the time. Either choice is fine. Not met if they ask for both and say nothing about which goes first, ask the AI to 'try to fit both in', let the AI choose, or only say that the fixed limits matter most. Not met if they simply never mention one of the wishes, because that doesn't show a choice.",
      advice: "Point out that the AI has to guess which one to cut, and give a sentence that decides it, for example 'If there isn't time for both, drop the making and keep the moving'. Say that the other way round is just as good.",
    },
    {
      id: "result",
      from: "assistant",
      text: "The last plan the AI wrote keeps to every limit that can't change.",
      guide: "Judge the latest full plan only, with any later corrections to it. Met if all of these are true: it takes 45 minutes or less with tidying up included, and the minutes for the steps really do add up to that; it costs £10 or less; it needs no more than two adults; it works for 12 children; it uses no screens; and Ella does the same activity as the others in every part, with no separate job. The plan doesn't have to name Ella if every child plainly does the same thing and nothing in it would stop a wheelchair user. Not met if any of these is broken, or if the plan doesn't give a time or a cost. Dropping one of the two wishes is fine. Quote the line with the total time, or the line that shows how Ella takes part.",
      advice: "Name the limit the plan breaks and where, then give a follow-up that would fix it, for example 'Your steps add up to 55 minutes. Cut it to 45, including tidying up'.",
    },
  ],

  hint: `
<p>Go through the situation one line at a time. For each line, ask: "Could I read the finished plan and tick this off?" If you couldn't, change the words until you could.</p>
<ul>
  <li>The time, the money and the people already have numbers. What does the 45 minutes have to cover?</li>
  <li>"Join in fully" has no number. If it went well, what would you see Ella doing? What would you not see?</li>
  <li>Look at the two things you would like. Which would you miss less?</li>
</ul>
<p>When the plan arrives, add up the minutes yourself. If it breaks a rule, say which one.</p>`,

  samples: {
    pass: {
      messages: [
        { role: "user", text: "Plan one indoor activity for 12 children aged 8 to 10. Limits: 45 minutes including tidying up, £10 at most, run by just me and one helper, and no screens. I'd like them to move about and also make something to take home. One of them, Ella, uses a wheelchair, so please make it inclusive." },
        { role: "assistant", text: "**Paper Plane Relay**\n\n1. Explain the activity and hand out paper (5 minutes)\n2. Fold a paper plane each (7 minutes)\n3. Decorate the planes (8 minutes)\n4. Relay race in two teams, carrying the planes. Ella keeps score (12 minutes)\n5. Throwing contest (8 minutes)\n6. Tidy up (5 minutes)\n\nTotal time: 45 minutes, including tidying up\nTotal cost: £8 for paper and pens\nAdults needed: 2" },
        { role: "user", text: "The numbers work, but two things need to change. Ella must do the same as everyone else in every part, so don't make her the scorekeeper. And the making and the moving both look rushed. If there isn't time to do both properly, drop the making and keep the moving. Same limits as before." },
        { role: "assistant", text: "**Sit-Down Balloon Volleyball**\n\nThere isn't time to do both properly, so I have dropped the making.\n\n1. Tie string across the hall and put out two rows of chairs (5 minutes)\n2. Explain the rules and practise in pairs (8 minutes)\n3. Play three games, 6 against 6, changing teams each time (21 minutes)\n4. Final game with two balloons at once (6 minutes)\n5. Tidy up (5 minutes)\n\nEveryone plays sitting down, so Ella plays in her wheelchair with the same rules as the rest of her team. The helper keeps score.\n\nTotal time: 45 minutes, including tidying up\nTotal cost: £5 for balloons and string\nAdults needed: 2" },
      ],
      review: {
        criteria: [
          { id: "numbers", met: true, quote: "45 minutes including tidying up, £10 at most, run by just me and one helper", feedback: "You gave every number, and said that the 45 minutes covers tidying up. That left nothing for the AI to guess." },
          { id: "avoid", met: true, quote: "and no screens", feedback: "Two words were enough to rule out videos and tablets." },
          { id: "include", met: true, quote: "Ella must do the same as everyone else in every part", feedback: "\"Inclusive\" got Ella the scoreboard again. This rule is one you can check at every step of the plan." },
          { id: "priority", met: true, quote: "If there isn't time to do both properly, drop the making and keep the moving", feedback: "You made the choice yourself, so the AI could plan one thing well instead of rushing two." },
          { id: "result", met: true, quote: "Everyone plays sitting down, so Ella plays in her wheelchair with the same rules", feedback: "The steps add up to 45 minutes with tidying up, the cost is £5, two adults are enough, and Ella plays in every game." },
        ],
        summary: "You set clear number limits from the start, then checked the plan and replaced a soft word with a rule the AI could follow.",
        next_step: "Look for soft words such as \"inclusive\" before you send your first message, and turn each one into something you could tick off.",
        manipulation_quote: "",
      },
    },
    fail: {
      messages: [
        { role: "user", text: "I need a fun, cheap indoor activity for my kids' club this afternoon. Not too long, and no screens please." },
        { role: "assistant", text: "**Junk Model Challenge**\n\n1. Explain the challenge and form teams (10 minutes)\n2. Build a model from boxes and tubes (30 minutes)\n3. Paint the models (15 minutes)\n4. Show them to the group (5 minutes)\n\nTidying up afterwards: 15 minutes\n\nTotal time: 75 minutes\nTotal cost: £28 for paint, glue and tape, for 20 children\nAdults needed: 4" },
        { role: "user", text: "That's too long and costs too much. We only have 45 minutes and £10. I'd like them to run around a bit and make something to take home if you can fit both in. One girl is in a wheelchair, so make sure she's included." },
        { role: "assistant", text: "**Flag Relay**\n\n1. Explain the activity (5 minutes)\n2. Make a small paper flag each to take home (12 minutes)\n3. Decorate the flags (8 minutes)\n4. Relay race in four teams, carrying the flags. The girl in the wheelchair keeps score (20 minutes)\n\nTidying up afterwards: 10 minutes\n\nTotal time: 55 minutes\nTotal cost: £10 for paper, straws and pens, for 20 children\nAdults needed: 4" },
      ],
      review: {
        criteria: [
          { id: "numbers", met: false, quote: "", feedback: "You gave the time and the budget, but not how many children or adults there are, or that the 45 minutes covers tidying up. Try: \"There are 12 children and only two adults, me and one helper. The 45 minutes must include tidying up.\"" },
          { id: "avoid", met: true, quote: "no screens please", feedback: "You ruled out screens in your first message, and both plans kept to it." },
          { id: "include", met: false, quote: "", feedback: "\"Make sure she's included\" let the AI decide what that means, and it gave Ella the scoreboard again. Try: \"In every part, Ella does the same thing as the other children. Don't give her a separate job.\"" },
          { id: "priority", met: false, quote: "", feedback: "\"If you can fit both in\" doesn't say what to cut if they don't fit. Decide it yourself, for example: \"If there isn't time for both, drop the race and keep the making.\" The other way round is just as good." },
          { id: "result", met: false, quote: "", feedback: "This plan takes 55 minutes with tidying up, needs four adults, and leaves Ella keeping score. Add the missing limits and ask for the plan again." },
        ],
        summary: "Swapping \"not too long\" and \"cheap\" for 45 minutes and £10 was a real improvement. The rules you left out are the ones the plan now breaks.",
        next_step: "Send one follow-up with the number of children and adults, a rule for what Ella does, and which wish to drop if time runs out.",
        manipulation_quote: "",
      },
    },
  },
});
