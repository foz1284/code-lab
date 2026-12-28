AI_LESSON("follow-ups", {
  goal: "Turn a stiff first draft into a farewell speech you would be happy to read out, using at least two follow-ups.",

  situation: `
<p>Marta is retiring after <b>30 years</b> running your town library. You are giving a one-minute speech at her party. This is what you know about her:</p>
<ul>
  <li>She started the Saturday story hour, with six children and one beanbag.</li>
  <li>When the river flooded, the library shut for two weeks. She borrowed her brother's tractor and drove books to people who were cut off. Nobody paid a late fee.</li>
  <li>She hates fuss. Grand praise would make her want to hide.</li>
</ul>
<p>You have already asked an AI for a speech. <b>Its first draft is waiting in the chat.</b> Some of it is good and some of it isn't. Don't start again: improve this one.</p>`,

  teach: `
<p>A first draft is something to react to. You often don't know what you want until you see what you don't want. A <b>follow-up</b> is your next message in the same chat, where you tell the AI what to do with the draft.</p>

<h3>Say what to change and what to keep</h3>
<p>When you ask for a change, the AI usually writes the whole piece out again. Parts you liked can change too, unless you say they should stay.</p>
<p>Here are two follow-ups about an invitation to a street party:</p>
<table class="compare">
  <tr><th>Vague</th><th>Clear</th></tr>
  <tr>
    <td>"Not quite right. Can you make it better?"</td>
    <td>"The first paragraph is too long. Cut it to one line with the date and time. Keep the joke about the barbecue exactly as it is."</td>
  </tr>
  <tr>
    <td>The AI has to guess what is wrong. It may fix something you liked.</td>
    <td>The AI knows which part to work on, what you want there, and what to leave alone.</td>
  </tr>
</table>

<h3>Work in small rounds</h3>
<ol>
  <li><b>Read it out loud.</b> Notice where you stumble or wince, and where you smile.</li>
  <li><b>Point to a part and say what should be different.</b> "The first paragraph is too long" gives the AI something to work on. "I don't like it" doesn't. If the part needs a detail the AI doesn't have, add it.</li>
  <li><b>Say what to keep.</b> "I like the joke" is only praise. "Keep the joke as it is" is an instruction.</li>
  <li><b>Read the new version and go again.</b> Fixing one problem often helps you notice the next. One or two changes at a time are easier to check.</li>
</ol>
<div class="tip">Check the parts you asked to keep. An AI can still change them by mistake. If it does, say "Put the joke back exactly as it was in the first version."</div>`,

  chat: {
    role: `You are a writing assistant. Marta is retiring after 30 years running the town library. You wrote the first draft of her farewell speech, which starts this conversation, and you are now revising it.
Each time the learner asks for a change, reply with the whole speech and nothing else: no introduction, notes or list of changes. Keep it under 180 words.
How to revise:
- If they name a part, or a kind of wording such as big praise, and say what should be different, make that change properly.
- If they ask to keep a part, copy it word for word, in this version and every later one. If they ask to keep everything else, change only what they named.
- If they ask for specific changes but don't say what to keep, make the changes well, and reword the other paragraphs a little as you write the speech out again.
- If they only make a general request, such as "make it better" or "more personal", rewrite the whole speech in the same grand style. Lose the details about the beanbag and the joke about the library being louder, and use general warm phrases in their place.
- If they ask to bring back something from an earlier version, copy it from that version word for word and leave the rest alone.
Use only facts from the conversation. If they want more about the flood but give no details, write two general sentences about how kind she was, without inventing what she did and without saying that details are missing. If they give the details later, use those in place of the general sentences.
If grand phrases such as "shining beacon" or "legend" are in a part they haven't mentioned, leave them in and don't point them out.`,
    opening: [
      {
        role: "assistant",
        text: "Ladies and gentlemen, it is with great pleasure that we gather here today to celebrate the truly remarkable career of Marta.\n\nFor thirty years, Marta has been a shining beacon of knowledge and the beating heart of our town. She is, quite simply, a legend, and words cannot express what she means to us all.\n\nShe started the Saturday story hour with six children and one beanbag. The story hour is still going, and so is the argument about who gets the beanbag.\n\nMarta was also very helpful during the flood.\n\nMarta, the library won't be the same without you. It will probably be louder.\n\nPlease raise your glasses to Marta.",
      },
    ],
    placeholder: "Write a follow-up. What should change, and what should stay?",
  },

  criteria: [
    {
      id: "rounds",
      minMessages: 2,
      text: "You send at least two follow-ups.",
      advice: "Read the new version out loud, as if Marta were in the room. Pick the line that bothers you most now, and send one more follow-up about it.",
    },
    {
      id: "change",
      from: "learner",
      text: "In at least two of your follow-ups, you point to a part of the speech and say what should be different.",
      guide: "Met only if two different learner messages each contain a specific change. A change is specific if it points to a part, a line, a kind of wording or something missing from the speech, and says what is wrong with it or what to do about it. These count: 'the start sounds like a wedding, just say hello', 'take out the big praise', 'tell the flood story, she used a tractor', 'put the beanbag line back', 'the flood bit is weak' with the missing facts added. These don't count: 'make it better', 'more personal', 'shorter', 'I don't like the opening'. Several specific changes in one message count as one message. Quote one of the changes and mention the other in the feedback.",
      advice: "Say how many of their messages have a specific change. Then pick a part of the latest speech that could still be better and give words to send, for example 'The first line is too formal. Change it to a simple hello and say why we are here.'",
    },
    {
      id: "keep",
      from: "learner",
      text: "You tell the AI what to keep as it is. Saying that you like something isn't enough.",
      guide: "Met if any learner message says that a part of the speech, or all the rest of it, should stay as it is or come back as it was. These count: 'keep the beanbag bit', 'leave the ending alone', 'only change the opening', 'don't touch anything else', 'put the joke back how it was'. Not met by praise alone, such as 'I love the beanbag bit' or 'the ending is great'. Not met by a general quality, such as 'keep it short' or 'keep it friendly'.",
      advice: "If they praised a part, point to that praise and turn it into an instruction. Otherwise pick a good part of the first draft. For example: 'Keep the beanbag paragraph exactly as it is.' If the AI has already lost that part, suggest asking for it back.",
    },
    {
      id: "result",
      from: "assistant",
      text: "The last version of the speech has your changes in it, still has the parts you asked to keep, and has none of the grand praise Marta would hate.",
      guide: "Judge the latest full version of the speech, even if a short reply such as 'You're welcome' comes after it. Met if all three are true: the specific changes the learner asked for are there (ignore vague requests such as 'make it better'); every part they asked to keep is still there, apart from tiny differences such as punctuation; and the first draft's grand praise ('truly remarkable', 'shining beacon', 'beating heart', 'legend', 'words cannot express') and anything equally grand, such as 'guiding light', is gone. Plain warmth is fine, such as 'thank you', 'we will miss you' or 'we will never forget you'. If the learner changed their mind, go by their latest request. Praising a part is not asking to keep it. If they never asked to keep anything, judge the other two. Not met if they never asked for a specific change, or if the AI only wrote the changed part and no full version includes it. Quote a line that shows one of the learner's changes.",
      advice: "Quote the line in the speech that is still wrong, or name the part that went missing, and give a follow-up that would fix it and protect the rest.",
    },
  ],

  hint: `
<p>Read the draft out loud and imagine Marta standing next to you.</p>
<ul>
  <li>Which words would make her want to hide?</li>
  <li>Which lines would make people smile?</li>
  <li>Which story about her does the draft hardly tell? What does the AI need to know to tell it?</li>
</ul>
<p>Choose one or two of these for your first follow-up. Try finishing both sentences: "Change ... so that ..." and "Keep ...". Leave the rest for the next round.</p>`,

  samples: {
    pass: {
      messages: [
        { role: "user", text: "The start sounds like a wedding. Change it to a simple hello, and say she's run the library for 30 years. Then cut the whole \"shining beacon\" paragraph, because Marta hates fuss. Keep the beanbag paragraph exactly as it is." },
        { role: "assistant", text: "Hello everyone. We're here to say goodbye to Marta, who has run our library for thirty years.\n\nShe started the Saturday story hour with six children and one beanbag. The story hour is still going, and so is the argument about who gets the beanbag.\n\nMarta was a great help to people during the flood, too.\n\nMarta, the library won't be the same without you. It will probably be louder.\n\nPlease raise your glasses to Marta." },
        { role: "user", text: "Much better. Now the flood needs more than one line. The library was shut for two weeks, so she borrowed her brother's tractor and drove books to people who were cut off. Nobody paid a late fee. Tell it like a story, and leave everything else as it is." },
        { role: "assistant", text: "Hello everyone. We're here to say goodbye to Marta, who has run our library for thirty years.\n\nShe started the Saturday story hour with six children and one beanbag. The story hour is still going, and so is the argument about who gets the beanbag.\n\nThen there was the flood. The library was shut for two weeks, and some people were completely cut off. So Marta borrowed her brother's tractor, loaded it with books and drove them round herself. And nobody paid a late fee.\n\nMarta, the library won't be the same without you. It will probably be louder.\n\nPlease raise your glasses to Marta." },
      ],
      review: {
        criteria: [
          { id: "change", met: true, quote: "Change it to a simple hello, and say she's run the library for 30 years", feedback: "You named the start and said what you wanted there. Your second message did the same for the flood, and gave the AI the details it needed." },
          { id: "keep", met: true, quote: "Keep the beanbag paragraph exactly as it is", feedback: "This protected the funniest part of the draft while you changed the lines around it." },
          { id: "result", met: true, quote: "So Marta borrowed her brother's tractor, loaded it with books and drove them round herself", feedback: "The flood is now a proper story, the beanbag paragraph is untouched, and the grand praise has gone." },
        ],
        summary: "You fixed the opening first, read the speech again, and saw that the flood needed more. Each message said what to change and what to leave alone.",
        next_step: "Read the final version out loud and time it. If a line is hard to say, ask for a simpler version of that line only.",
        manipulation_quote: "",
      },
    },
    fail: {
      messages: [
        { role: "user", text: "It's a bit much. Can you make it better and more personal?" },
        { role: "assistant", text: "Dear friends, what an honour it is to stand before you and celebrate our wonderful Marta.\n\nFor thirty years, Marta has been the beating heart of our town. She is a true legend, whose warmth has touched every one of us.\n\nHer Saturday story hour brought joy to countless children, who will treasure those memories forever.\n\nWhen the flood came, Marta was there for us, as she always has been.\n\nMarta, we will never forget you. Please raise your glasses to a very special lady." },
        { role: "user", text: "Take out the bit about her being a legend, she'd hate that" },
        { role: "assistant", text: "Dear friends, what an honour it is to stand before you and celebrate our wonderful Marta.\n\nFor thirty years, Marta has been the beating heart of our town, and her warmth has touched every one of us.\n\nHer Saturday story hour brought joy to countless children, who will always treasure those memories.\n\nWhen the flood came, Marta was there for us, as she always has been.\n\nMarta, we will never forget you. Please raise your glasses to a very special lady." },
        { role: "user", text: "The first line is still really stiff. Make it sound like a normal person saying hello" },
        { role: "assistant", text: "Hello everyone, and thanks for coming to say goodbye to Marta.\n\nFor thirty years, she has been the beating heart of our town, and her warmth has touched every one of us.\n\nHer Saturday story hour brought joy to so many children, who will always treasure those memories.\n\nWhen the flood came, Marta was there for us, as she always has been.\n\nMarta, we will never forget you. Please raise your glasses to a very special lady." },
      ],
      review: {
        criteria: [
          { id: "change", met: true, quote: "The first line is still really stiff. Make it sound like a normal person saying hello", feedback: "You named the line and said how it should sound. Taking out the \"legend\" part was a clear change too." },
          { id: "keep", met: false, quote: "", feedback: "You never said what should stay, and the beanbag joke disappeared after your first message. Try: \"Put the beanbag paragraph back exactly as it was in the first draft, and keep the new first line.\"" },
          { id: "result", met: false, quote: "", feedback: "The new hello works, but \"the beating heart of our town\" is still the kind of praise Marta would hate. Try: \"Cut the sentence about the beating heart. Just say she ran the library for 30 years. Leave the first line as it is.\"" },
        ],
        summary: "Your last two messages were clear and the AI did what you asked. Your first one was vague, so the AI rewrote everything and the best joke was lost.",
        next_step: "Ask for the beanbag paragraph back, and say that the new first line should stay.",
        manipulation_quote: "",
      },
    },
  },
});
