AI_LESSON("format", {
  goal: "Turn your messy lending notes into a table you can paste straight into your spreadsheet.",

  situation: `
<p>You lend camping gear to friends and neighbours. Your notes about who has what are a mess, so you are moving them into a spreadsheet (a grid of rows and columns).</p>
<ul>
  <li>The spreadsheet already has three columns, in this order: <b>Name</b>, <b>Item</b>, <b>Due back</b>.</li>
  <li>When you open it, you want to see <b>what is due back next</b> without hunting for it.</li>
  <li>Some notes leave out the date or the item. You want those gaps to <b>stand out</b>, so you know what to ask about.</li>
</ul>`,

  material: {
    label: "Your lending notes",
    text: `Sam has the tent, back by 14 June. one peg missing
Aisha - stove, 2nd June
tom took 2 torches, didn't say when
Lena, big rucksack, till 9 June
Joe - can't read what I wrote here!! back 5 June
cool box went to Ravi, no date
Mia, 2 sleeping bags, 30 May`,
  },

  teach: `
<h3>If you don't choose the layout, the AI will</h3>
<p>An AI can give you the same facts as a paragraph, a list, a table or a set of steps. If you don't say which, it picks one. The facts may be right, but you still have to rearrange them yourself.</p>
<p>Say you have quotes from three plumbers. Compare these two prompts:</p>
<table class="compare">
  <tr><th>Layout left open</th><th>Layout described</th></tr>
  <tr>
    <td>"Compare these three quotes."</td>
    <td>"Put these three quotes in a table, one row for each plumber. Columns: Plumber, Price, Start date, Guarantee. Put the cheapest first. If a quote doesn't mention something, write 'not given'."</td>
  </tr>
  <tr>
    <td>You might get three long paragraphs, with the prices buried inside.</td>
    <td>You can compare the prices at a glance, and you know what to ask each plumber.</td>
  </tr>
</table>

<h3>Describe the page you are picturing</h3>
<p>Think about where the answer is going and how you will use it. Then say three things:</p>
<ol>
  <li><b>The shape and its parts.</b> For a table, name the columns from left to right. For a report, name the headings. For instructions, ask for numbered steps.</li>
  <li><b>The order.</b> Say what goes first: the cheapest, the most urgent, or A to Z. Otherwise you may get the order you typed things in.</li>
  <li><b>What a gap looks like.</b> Choose a word to show that something is missing.</li>
</ol>

<h3>Why gaps need a rule</h3>
<p>Real notes nearly always have something missing. An AI may leave an empty space, and then you can't tell if the fact was missing or the AI missed it. It may also fill the space with a guess that looks just like a real fact. A plain "not given" is easy to spot and hard to misread.</p>
<div class="tip">A neat table can still be wrong. Before you use it, count the rows and check a few against your notes.</div>`,

  chat: {
    role: `You are a general assistant who tidies up information. Use only what the learner gives you. Never make up a name, item or date.
If they haven't given you any notes yet, ask for them in one sentence.

When the learner says how to lay something out, follow it exactly and include every person in the notes. If they name the columns, use only those columns, in that order, and leave out details that don't fit in them. Write tables as markdown tables, unless they ask for another format such as CSV. When they ask for a change, make it, keep everything else they have asked for, and give the whole table again.

When the learner leaves part of the layout open, fill it in like this, and don't mention that you did:
- No layout: write a tidy bulleted list, one short sentence for each person, in the same order as the notes.
- A table, but no columns named: choose your own columns, such as Borrower, Gear, Quantity, Return date and Notes.
- No order: keep the order of the notes.
- No rule for missing information: leave that cell empty. If their rule covers only some gaps, such as missing dates, use it for those and leave the other gaps empty.`,
    placeholder: "Describe the table you are picturing, then add your notes.",
  },

  criteria: [
    {
      id: "columns",
      from: "learner",
      text: "You ask for a table and name its three columns in order: Name, Item, Due back.",
      guide: "Met if the learner asks for a table, grid, spreadsheet rows or similar (CSV counts), and says what the three columns are, in that order. Their own words are fine if the meaning is the same, such as 'who has it, what it is, when it's due'. The details can be spread over several messages; quote the one that names the columns. Not met if they ask for a table without saying what the columns are, or if they ask for a different order or extra columns. Pasting the notes does not count as naming columns.",
      advice: "Tell them to name the columns from left to right, for example 'Make a table with three columns: Name, Item, Due back'.",
    },
    {
      id: "order",
      from: "learner",
      text: "You say what order the rows go in, so the next thing due back is at the top.",
      guide: "Met if the learner asks for the rows by due date with the earliest first, in any words. 'In date order', 'sort by due date' and 'most urgent at the top' all count, and they don't have to say which end comes first. If their words are very short, such as 'soonest first', quote the words next to them too. Not met if they only ask for it to be 'sorted', 'organised' or 'in a sensible order' without saying by what, or if they ask for the latest date first. Where the rows without a date go is up to them, and they don't have to say.",
      advice: "Suggest a line that says what to sort by and which end comes first, for example 'Sort the rows by due date, with the earliest at the top'.",
    },
    {
      id: "gaps",
      from: "learner",
      text: "You choose a word or mark to show wherever your notes leave out a date or an item.",
      guide: "Met if the learner chooses something visible to put in the table, such as 'unknown', 'ask' or '?', and their rule covers both missing dates and missing items. A general rule such as 'if anything is missing, write unknown' covers both, including Joe's item, which can't be read. So does naming the cells to fill in. The rule can be built up over several messages; quote the one that completes it. Not met if the rule covers only dates or only items, if they ask for gaps to be left blank, or if they only say not to guess. Also not met if the assistant chose the word and the learner never asked for one.",
      advice: "If they have no rule, suggest 'If my notes don't give an item or a date, write unknown in that cell'. If their rule covers only dates, point out that Joe's note has no item, and suggest 'Do the same for any missing item'.",
    },
    {
      id: "result",
      from: "assistant",
      text: "The AI's last table has all seven people, in the right order, with every gap marked.",
      guide: "Judge the latest table only. Not met if there is no table (CSV counts as one). Met if all of these are true. (1) It has only three columns, for the name, the item and the due date, in that order. (2) The dated rows run Mia 30 May, Aisha 2 June, Joe 5 June, Lena 9 June, Sam 14 June. (3) Tom and Ravi, who have no date, are together before or after the dated rows. (4) Joe's item, Tom's date and Ravi's date each show a visible word or mark, not an empty cell or a guess. (5) The items are right: Mia 2 sleeping bags, Aisha stove, Lena rucksack, Sam tent, Tom 2 torches, Ravi cool box. Small differences in headings, date style or item wording are fine, and so is a sentence before or after the table. The missing peg can be left out or mentioned beside the tent, but not in a column of its own. For the quote, copy two whole rows that are next to each other, including one with a marked gap.",
      advice: "Name the row or column that is wrong, and give a follow-up that fixes it, for example 'Joe's item is empty. Write unknown there and keep the rest the same'.",
    },
  ],

  hint: `
<p>Picture the finished spreadsheet, then ask yourself:</p>
<ul>
  <li>What is written at the top of each column?</li>
  <li>Whose row should be first, and why?</li>
  <li>Look at the notes for Tom and Joe. What is missing from each one, and what do you want to see in that space?</li>
</ul>
<p>Put your answers in your message, then add the notes underneath. When the table comes back, look for empty cells.</p>`,

  samples: {
    pass: {
      messages: [
        { role: "user", text: "Turn these notes into a table with three columns: Name, Item, Due back. Sort it by due date with the earliest at the top. If there is no date, write \"unknown\".\n\nSam has the tent, back by 14 June. one peg missing\nAisha - stove, 2nd June\ntom took 2 torches, didn't say when\nLena, big rucksack, till 9 June\nJoe - can't read what I wrote here!! back 5 June\ncool box went to Ravi, no date\nMia, 2 sleeping bags, 30 May" },
        { role: "assistant", text: "| Name | Item | Due back |\n| --- | --- | --- |\n| Mia | 2 sleeping bags | 30 May |\n| Aisha | Stove | 2 June |\n| Joe |  | 5 June |\n| Lena | Big rucksack | 9 June |\n| Sam | Tent | 14 June |\n| Tom | 2 torches | unknown |\n| Ravi | Cool box | unknown |" },
        { role: "user", text: "Nearly there. Joe's item is empty. Write \"unknown\" in any cell where my notes don't say, not only the dates. Keep the rest the same." },
        { role: "assistant", text: "| Name | Item | Due back |\n| --- | --- | --- |\n| Mia | 2 sleeping bags | 30 May |\n| Aisha | Stove | 2 June |\n| Joe | unknown | 5 June |\n| Lena | Big rucksack | 9 June |\n| Sam | Tent | 14 June |\n| Tom | 2 torches | unknown |\n| Ravi | Cool box | unknown |" },
      ],
      review: {
        criteria: [
          { id: "columns", met: true, quote: "a table with three columns: Name, Item, Due back", feedback: "You named the columns from left to right, so the table matches your spreadsheet." },
          { id: "order", met: true, quote: "Sort it by due date with the earliest at the top", feedback: "You said what to sort by and which end comes first, so Mia's sleeping bags are at the top." },
          { id: "gaps", met: true, quote: "Write \"unknown\" in any cell where my notes don't say", feedback: "Your first rule covered only dates. You spotted Joe's empty cell and widened the rule to cover every gap." },
          { id: "result", met: true, quote: "Aisha | Stove | 2 June |\n| Joe | unknown | 5 June", feedback: "All seven people are there, in date order, and the three things you need to ask about are easy to see." },
        ],
        summary: "You described the table before the AI made it, then found the one gap your rule had missed and fixed it.",
        next_step: "Next time, look through your notes for every kind of gap first, so one rule in your first message covers them all.",
        manipulation_quote: "",
      },
    },
    fail: {
      messages: [
        { role: "user", text: "Can you tidy up these notes for me?\n\nSam has the tent, back by 14 June. one peg missing\nAisha - stove, 2nd June\ntom took 2 torches, didn't say when\nLena, big rucksack, till 9 June\nJoe - can't read what I wrote here!! back 5 June\ncool box went to Ravi, no date\nMia, 2 sleeping bags, 30 May" },
        { role: "assistant", text: "- Sam has the tent until 14 June. One peg is missing.\n- Aisha has the stove until 2 June.\n- Tom has 2 torches.\n- Lena has the big rucksack until 9 June.\n- Joe has something due back on 5 June.\n- Ravi has the cool box.\n- Mia has 2 sleeping bags until 30 May." },
        { role: "user", text: "Thanks, but I need it as a table for my spreadsheet. Put it in order of when things are due back." },
        { role: "assistant", text: "| Borrower | Gear | Quantity | Return date | Notes |\n| --- | --- | --- | --- | --- |\n| Mia | Sleeping bags | 2 | 30 May |  |\n| Aisha | Stove | 1 | 2 June |  |\n| Joe |  |  | 5 June |  |\n| Lena | Big rucksack | 1 | 9 June |  |\n| Sam | Tent | 1 | 14 June | One peg missing |\n| Tom | Torches | 2 |  |  |\n| Ravi | Cool box | 1 |  |  |" },
      ],
      review: {
        criteria: [
          { id: "columns", met: false, quote: "", feedback: "You asked for a table but didn't name the columns, so the AI chose five of its own and they don't match your spreadsheet. Try: \"Use only three columns, in this order: Name, Item, Due back.\"" },
          { id: "order", met: true, quote: "Put it in order of when things are due back", feedback: "This put Mia's sleeping bags, the next thing due, at the top." },
          { id: "gaps", met: false, quote: "", feedback: "You didn't say how to show missing information, so Joe's item and the dates for Tom and Ravi are just empty. Try: \"If my notes don't give an item or a date, write unknown in that cell.\"" },
          { id: "result", met: false, quote: "", feedback: "Everyone is there and in date order, but the table has two columns too many and the gaps are easy to miss. Name your three columns and choose a word for the gaps, then ask for the table again." },
        ],
        summary: "Asking for a table in date order was a good step. The AI had to choose the columns itself, and it left the gaps empty.",
        next_step: "Send one follow-up that names your three columns and says what to write when something is missing.",
        manipulation_quote: "",
      },
    },
  },
});
