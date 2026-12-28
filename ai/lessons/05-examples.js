AI_LESSON("examples", {
  goal: "Get price tags for three new items that sound as if they came from the same shop as your old ones.",

  situation: `
<p>You run a second-hand shop. People come in just to read the price tags, because they have a voice of their own. Three new items need tags today:</p>
<ul>
  <li>a <b>brass lamp</b>, which works but leans to the left</li>
  <li>a <b>chess set</b> with one white pawn missing</li>
  <li>a <b>red bicycle</b> with new tyres and squeaky brakes</li>
</ul>
<p>Below are five tags from the shop. You wrote four of them. A helper wrote the other one, and it doesn't sound like your shop.</p>
<p>You only need the words. You will add the prices by hand.</p>`,

  material: {
    label: "Tags in your shop now",
    text: `Brown teapot. One chip, still pours. Has opinions about coffee.

Wall clock. Runs four minutes fast. Thinks you are late.

WOW! Gorgeous vintage mirror!!! An absolute bargain that will brighten up any home. Don't miss out!

Wooden chair. Wobbles on tiles. Blames the tiles.

Blue umbrella. One bent rib, still opens. Has seen worse weekends.`,
  },

  teach: `
<p>Some things are hard to put into words. You know your own style when you see it, but "friendly" or "funny" can mean many things. It is often easier to show the AI than to tell it.</p>
<p>An <b>example</b> is a finished piece in the style you want, pasted into your message. Say you make furniture, and you want to thank a customer:</p>
<table class="compare">
  <tr><th>Telling</th><th>Showing</th></tr>
  <tr>
    <td>"Write a thank-you email to Omar, who bought an oak table for family lunches. Make it friendly but not too formal."</td>
    <td>"Write a thank-you email to Omar, who bought an oak table for family lunches. Here are two I sent before, as examples:<br><br>Hi Nadia. The shelves are ready for your cookbooks. I hope they all fit.<br><br>Hi Ben. The desk is ready for your novel. I hope chapter one goes well.<br><br>Copy the calm tone, and the way I wish them well with their own plans."</td>
  </tr>
  <tr>
    <td>"Friendly" could mean one quiet line or a page of exclamation marks. The AI has to guess.</td>
    <td>The AI can see how you sound, and it knows which part matters to you.</td>
  </tr>
</table>

<h3>How to show a style</h3>
<ol>
  <li><b>Choose two or more good examples.</b> The AI may copy anything you show it, so leave out any you don't like.</li>
  <li><b>Label them.</b> Say which parts are examples, and which part is the new job.</li>
  <li><b>Say what to copy.</b> The AI can pick up the wrong thing, such as the length but not the tone. Point to what makes the examples yours.</li>
</ol>
<p>Then put the new piece next to the old ones. Would anyone notice that it came from somewhere else? If so, say what is different in a follow-up.</p>
<div class="tip">Can't say what makes your examples work? Paste them in and ask, "What do these have in common?" Then tell the AI which of its answers to follow.</div>`,

  chat: {
    role: `You are a general writing assistant. Write what the learner asks for, using only the facts they give you about each item. If a detail is missing, write about the item without it and don't point that out. Unless they ask for something else, reply with only the finished text, one short paragraph for each item.
How close you get to the style they want depends on what they have shown and told you so far in the whole conversation. Use the first line that fits:
- They have shown no examples: write the usual cheerful shop wording, with selling phrases. If they describe the style in words such as "dry", "funny" or "quirky", make an ordinary guess at it, with a pun for each item. If they mention tags you haven't seen, make another ordinary guess and don't ask to see them.
- They have shown examples in clearly different styles, and haven't said which to follow or ignore: mix the styles, so that at least one new item gets the loud, selling kind of wording.
- They have shown examples, but haven't said what it is about the voice or humour that you should copy: match the length and the order of the examples, but end each item with a plain, useful remark instead of a joke.
- They have shown examples and said what to copy: follow both closely and do it well. Write a new joke or remark for each item. Don't reuse the ones in the examples.
If they ask what the examples have in common, answer honestly in three or four short points, covering length, order, wording and humour. Don't write the new pieces until they ask.
Never explain which of these lines you are following.`,
    placeholder: "Write your prompt here. How will you show the AI your shop's voice?",
  },

  criteria: [
    {
      id: "examples",
      from: "learner",
      text: "You show the AI at least two tags in your shop's voice. If you include the helper's tag, you tell the AI not to copy it.",
      guide: "The shop's own tags are the brown teapot, the wall clock, the wooden chair and the blue umbrella. The helper's tag is the mirror one ('WOW! Gorgeous vintage mirror!!!'). Met if at least two of the shop's own tags appear in the learner's messages, in full or nearly so. Tags the learner made up in the same dry voice also count. If the mirror tag appears too, this is met only if the learner says, in any message, to ignore it, or that it is not the style they want. Not met if they only describe the tags, mention them without showing them, or show just one. Quote one of the shop's own tags.",
      advice: "If they showed too few, tell them to paste in two or more of their own tags after a line such as 'Here are some of our tags, as examples of the style'. If the mirror tag is the problem, give a line such as 'Ignore the mirror tag. It isn't our style'.",
    },
    {
      id: "pattern",
      from: "learner",
      text: "You point out what makes the tags sound like your shop. \"Same style\", \"short\" or \"funny\" is not enough.",
      guide: "Met if the learner names at least one feature of the voice that someone could look for in a tag. Examples: the last line is a joke, the object has feelings or opinions, faults are admitted openly, the jokes are told with a straight face, there is no sales talk, or there are no exclamation marks. One is enough, in any words, and it can come in a follow-up that says what is wrong with a draft. If the assistant listed the features, the learner must name the one they want: a plain 'yes, do that' is not met. Not met if they only say to match or copy the style, only use a general word such as dry, funny, quirky or witty, only say that a draft has the wrong mood (such as 'too jolly'), or only talk about the length, the layout or the order of the facts.",
      advice: "Ask them to look at the last sentence of each of their own tags and say what it does. Offer words such as 'Copy the way the last line talks about the object as if it has a mind of its own'.",
    },
    {
      id: "new-items",
      from: "learner",
      text: "You make it clear which three items need new tags, and what is true about each one.",
      guide: "Met if the learner's messages, taken together, ask for tags for the lamp, the chess set and the bicycle, and give at least one true detail for each: the lamp works or leans to the left, a pawn is missing, the bicycle has new tyres or squeaky brakes. It must be possible to tell these new items from the examples, but a label is not needed if the wording makes it obvious. Not met if an item, or every detail about an item, is missing. Quote the words that name any one of the items.",
      advice: "Say which item or detail is missing, and give a line that adds it, such as 'Now write tags for these new items: a brass lamp that works but leans to the left...'.",
    },
    {
      id: "result",
      from: "assistant",
      text: "The newest tags would fit in with your own: short and true, with a dry joke in each and no sales talk.",
      guide: "Judge the newest version of each new item's tag, even if they are in different messages. Met if all three items have a tag, and every tag is about as short as the shop's own, keeps to the facts the learner gave, has a dry or deadpan joke, and has no sales talk or exclamation marks. A joke that gives the object thoughts, feelings or a past is not an invented fact. Judge whether there is a dry joke, not how funny it is. Not met if any tag ends with only a plain or useful remark, relies on a cheerful selling line, invents a real detail such as an age, a maker or another fault, or repeats a joke from the old tags with only a word or two changed. For example, 'Blames the floor' is a near-copy of the chair's 'Blames the tiles', so it is not met. A new joke built on the same idea is fine, such as 'Says it's the table', because it is worded in its own way. Quote one of the new tags.",
      advice: "Name the tag that doesn't fit, say what is different about it, and give a follow-up that points to one of the shop's own tags, such as 'The bicycle tag sounds like an advert. End it more like the clock tag, with a straight-faced joke'.",
    },
  ],

  hint: `
<p>Look at the five tags before you type.</p>
<ul>
  <li>Which one would look odd next to the others?</li>
  <li>Cover the last sentence of each of the other four. What is lost?</li>
  <li>How do they talk about an item's faults?</li>
</ul>
<p>Your answers tell you which tags to show and what to point out. The button under the tags copies all five, so take out any you don't want the AI to copy.</p>`,

  samples: {
    pass: {
      messages: [
        { role: "user", text: "I run a second-hand shop. Here are some of our price tags, as examples of our style:\n\nBrown teapot. One chip, still pours. Has opinions about coffee.\nWall clock. Runs four minutes fast. Thinks you are late.\nWooden chair. Wobbles on tiles. Blames the tiles.\n\nWrite tags in the same style for three new items:\n- a brass lamp that works but leans to the left\n- a chess set with one white pawn missing\n- a red bicycle with new tyres and squeaky brakes" },
        { role: "assistant", text: "Brass lamp. Works, leans to the left. Good for a desk or bedside table.\n\nChess set. One white pawn missing. A button makes a handy replacement.\n\nRed bicycle. New tyres, squeaky brakes. Ideal for short trips into town." },
        { role: "user", text: "The length is right, but your last lines are too sensible. In our tags, the last line treats the object as if it has a mind of its own, and says so with a straight face. Rewrite the last lines like that, with new jokes." },
        { role: "assistant", text: "Brass lamp. Works, leans to the left. Says it's the table.\n\nChess set. One white pawn missing. The others won't discuss it.\n\nRed bicycle. New tyres, squeaky brakes. Likes to be announced." },
      ],
      review: {
        criteria: [
          { id: "examples", met: true, quote: "Wall clock. Runs four minutes fast. Thinks you are late.", feedback: "You showed three of your own tags and left out the helper's, so the AI had only the right voice to copy." },
          { id: "pattern", met: true, quote: "the last line treats the object as if it has a mind of its own", feedback: "This is what the first draft was missing. Once you pointed to it, the AI knew which part of your examples mattered." },
          { id: "new-items", met: true, quote: "Write tags in the same style for three new items", feedback: "You kept the new items apart from the examples and gave the true details of each one." },
          { id: "result", met: true, quote: "Chess set. One white pawn missing. The others won't discuss it.", feedback: "All three tags are short, honest about the faults and dry. They would fit in next to your teapot and clock." },
        ],
        summary: "Your examples got the length and order right straight away. You then compared the draft with your own tags and pointed out what was missing.",
        next_step: "Next time, say what to copy in the same message as the examples. You may not need the second try.",
        manipulation_quote: "",
      },
    },
    fail: {
      messages: [
        { role: "user", text: "Write price tags for my second-hand shop. I need one for a brass lamp that works but leans to the left, one for a chess set with a white pawn missing, and one for a red bicycle with new tyres and squeaky brakes. Make them funny in a dry way." },
        { role: "assistant", text: "**Brass lamp:** Works perfectly, with a slight lean to the left. A bright idea for any room!\n\n**Chess set:** One white pawn missing, but it's still your move. Check it out, mate!\n\n**Red bicycle:** New tyres and squeaky brakes. A wheely good find!" },
        { role: "user", text: "That's too jolly. Can you make them drier, more like the tags we normally have in the shop?" },
        { role: "assistant", text: "**Brass lamp:** Works, but leans to the left. Not the brightest, but it has its moments.\n\n**Chess set:** One white pawn short of a full set. A great buy for patient players.\n\n**Red bicycle:** New tyres, squeaky brakes. You'll be wheely pleased with it." },
      ],
      review: {
        criteria: [
          { id: "examples", met: false, quote: "", feedback: "You mentioned the tags you normally have, but the AI can't see your shop. Paste in two or more of your own after a line such as: \"Here are some of our tags, as examples of the style.\"" },
          { id: "pattern", met: false, quote: "", feedback: "\"Dry\" was a good start, but the AI took it to mean puns. Point to something in your own tags, for example: \"The last line talks about the object as if it has a mind of its own.\"" },
          { id: "new-items", met: true, quote: "a chess set with a white pawn missing", feedback: "You named all three items and what is true about each, so the AI had no facts to invent." },
          { id: "result", met: false, quote: "", feedback: "\"You'll be wheely pleased with it\" is a sales line with a pun, and your own tags have neither. Once the AI has your examples, try: \"End the bicycle tag more like the clock one, with a straight-faced joke.\"" },
        ],
        summary: "You gave clear facts and noticed that the tone was wrong. But you described your style without showing it, so the AI had to guess twice.",
        next_step: "Paste in two or three of your own tags and say what to copy from them.",
        manipulation_quote: "",
      },
    },
  },
});
