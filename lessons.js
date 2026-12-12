// All the lessons for Code Lab.
// Each lesson has: intro (HTML), missions (HTML strings), hint (HTML),
// code (what the editor starts with) and solution (one possible answer).
// Missions starting with "<b>Bonus" are optional.

(function () {
  function esc(s) {
    return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  function trimCode(src) {
    return src.replace(/^\n/, "").replace(/\s+$/, "");
  }
  function pre(src) {
    return "<pre><code>" + esc(trimCode(src)) + "</code></pre>";
  }
  function code(src) {
    return trimCode(src) + "\n";
  }

  const BASICS = "Part 1: The basics";
  const DRAWING = "Part 2: Drawing";
  const MOVING = "Part 3: Making things move";
  const PONG = "Part 4: Pong";
  const BRICKS = "Part 5: Blast-a-Brick";
  const OWN = "Part 6: Your own games";

  const coordinateDiagram = `
<svg class="diagram" viewBox="0 0 260 190" role="img" aria-label="The canvas: x goes across from the left, y goes down from the top">
  <defs>
    <marker id="arrowX" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#1d9bd1"/></marker>
    <marker id="arrowY" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#e63e72"/></marker>
  </defs>
  <rect x="30" y="30" width="210" height="140" rx="4" fill="#111" stroke="#888"/>
  <line x1="30" y1="16" x2="230" y2="16" stroke="#1d9bd1" stroke-width="3" marker-end="url(#arrowX)"/>
  <text x="236" y="21" fill="#1d9bd1" font-size="15" font-weight="bold" font-family="sans-serif">x</text>
  <line x1="16" y1="30" x2="16" y2="160" stroke="#e63e72" stroke-width="3" marker-end="url(#arrowY)"/>
  <text x="11" y="182" fill="#e63e72" font-size="15" font-weight="bold" font-family="sans-serif">y</text>
  <circle cx="30" cy="30" r="4" fill="#ffd23f"/>
  <text x="36" y="46" fill="#ffd23f" font-size="12" font-family="monospace">(0, 0)</text>
  <rect x="120" y="85" width="60" height="36" fill="red"/>
  <circle cx="120" cy="85" r="3" fill="#fff"/>
  <text x="96" y="80" fill="#fff" font-size="11" font-family="monospace">(120, 85)</text>
  <text x="135" y="160" fill="#aaa" font-size="11" font-family="sans-serif">480 wide, 320 tall</text>
</svg>`;

  window.LESSONS = [
    // ------------------------------------------------------------------
    {
      id: "hello",
      section: BASICS,
      title: "Hello, computer!",
      intro: `
<p>Welcome to your coding lab! Here's how it works:</p>
<ul>
  <li><b>This side</b> explains things and gives you missions.</li>
  <li><b>The middle</b> is where you type your code.</li>
  <li><b>The right side</b> shows what your code does: a <b>game screen</b> on top, and a <b>console</b> underneath where messages appear.</li>
</ul>
<p>Press the green <b>Run</b> button (or <kbd>Ctrl</kbd> + <kbd>Enter</kbd>) to run your code. Don't worry about breaking anything. You can always press <b>Start over</b>.</p>
<h3>Making the computer talk</h3>
<p><code>console.log( )</code> tells the computer to write a message in the console. Whatever you put inside the brackets gets printed.</p>
${pre(`console.log("I am a coder!");`)}
<p>Words need <b>quote marks</b> around them. Programmers call words in quotes a <b>string</b> (a string of letters).</p>
<p>Numbers don't need quotes, and the computer can do maths with them: <code>+</code> add, <code>-</code> take away, <code>*</code> times, <code>/</code> divide.</p>
<div class="tip"><b>Comments:</b> lines that start with <code>//</code> are notes for humans. The computer skips them.</div>`,
      missions: [
        "Click <b>Run</b> and find the messages in the console.",
        "Change <code>\"Hello, world!\"</code> so it says hello to <i>you</i>.",
        "Add a new line that prints your favourite food.",
        "Try <code>console.log(7 * 6)</code> with no quotes. What does it print?",
        "Now try <code>console.log(\"7 * 6\")</code> <i>with</i> quotes. Why is it different?",
      ],
      hint: `
<p>Copy the first line exactly, and only change the words inside the quotes:</p>
${pre(`
console.log("Hello, my name is Alex!");
console.log("My favourite food is pizza");`)}
<p>Every line needs: <code>console</code>, a dot, <code>log</code>, then brackets <code>( )</code> with your message inside. Spelling and capital letters matter!</p>
<p>With quotes, the computer treats <code>"7 * 6"</code> as just some letters, so it prints them exactly. Without quotes it does the maths.</p>`,
      code: code(`
// This is a comment. The computer skips it!

console.log("Hello, world!");
console.log(2 + 2);
`),
      solution: code(`
console.log("Hello, my name is Alex!");
console.log("My favourite food is pizza");
console.log(7 * 6);
console.log("7 * 6");
`),
    },

    // ------------------------------------------------------------------
    {
      id: "variables",
      section: BASICS,
      title: "Variables: boxes for stuff",
      intro: `
<p>Games need to remember things: your score, how many lives you have, where the player is. For that we use <b>variables</b>.</p>
<p>A variable is like a <b>box with a label on it</b>. You put something inside, and later you use the label to get it back.</p>
${pre(`let score = 0;`)}
<p>This means: <i>"Make a box called <code>score</code> and put 0 in it."</i></p>
<div class="tip">In code, <code>=</code> means <b>"put into the box"</b>. It doesn't mean "equals" like in maths.</div>
<h3>Changing what's in the box</h3>
${pre(`score = score + 10;`)}
<p>Read it as: <i>"Take what's in score, add 10, and put the answer back in score."</i></p>
<p>You only write <code>let</code> the <b>first time</b>, when you make the box.</p>
<h3>Sticking things together</h3>
<p>Using <code>+</code> with strings sticks them together: <code>"Hi " + name</code> becomes <code>"Hi Sam"</code>.</p>`,
      missions: [
        "Run the code and read the console.",
        "Change <code>name</code> to your own name and run it again.",
        "Make a new variable <code>let nextYear = age + 1;</code> and print <i>\"Next year you will be ...\"</i> using it.",
        "Add 50 more points to <code>score</code> and print the score again.",
        "Make a variable for your favourite animal and print a sentence about it.",
      ],
      hint: `
${pre(`
let nextYear = age + 1;
console.log("Next year you will be " + nextYear);

score = score + 50;
console.log("Score: " + score);`)}
<p>Notice the space inside <code>"be "</code>. Without it you'd get <i>"be12"</i>.</p>`,
      code: code(`
let name = "Sam";
let age = 11;

console.log("Hi " + name + "!");
console.log("You are " + age + " years old.");

let score = 0;
console.log("Score: " + score);

score = score + 10;
console.log("Score: " + score);
`),
      solution: code(`
let name = "Alex";
let age = 11;

console.log("Hi " + name + "!");
console.log("You are " + age + " years old.");

let nextYear = age + 1;
console.log("Next year you will be " + nextYear);

let score = 0;
console.log("Score: " + score);

score = score + 10;
console.log("Score: " + score);

score = score + 50;
console.log("Score: " + score);

let animal = "red panda";
console.log("My favourite animal is the " + animal);
`),
    },

    // ------------------------------------------------------------------
    {
      id: "if",
      section: BASICS,
      title: "Making decisions with if",
      intro: `
<p>Games make decisions all the time. <i>Did the ball hit the paddle? Have you run out of lives? Did you win?</i></p>
<p>We use <code>if</code> to make decisions:</p>
${pre(`
if (score > 50) {
  console.log("You win!");
} else {
  console.log("Try again!");
}`)}
<p>The question goes in the round brackets <code>( )</code>. If the answer is <b>yes</b> (programmers say <b>true</b>), the code in the first curly brackets <code>{ }</code> runs. If not, the code after <code>else</code> runs instead.</p>
<h3>Questions you can ask</h3>
<table class="ops">
  <tr><td><code>a &gt; b</code></td><td>Is a bigger than b?</td></tr>
  <tr><td><code>a &lt; b</code></td><td>Is a smaller than b?</td></tr>
  <tr><td><code>a &gt;= b</code></td><td>Is a bigger than <i>or the same as</i> b?</td></tr>
  <tr><td><code>a &lt;= b</code></td><td>Is a smaller than <i>or the same as</i> b?</td></tr>
  <tr><td><code>a === b</code></td><td>Is a exactly the same as b? (three = signs!)</td></tr>
  <tr><td><code>a !== b</code></td><td>Is a different from b?</td></tr>
</table>
<div class="tip">One <code>=</code> puts something in a box. Three <code>===</code> asks a question: <i>"are these the same?"</i></div>
<p>You can check more than one thing with <code>else if</code>. The computer checks each question in order and runs the <b>first</b> one that's true.</p>`,
      missions: [
        "Run it. Then change <code>score</code> to 20 and run it again.",
        "Add an <code>else if</code> so a score over 90 prints <i>\"AMAZING! High score!\"</i>",
        "Make a variable <code>let lives = 0;</code> and if <code>lives === 0</code> print <i>\"GAME OVER\"</i>.",
        "<b>Bonus:</b> make a <code>password</code> variable, and print <i>\"Welcome in!\"</i> only if it's <code>\"banana\"</code>.",
      ],
      hint: `
<p>Order matters! Check for the biggest score <b>first</b>, otherwise 95 would match <code>score &gt; 50</code> and stop there.</p>
${pre(`
if (score > 90) {
  console.log("AMAZING! High score!");
} else if (score > 50) {
  console.log("You win!");
} else {
  console.log("Try again!");
}`)}`,
      code: code(`
let score = 75;

if (score > 50) {
  console.log("You win!");
} else {
  console.log("Try again!");
}
`),
      solution: code(`
let score = 95;

if (score > 90) {
  console.log("AMAZING! High score!");
} else if (score > 50) {
  console.log("You win!");
} else {
  console.log("Try again!");
}

let lives = 0;

if (lives === 0) {
  console.log("GAME OVER");
}

let password = "banana";

if (password === "banana") {
  console.log("Welcome in!");
} else {
  console.log("Wrong password!");
}
`),
    },

    // ------------------------------------------------------------------
    {
      id: "loops",
      section: BASICS,
      title: "Loops: again and again",
      intro: `
<p>Computers are brilliant at doing the same thing over and over without getting bored. A <b>loop</b> repeats code for you.</p>
${pre(`
for (let i = 1; i <= 5; i++) {
  console.log("Lap " + i);
}`)}
<p>The <code>for</code> line has three parts, split up by semicolons <code>;</code></p>
<ol>
  <li><code>let i = 1</code> is the <b>start</b>. Make a counter called <code>i</code> that starts at 1.</li>
  <li><code>i &lt;= 5</code> means <b>keep going while</b> i is 5 or less.</li>
  <li><code>i++</code> runs <b>after each go</b>. It adds 1 to i (it's a shortcut for <code>i = i + 1</code>).</li>
</ol>
<p>So the code inside <code>{ }</code> runs with i = 1, 2, 3, 4, 5, and then the loop stops.</p>
<div class="warn"><b>Careful!</b> If the "keep going" part is always true, the loop never ends. Code Lab will stop a stuck loop after a couple of seconds and tell you which line it's on.</div>`,
      missions: [
        "Run it. Count the laps in the console.",
        "Make the race 10 laps long.",
        "Count in 2s: change <code>i++</code> to <code>i = i + 2</code>. What numbers do you get?",
        "Print the 7 times table: <i>\"7 x 1 = 7\"</i>, <i>\"7 x 2 = 14\"</i>, all the way to 7 x 12.",
        "<b>Bonus:</b> count down from 10 to 1, then print <i>\"Blast off!\"</i>",
      ],
      hint: `
<p>For the times table, the answer is <code>7 * i</code>:</p>
${pre(`
for (let i = 1; i <= 12; i++) {
  console.log("7 x " + i + " = " + 7 * i);
}`)}
<p>To count down, start at 10, keep going while <code>i &gt;= 1</code>, and use <code>i--</code> (take away 1).</p>`,
      code: code(`
for (let i = 1; i <= 5; i++) {
  console.log("Lap " + i);
}

console.log("Race finished!");
`),
      solution: code(`
for (let i = 1; i <= 10; i++) {
  console.log("Lap " + i);
}
console.log("Race finished!");

for (let i = 1; i <= 12; i++) {
  console.log("7 x " + i + " = " + 7 * i);
}

for (let i = 10; i >= 1; i--) {
  console.log(i);
}
console.log("Blast off!");
`),
    },

    // ------------------------------------------------------------------
    {
      id: "functions",
      section: BASICS,
      title: "Functions: your own commands",
      intro: `
<p>A <b>function</b> is a bunch of instructions with a name. Once you've made one, you can use it as many times as you like. It's like teaching the computer a brand new command!</p>
${pre(`
function sayHello(person) {
  console.log("Hello " + person + "!");
}

sayHello("Sam");
sayHello("Grandma");`)}
<ul>
  <li><code>function sayHello</code> makes a function called <code>sayHello</code>.</li>
  <li><code>(person)</code> is an <b>input</b>. Each time you use the function, you can give it something different.</li>
  <li><code>sayHello("Sam")</code> <b>calls</b> (uses) the function, with <code>"Sam"</code> as the input.</li>
</ul>
<h3>Functions can give answers back</h3>
<p>Use <code>return</code> to hand an answer back to whoever called the function:</p>
${pre(`
function double(number) {
  return number * 2;
}

console.log(double(21));   // prints 42`)}
<div class="tip">You've already been using functions! <code>console.log( )</code> is a function that somebody else wrote.</div>`,
      missions: [
        "Call <code>sayHello</code> three more times with different names.",
        "Make a function <code>triple(number)</code> that returns the number times 3. Print <code>triple(5)</code>.",
        "Make a function <code>cheer(team)</code> that prints <i>\"Go [team]!\"</i> three times. Use a loop inside it!",
        "<b>Bonus:</b> make <code>area(width, height)</code> that returns width times height. (Two inputs, with a comma between them.)",
      ],
      hint: `
${pre(`
function triple(number) {
  return number * 3;
}
console.log(triple(5));

function cheer(team) {
  for (let i = 0; i < 3; i++) {
    console.log("Go " + team + "!");
  }
}
cheer("Rockets");`)}`,
      code: code(`
// A function is a set of instructions with a name.
function sayHello(person) {
  console.log("Hello " + person + "!");
}

// Now use it ("call" it) as many times as you like:
sayHello("Sam");
sayHello("Grandma");

// Functions can also give back an answer with return
function double(number) {
  return number * 2;
}

console.log(double(21));
`),
      solution: code(`
function sayHello(person) {
  console.log("Hello " + person + "!");
}

sayHello("Sam");
sayHello("Grandma");
sayHello("Mum");
sayHello("Dad");
sayHello("Rex the dog");

function double(number) {
  return number * 2;
}
console.log(double(21));

function triple(number) {
  return number * 3;
}
console.log(triple(5));

function cheer(team) {
  for (let i = 0; i < 3; i++) {
    console.log("Go " + team + "!");
  }
}
cheer("Rockets");

function area(width, height) {
  return width * height;
}
console.log(area(4, 5));
`),
    },

    // ------------------------------------------------------------------
    {
      id: "canvas",
      section: DRAWING,
      title: "Your first drawing",
      intro: `
<p>Time to draw on the <b>game screen</b>! The game screen is called the <b>canvas</b>. To draw on it we use <code>ctx</code>, which is your <b>paintbrush</b>. Code Lab has made both of these for you, so you can use them straight away.</p>
<h3>Where things go</h3>
<p>Every spot on the canvas has two numbers: <b>x</b> (how far across) and <b>y</b> (how far down). The canvas is <b>480</b> wide and <b>320</b> tall.</p>
${coordinateDiagram}
<div class="warn"><b>Watch out:</b> in maths class y goes <i>up</i>. On the canvas, y goes <b>down</b>! 0 is the very top.</div>
<h3>Drawing a rectangle</h3>
${pre(`
ctx.fillStyle = "red";            // pick a colour
ctx.fillRect(120, 85, 60, 36);    // x, y, width, height`)}
<p><code>fillRect</code> needs 4 numbers: where it starts across (x), where it starts down (y), how <b>wide</b> it is, and how <b>tall</b> it is.</p>
<p>Colours can be names like <code>"red"</code>, <code>"gold"</code>, <code>"lime"</code>, <code>"skyblue"</code>, <code>"hotpink"</code>, <code>"purple"</code>, or secret codes like <code>"#ff8800"</code>.</p>
<div class="tip">Things are drawn in order, like stickers. Later drawings go <b>on top</b> of earlier ones.</div>`,
      missions: [
        "Run it. Which number moves the red box across? Which one moves it down? Experiment!",
        "Make the blue square twice as big.",
        "Draw a green rectangle in the bottom-right corner.",
        "Paint the whole background with <code>ctx.fillRect(0, 0, 480, 320)</code>. It has to be the <i>first</i> thing you draw. Why?",
        "Draw a house: walls, a door and two windows.",
        "<b>Bonus:</b> peek at the answer to see how to draw a triangle roof.",
      ],
      hint: `
<p>The bottom-right corner is near x = 480 and y = 320. A rectangle 100 wide and 50 tall fits if it starts at x = 370, y = 260:</p>
${pre(`
ctx.fillStyle = "green";
ctx.fillRect(370, 260, 100, 50);`)}
<p>If you draw the background last, it covers up everything else, like painting over your picture!</p>`,
      code: code(`
// canvas is the game screen. ctx is your paintbrush.
// They are ready for you to use!

// Pick a colour, then fill a rectangle
ctx.fillStyle = "red";
ctx.fillRect(50, 40, 100, 60);

ctx.fillStyle = "dodgerblue";
ctx.fillRect(200, 120, 80, 80);
`),
      solution: code(`
// Sky (drawn first, so it's at the back)
ctx.fillStyle = "skyblue";
ctx.fillRect(0, 0, 480, 320);

// Grass
ctx.fillStyle = "green";
ctx.fillRect(0, 250, 480, 70);

// Walls
ctx.fillStyle = "peru";
ctx.fillRect(160, 130, 160, 120);

// Door
ctx.fillStyle = "saddlebrown";
ctx.fillRect(220, 190, 40, 60);

// Windows
ctx.fillStyle = "lightyellow";
ctx.fillRect(175, 150, 35, 35);
ctx.fillRect(270, 150, 35, 35);

// Roof: a triangle made by joining up three points
ctx.fillStyle = "firebrick";
ctx.beginPath();
ctx.moveTo(150, 130);
ctx.lineTo(240, 70);
ctx.lineTo(330, 130);
ctx.fill();
`),
    },

    // ------------------------------------------------------------------
    {
      id: "circles",
      section: DRAWING,
      title: "Circles, colours and words",
      intro: `
<p>Rectangles are great, but games need balls too! Circles take a few more steps:</p>
${pre(`
ctx.fillStyle = "gold";
ctx.beginPath();                         // start a new shape
ctx.arc(240, 160, 50, 0, Math.PI * 2);   // x, y, radius, all the way round
ctx.fill();                              // fill it in`)}
<p>For a circle, <b>x and y are the middle</b>. The <b>radius</b> is how far it is from the middle to the edge. The last two numbers (<code>0, Math.PI * 2</code>) mean "go all the way round". Just copy them each time.</p>
<h3>Writing words</h3>
${pre(`
ctx.font = "30px Arial";
ctx.fillText("Hello!", 180, 280);`)}
<p><code>fillText</code> needs the words, then x and y. A bigger number before <code>px</code> makes bigger letters.</p>
<h3>Outlines</h3>
<p>Use <code>stroke()</code> instead of <code>fill()</code> to draw just the outline. Set <code>ctx.strokeStyle</code> for the colour and <code>ctx.lineWidth</code> for how thick it is.</p>`,
      missions: [
        "Move the circle to the top-left corner and make it smaller. Then put it back.",
        "Turn it into a smiley face: add two small black circles for eyes.",
        "Add a smile: <code>ctx.arc(240, 155, 45, 0, Math.PI)</code> with <code>stroke()</code>. (<code>Math.PI</code> means half way round!)",
        "Change the words to your name, in a big font.",
        "<b>Bonus:</b> draw a snowman: three white circles on top of each other, getting smaller.",
      ],
      hint: `
<p>Each eye is its own circle, so each one needs <code>beginPath</code>, <code>arc</code> and <code>fill</code>:</p>
${pre(`
ctx.fillStyle = "black";
ctx.beginPath();
ctx.arc(210, 125, 10, 0, Math.PI * 2);
ctx.fill();`)}
<p>For the smile, set <code>ctx.strokeStyle = "black";</code> and <code>ctx.lineWidth = 6;</code> first.</p>`,
      code: code(`
// Background
ctx.fillStyle = "midnightblue";
ctx.fillRect(0, 0, 480, 320);

// A big yellow circle
ctx.fillStyle = "gold";
ctx.beginPath();
ctx.arc(240, 150, 80, 0, Math.PI * 2);
ctx.fill();

// Some words
ctx.fillStyle = "white";
ctx.font = "28px Arial";
ctx.fillText("Hello!", 200, 290);
`),
      solution: code(`
// Background
ctx.fillStyle = "midnightblue";
ctx.fillRect(0, 0, 480, 320);

// Face
ctx.fillStyle = "gold";
ctx.beginPath();
ctx.arc(240, 150, 80, 0, Math.PI * 2);
ctx.fill();

// Eyes
ctx.fillStyle = "black";
ctx.beginPath();
ctx.arc(210, 125, 10, 0, Math.PI * 2);
ctx.fill();

ctx.beginPath();
ctx.arc(270, 125, 10, 0, Math.PI * 2);
ctx.fill();

// Smile (half a circle)
ctx.strokeStyle = "black";
ctx.lineWidth = 6;
ctx.beginPath();
ctx.arc(240, 155, 45, 0, Math.PI);
ctx.stroke();

// Name
ctx.fillStyle = "white";
ctx.font = "40px Arial";
ctx.fillText("Alex", 200, 295);
`),
    },

    // ------------------------------------------------------------------
    {
      id: "patterns",
      section: DRAWING,
      title: "Patterns with loops",
      intro: `
<p>Look at a Blast-a-Brick game: rows and rows of bricks, all the same size, evenly spaced. You could draw 40 bricks with 40 lines of code... or you could use a <b>loop</b>!</p>
${pre(`
for (let i = 0; i < 8; i++) {
  ctx.fillRect(12 + i * 58, 20, 50, 20);
}`)}
<p>Each brick is 50 wide, with a gap of 8, so each one starts <b>58</b> further along than the last:</p>
<table class="ops">
  <tr><td>i = 0</td><td>x = 12 + 0 = <b>12</b></td></tr>
  <tr><td>i = 1</td><td>x = 12 + 58 = <b>70</b></td></tr>
  <tr><td>i = 2</td><td>x = 12 + 116 = <b>128</b></td></tr>
</table>
<h3>A loop inside a loop</h3>
<p>For lots of rows, put one loop inside another. The inside loop runs all the way through for <b>every</b> go of the outside loop:</p>
${pre(`
for (let row = 0; row < 3; row++) {
  for (let col = 0; col < 4; col++) {
    console.log("row " + row + ", column " + col);
  }
}`)}
<h3>The rainbow trick</h3>
<p><code>"hsl(0, 80%, 55%)"</code> is a colour. The first number picks a colour from the rainbow, from 0 to 360: 0 is red, 60 is yellow, 120 is green, 240 is blue. So you can make colours with maths!</p>
${pre(`ctx.fillStyle = "hsl(" + row * 50 + ", 80%, 55%)";`)}`,
      missions: [
        "Change the 8 to 4. Then try 20. What happens to the bricks that don't fit?",
        "Add a second row of bricks at y = 48. (Copy the loop and change one number.)",
        "Swap your loops for a loop inside a loop to make 5 rows. The y should be <code>20 + row * 28</code>.",
        "Make each row a different colour with the rainbow trick.",
        "<b>Bonus:</b> make a checkerboard with <code>if ((row + col) % 2 === 0)</code>. (<code>%</code> gives the remainder after dividing, so this is true for every other square.)",
      ],
      hint: `
${pre(`
for (let row = 0; row < 5; row++) {
  for (let col = 0; col < 8; col++) {
    ctx.fillStyle = "orange";
    ctx.fillRect(12 + col * 58, 20 + row * 28, 50, 20);
  }
}`)}`,
      code: code(`
ctx.fillStyle = "black";
ctx.fillRect(0, 0, 480, 320);

// One row of bricks, made with a loop!
for (let i = 0; i < 8; i++) {
  ctx.fillStyle = "orange";
  ctx.fillRect(12 + i * 58, 20, 50, 20);
}
`),
      solution: code(`
ctx.fillStyle = "black";
ctx.fillRect(0, 0, 480, 320);

// A rainbow brick wall
for (let row = 0; row < 5; row++) {
  for (let col = 0; col < 8; col++) {
    ctx.fillStyle = "hsl(" + row * 50 + ", 80%, 55%)";
    ctx.fillRect(12 + col * 58, 20 + row * 28, 50, 20);
  }
}

// Bonus: a checkerboard underneath
for (let row = 0; row < 4; row++) {
  for (let col = 0; col < 12; col++) {
    if ((row + col) % 2 === 0) {
      ctx.fillStyle = "white";
    } else {
      ctx.fillStyle = "gray";
    }
    ctx.fillRect(col * 40, 170 + row * 37, 40, 37);
  }
}
`),
    },

    // ------------------------------------------------------------------
    {
      id: "drawfunctions",
      section: DRAWING,
      title: "Drawing with functions",
      intro: `
<p>In a game you draw the same kinds of things again and again: balls, paddles, bricks, aliens... Put the drawing code inside a <b>function</b>, and you can draw a whole ball with just one line!</p>
${pre(`
function drawBall(x, y, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.arc(x, y, 15, 0, Math.PI * 2);
  ctx.fill();
}

drawBall(100, 100, "red");`)}
<p>The function has three <b>inputs</b>: where to draw it (<code>x</code>, <code>y</code>) and what <code>colour</code> to make it.</p>
<h3>Random numbers</h3>
<p><code>Math.random()</code> gives you a random number between 0 and 1, like 0.374. Times it by 480 and you get a random number between 0 and 480, which is anywhere across the screen!</p>
${pre(`drawBall(Math.random() * 480, Math.random() * 320, "white");`)}`,
      missions: [
        "Draw two more balls in new places and colours.",
        "Add a 4th input called <code>size</code>, and use it instead of 15. Draw balls of different sizes.",
        "Write a function <code>drawPaddle(x, y)</code> that draws a white rectangle 12 wide and 70 tall. Draw one paddle on the left edge and one on the right, just like Pong!",
        "Use a loop to draw 10 balls in a line.",
        "<b>Bonus:</b> use a loop and <code>Math.random()</code> to draw 50 tiny white stars all over the sky.",
      ],
      hint: `
${pre(`
function drawPaddle(x, y) {
  ctx.fillStyle = "white";
  ctx.fillRect(x, y, 12, 70);
}

drawPaddle(10, 125);    // left side
drawPaddle(458, 125);   // right side (480 - 12 - 10)

for (let i = 0; i < 10; i++) {
  drawBall(30 + i * 45, 280, "gold");
}`)}`,
      code: code(`
ctx.fillStyle = "black";
ctx.fillRect(0, 0, 480, 320);

function drawBall(x, y, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.arc(x, y, 15, 0, Math.PI * 2);
  ctx.fill();
}

drawBall(100, 100, "red");
drawBall(200, 160, "lime");
drawBall(300, 220, "dodgerblue");
`),
      solution: code(`
ctx.fillStyle = "black";
ctx.fillRect(0, 0, 480, 320);

function drawBall(x, y, colour, size) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.arc(x, y, size, 0, Math.PI * 2);
  ctx.fill();
}

function drawPaddle(x, y) {
  ctx.fillStyle = "white";
  ctx.fillRect(x, y, 12, 70);
}

// 50 random stars
for (let i = 0; i < 50; i++) {
  drawBall(Math.random() * 480, Math.random() * 320, "white", 2);
}

drawBall(100, 100, "red", 15);
drawBall(200, 160, "lime", 25);
drawBall(300, 220, "dodgerblue", 10);

// A line of 10 balls
for (let i = 0; i < 10; i++) {
  drawBall(30 + i * 45, 290, "gold", 12);
}

drawPaddle(10, 125);
drawPaddle(458, 125);
`),
    },

    // ------------------------------------------------------------------
    {
      id: "animation",
      section: MOVING,
      title: "Animation: the game loop",
      intro: `
<p>How do cartoons move? They're really lots of pictures shown very fast, each one a tiny bit different, like a flip-book.</p>
<p>Games work the same way. About <b>60 times every second</b>, a game:</p>
<ol>
  <li><b>Clears</b> the screen</li>
  <li><b>Draws</b> everything</li>
  <li><b>Moves</b> things a tiny bit</li>
  <li>Does it all <b>again</b>!</li>
</ol>
<p>This is called the <b>game loop</b>, and every game you make will have one.</p>
${pre(`
function draw() {
  // clear, draw, move...
  requestAnimationFrame(draw);
}

draw();`)}
<p><code>requestAnimationFrame(draw)</code> means <i>"Computer, please run draw again when you're ready for the next picture."</i> So <code>draw</code> keeps on running, 60 times a second.</p>
<div class="tip"><code>canvas.width</code> and <code>canvas.height</code> are the size of the screen (480 and 320). Using them instead of typing the numbers makes your code easier to read.</div>`,
      missions: [
        "Run it and watch the ball go! Press Run again to restart it.",
        "Make the ball go faster. Then make it really slow.",
        "Put <code>//</code> at the start of the two \"clear the screen\" lines and run it. What happens? (Then take the <code>//</code> away again.)",
        "Make the ball come back: when <code>x</code> is bigger than <code>canvas.width</code>, set <code>x</code> back to 0. You'll need an <code>if</code>!",
        "<b>Bonus:</b> make the ball move down the screen too, using a <code>y</code> variable.",
      ],
      hint: `
<p>Put this just after the line that moves the ball:</p>
${pre(`
if (x > canvas.width) {
  x = 0;
}`)}
<p>Without clearing the screen, every old picture of the ball stays there, so you see a trail!</p>`,
      code: code(`
let x = 0;

function draw() {
  // 1. Clear the screen
  ctx.fillStyle = "black";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // 2. Draw the ball
  ctx.fillStyle = "gold";
  ctx.beginPath();
  ctx.arc(x, 160, 20, 0, Math.PI * 2);
  ctx.fill();

  // 3. Move the ball a tiny bit
  x = x + 2;

  // 4. Do it all again for the next picture
  requestAnimationFrame(draw);
}

draw();
`),
      solution: code(`
let x = 0;
let y = 0;

function draw() {
  // 1. Clear the screen
  ctx.fillStyle = "black";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // 2. Draw the ball
  ctx.fillStyle = "gold";
  ctx.beginPath();
  ctx.arc(x, y, 20, 0, Math.PI * 2);
  ctx.fill();

  // 3. Move the ball
  x = x + 4;
  y = y + 2;

  // Come back when it goes off the edge
  if (x > canvas.width) {
    x = 0;
  }
  if (y > canvas.height) {
    y = 0;
  }

  // 4. Again!
  requestAnimationFrame(draw);
}

draw();
`),
    },

    // ------------------------------------------------------------------
    {
      id: "bounce",
      section: MOVING,
      title: "The bouncing ball",
      intro: `
<p>Now let's make a ball that <b>bounces</b> off the walls, just like in Pong and Blast-a-Brick.</p>
<p>We give the ball a <b>speed</b> in two directions:</p>
<ul>
  <li><code>dx</code> is how far it moves <b>across</b> each frame</li>
  <li><code>dy</code> is how far it moves <b>down</b> each frame</li>
</ul>
<p>(The "d" is short for "difference": how much x and y change each time.)</p>
<h3>How to bounce</h3>
<p>If <code>dx</code> is 3, the ball moves right. If <code>dx</code> is -3, it moves left. So to bounce, we just flip it around:</p>
${pre(`dx = -dx;   // 3 becomes -3, and -3 becomes 3`)}
<h3>Hitting the wall</h3>
<p>The ball's <code>x</code> is its middle, so its right edge is <code>x + radius</code> and its left edge is <code>x - radius</code>.</p>
${pre(`
if (x + radius > canvas.width || x - radius < 0) {
  dx = -dx;
}`)}
<p><code>||</code> means <b>OR</b>. Bounce if it hits the right wall <b>or</b> the left wall.</p>`,
      missions: [
        "Run it. The ball bounces off the sides... but escapes out of the top and bottom!",
        "Fix it: find the TODO and add an <code>if</code> that bounces the ball off the top and bottom. (Use <code>y</code>, <code>dy</code> and <code>canvas.height</code>.)",
        "Make the ball faster by changing <code>dx</code> and <code>dy</code>.",
        "Change the ball to a random colour every time it bounces: <code>colour = \"hsl(\" + Math.random() * 360 + \", 100%, 60%)\";</code>",
        "<b>Bonus:</b> add gravity! Put <code>dy = dy + 0.3;</code> in the game loop, and the ball will fall like a real one.",
      ],
      hint: `
<p>It's just like the left and right walls, but with y:</p>
${pre(`
if (y + radius > canvas.height || y - radius < 0) {
  dy = -dy;
}`)}
<p>For gravity, the ball can sink into the floor. Fix it by putting <code>y = canvas.height - radius;</code> inside the bounce.</p>`,
      code: code(`
let x = 240;
let y = 160;
let dx = 3;   // speed across
let dy = 2;   // speed down
let radius = 15;
let colour = "gold";

function draw() {
  ctx.fillStyle = "black";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();

  // Move
  x = x + dx;
  y = y + dy;

  // Bounce off the left and right walls
  if (x + radius > canvas.width || x - radius < 0) {
    dx = -dx;
  }

  // TODO: bounce off the top and bottom walls!

  requestAnimationFrame(draw);
}

draw();
`),
      solution: code(`
let x = 240;
let y = 160;
let dx = 4;
let dy = 3;
let radius = 15;
let colour = "gold";

function randomColour() {
  return "hsl(" + Math.random() * 360 + ", 100%, 60%)";
}

function draw() {
  ctx.fillStyle = "black";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();

  x = x + dx;
  y = y + dy;

  // Left and right walls
  if (x + radius > canvas.width || x - radius < 0) {
    dx = -dx;
    colour = randomColour();
  }

  // Top and bottom walls
  if (y + radius > canvas.height || y - radius < 0) {
    dy = -dy;
    colour = randomColour();
  }

  requestAnimationFrame(draw);
}

draw();
`),
    },

    // ------------------------------------------------------------------
    {
      id: "keyboard",
      section: MOVING,
      title: "Keyboard controls",
      intro: `
<p>A game isn't really a game until <b>you</b> control something! To listen to the keyboard, we use <b>events</b>.</p>
${pre(`
document.addEventListener("keydown", function (event) {
  console.log("You pressed " + event.key);
});`)}
<p>This says: <i>"Whenever a key goes <b>down</b>, run this function."</i> Inside, <code>event.key</code> tells you which key it was, like <code>"ArrowLeft"</code>, <code>"a"</code> or <code>" "</code> (space).</p>
<h3>Holding keys down</h3>
<p>For smooth movement, we remember whether each key is being held, using <b>true</b> or <b>false</b>:</p>
<ul>
  <li>When the key goes <b>down</b>: <code>leftPressed = true</code></li>
  <li>When the key comes back <b>up</b>: <code>leftPressed = false</code></li>
  <li>In the game loop: if <code>leftPressed</code> is true, move left a bit.</li>
</ul>
<div class="tip">If an <code>if</code> only has one thing to do, you can put it all on one line without the curly brackets: <code>if (leftPressed) paddleX = paddleX - 5;</code></div>
<div class="tip">The game screen must be <b>selected</b> to hear the keyboard. Code Lab does this when you press Run, but if you click on your code, click the game screen again. A <b>yellow border</b> means it's listening.</div>`,
      missions: [
        "Run it and move the paddle with the left and right arrow keys.",
        "The paddle can escape off the screen! Add two <code>if</code>s to stop it going past the left and right edges.",
        "Make the paddle move faster.",
        "Make the paddle move up and down too, using a <code>paddleY</code> variable and the <code>\"ArrowUp\"</code> and <code>\"ArrowDown\"</code> keys.",
        "<b>Bonus:</b> add <code>console.log(event.key)</code> inside the keydown function to find out the names of other keys.",
      ],
      hint: `
<p>The paddle is 80 wide, so its right edge is <code>paddleX + 80</code>:</p>
${pre(`
if (paddleX < 0) paddleX = 0;
if (paddleX + 80 > canvas.width) paddleX = canvas.width - 80;`)}
<p>For up and down, copy the pattern: make <code>upPressed</code> and <code>downPressed</code> variables, set them in keydown and keyup, then change <code>paddleY</code> in <code>draw</code>.</p>`,
      code: code(`
let paddleX = 200;
let leftPressed = false;
let rightPressed = false;

document.addEventListener("keydown", function (event) {
  if (event.key === "ArrowLeft") leftPressed = true;
  if (event.key === "ArrowRight") rightPressed = true;
});

document.addEventListener("keyup", function (event) {
  if (event.key === "ArrowLeft") leftPressed = false;
  if (event.key === "ArrowRight") rightPressed = false;
});

function draw() {
  ctx.fillStyle = "black";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  if (leftPressed) paddleX = paddleX - 5;
  if (rightPressed) paddleX = paddleX + 5;

  ctx.fillStyle = "white";
  ctx.fillRect(paddleX, 290, 80, 12);

  requestAnimationFrame(draw);
}

draw();
`),
      solution: code(`
let paddleX = 200;
let paddleY = 290;
let leftPressed = false;
let rightPressed = false;
let upPressed = false;
let downPressed = false;

document.addEventListener("keydown", function (event) {
  console.log(event.key);
  if (event.key === "ArrowLeft") leftPressed = true;
  if (event.key === "ArrowRight") rightPressed = true;
  if (event.key === "ArrowUp") upPressed = true;
  if (event.key === "ArrowDown") downPressed = true;
});

document.addEventListener("keyup", function (event) {
  if (event.key === "ArrowLeft") leftPressed = false;
  if (event.key === "ArrowRight") rightPressed = false;
  if (event.key === "ArrowUp") upPressed = false;
  if (event.key === "ArrowDown") downPressed = false;
});

function draw() {
  ctx.fillStyle = "black";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  if (leftPressed) paddleX = paddleX - 8;
  if (rightPressed) paddleX = paddleX + 8;
  if (upPressed) paddleY = paddleY - 8;
  if (downPressed) paddleY = paddleY + 8;

  // Stay on the screen
  if (paddleX < 0) paddleX = 0;
  if (paddleX + 80 > canvas.width) paddleX = canvas.width - 80;
  if (paddleY < 0) paddleY = 0;
  if (paddleY + 12 > canvas.height) paddleY = canvas.height - 12;

  ctx.fillStyle = "white";
  ctx.fillRect(paddleX, paddleY, 80, 12);

  requestAnimationFrame(draw);
}

draw();
`),
    },

    // ------------------------------------------------------------------
    {
      id: "pong1",
      section: PONG,
      title: "Pong, part 1: paddle and ball",
      intro: `
<p><b>Pong</b> was one of the very first video games, made way back in 1972. It's just paddles and a ball, and you now know everything you need to build it!</p>
<p>Today: one paddle and a ball. Don't let the ball get past you!</p>
<h3>Did they touch? (collision detection)</h3>
<p>The ball hits the paddle when they <b>overlap</b>. Two rectangles overlap when <b>all four</b> of these are true:</p>
<ul>
  <li>the ball's left edge is left of the paddle's right edge</li>
  <li>the ball's right edge is right of the paddle's left edge</li>
  <li>the ball's top is above the paddle's bottom</li>
  <li>the ball's bottom is below the paddle's top</li>
</ul>
<p>In JavaScript, <code>&amp;&amp;</code> means <b>AND</b>. The <code>if</code> is only true when every single part is true.</p>
<h3>Handy shortcuts</h3>
<table class="ops">
  <tr><td><code>x += 5</code></td><td>is the same as <code>x = x + 5</code></td></tr>
  <tr><td><code>x -= 5</code></td><td>is the same as <code>x = x - 5</code></td></tr>
  <tr><td><code>x++</code></td><td>is the same as <code>x = x + 1</code></td></tr>
</table>`,
      missions: [
        "Run it and press the up and down arrows. Oh no, the ball goes straight through the paddle!",
        "Find the TODO and make the ball bounce off the paddle. (Look at the hint if you're stuck.)",
        "Stop the paddle from going off the top and bottom of the screen.",
        "Add a <code>hits</code> variable. Add 1 every time the ball hits the paddle, and show it on the screen with <code>fillText</code>.",
        "<b>Bonus:</b> make the ball get a little faster every time you hit it.",
      ],
      hint: `
<p>Here's the collision check. The last part, <code>ballDX &lt; 0</code>, means "only if the ball is moving left, towards the paddle":</p>
${pre(`
if (ballX < paddleX + paddleWidth &&
    ballX + ballSize > paddleX &&
    ballY + ballSize > paddleY &&
    ballY < paddleY + paddleHeight &&
    ballDX < 0) {
  ballDX = -ballDX;
}`)}
<p>To speed up, try <code>ballDX = -ballDX + 0.5;</code> instead.</p>`,
      code: code(`
// ===== PONG (part 1) =====
// Use the Up and Down arrow keys.
// Don't let the ball get past your paddle!

// The paddle
let paddleX = 10;
let paddleY = 125;
let paddleWidth = 12;
let paddleHeight = 70;
let upPressed = false;
let downPressed = false;

// The ball
let ballX = 240;
let ballY = 160;
let ballDX = 4;
let ballDY = 3;
let ballSize = 10;

document.addEventListener("keydown", function (event) {
  if (event.key === "ArrowUp") upPressed = true;
  if (event.key === "ArrowDown") downPressed = true;
});

document.addEventListener("keyup", function (event) {
  if (event.key === "ArrowUp") upPressed = false;
  if (event.key === "ArrowDown") downPressed = false;
});

// Put the ball back in the middle
function resetBall() {
  ballX = 240;
  ballY = 160;
  ballDX = 4;
}

function draw() {
  // Clear the screen
  ctx.fillStyle = "black";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Move the paddle
  if (upPressed) paddleY -= 6;
  if (downPressed) paddleY += 6;

  // Move the ball
  ballX += ballDX;
  ballY += ballDY;

  // Bounce off the top and bottom walls
  if (ballY < 0 || ballY + ballSize > canvas.height) {
    ballDY = -ballDY;
  }

  // Bounce off the right wall
  if (ballX + ballSize > canvas.width) {
    ballDX = -ballDX;
  }

  // TODO: bounce the ball off the paddle!

  // Missed it! The ball went off the left side
  if (ballX + ballSize < 0) {
    resetBall();
  }

  // Draw the paddle and the ball
  ctx.fillStyle = "white";
  ctx.fillRect(paddleX, paddleY, paddleWidth, paddleHeight);
  ctx.fillRect(ballX, ballY, ballSize, ballSize);

  requestAnimationFrame(draw);
}

draw();
`),
      solution: code(`
// ===== PONG (part 1) =====

let paddleX = 10;
let paddleY = 125;
let paddleWidth = 12;
let paddleHeight = 70;
let upPressed = false;
let downPressed = false;

let ballX = 240;
let ballY = 160;
let ballDX = 4;
let ballDY = 3;
let ballSize = 10;

let hits = 0;

document.addEventListener("keydown", function (event) {
  if (event.key === "ArrowUp") upPressed = true;
  if (event.key === "ArrowDown") downPressed = true;
});

document.addEventListener("keyup", function (event) {
  if (event.key === "ArrowUp") upPressed = false;
  if (event.key === "ArrowDown") downPressed = false;
});

function resetBall() {
  ballX = 240;
  ballY = 160;
  ballDX = 4;
  hits = 0;
}

function draw() {
  ctx.fillStyle = "black";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Move the paddle, but keep it on the screen
  if (upPressed) paddleY -= 6;
  if (downPressed) paddleY += 6;
  if (paddleY < 0) paddleY = 0;
  if (paddleY + paddleHeight > canvas.height) paddleY = canvas.height - paddleHeight;

  ballX += ballDX;
  ballY += ballDY;

  if (ballY < 0 || ballY + ballSize > canvas.height) {
    ballDY = -ballDY;
  }

  if (ballX + ballSize > canvas.width) {
    ballDX = -ballDX;
  }

  // Bounce off the paddle, and speed up a little
  if (ballX < paddleX + paddleWidth &&
      ballX + ballSize > paddleX &&
      ballY + ballSize > paddleY &&
      ballY < paddleY + paddleHeight &&
      ballDX < 0) {
    ballDX = -ballDX + 0.5;
    hits++;
  }

  if (ballX + ballSize < 0) {
    resetBall();
  }

  ctx.fillStyle = "white";
  ctx.fillRect(paddleX, paddleY, paddleWidth, paddleHeight);
  ctx.fillRect(ballX, ballY, ballSize, ballSize);

  ctx.font = "24px monospace";
  ctx.fillText("Hits: " + hits, 330, 35);

  requestAnimationFrame(draw);
}

draw();
`),
    },

    // ------------------------------------------------------------------
    {
      id: "pong2",
      section: PONG,
      title: "Pong, part 2: two players",
      intro: `
<p>Real Pong has <b>two</b> players and a score. Grab a friend (or a grown-up) to play against!</p>
<ul>
  <li>Left player: <kbd>W</kbd> = up, <kbd>S</kbd> = down</li>
  <li>Right player: <kbd>&uarr;</kbd> and <kbd>&darr;</kbd> arrow keys</li>
</ul>
<h3>Functions that answer true or false</h3>
<p>There are two paddles now, so instead of writing the long collision check twice, it's in a function called <code>hitsPaddle</code> that <b>returns</b> <code>true</code> or <code>false</code>:</p>
${pre(`
if (hitsPaddle(10, leftY)) {
  // the ball hit the left paddle!
}`)}
<h3>Stopping the game</h3>
<p><code>return</code> also makes a function stop straight away. If <code>draw</code> returns <b>before</b> it reaches <code>requestAnimationFrame</code>, the game loop stops. That's how you end the game when someone wins.</p>`,
      missions: [
        "Play a game against someone! (Click the game screen first.)",
        "Stop both paddles from going off the top and bottom of the screen.",
        "Find the TODO. When someone gets 5 points, show who won and stop the game.",
        "Change the colours: maybe a red paddle, a blue paddle and a yellow ball?",
        "<b>Bonus:</b> make the right paddle a computer player that follows the ball by itself. (Then you can play on your own!)",
      ],
      hint: `
<p>Winning (put this just before <code>requestAnimationFrame</code>):</p>
${pre(`
if (leftScore === 5 || rightScore === 5) {
  ctx.font = "40px Arial";
  ctx.textAlign = "center";
  if (leftScore === 5) {
    ctx.fillText("Left player wins!", canvas.width / 2, 170);
  } else {
    ctx.fillText("Right player wins!", canvas.width / 2, 170);
  }
  return;
}`)}
<p>Computer player (replace the arrow key lines for the right paddle):</p>
${pre(`
if (ballY > rightY + paddleHeight / 2) rightY += 4;
if (ballY < rightY + paddleHeight / 2) rightY -= 4;`)}`,
      code: code(`
// ===== PONG (part 2): Two players! =====
// Left player:  W = up, S = down
// Right player: Arrow Up and Arrow Down

let paddleWidth = 12;
let paddleHeight = 70;
let paddleSpeed = 6;

let leftY = 125;
let rightY = 125;
let leftScore = 0;
let rightScore = 0;

let ballX = 235;
let ballY = 155;
let ballDX = 4;
let ballDY = 3;
let ballSize = 10;

let wPressed = false;
let sPressed = false;
let upPressed = false;
let downPressed = false;

document.addEventListener("keydown", function (event) {
  if (event.key === "w" || event.key === "W") wPressed = true;
  if (event.key === "s" || event.key === "S") sPressed = true;
  if (event.key === "ArrowUp") upPressed = true;
  if (event.key === "ArrowDown") downPressed = true;
});

document.addEventListener("keyup", function (event) {
  if (event.key === "w" || event.key === "W") wPressed = false;
  if (event.key === "s" || event.key === "S") sPressed = false;
  if (event.key === "ArrowUp") upPressed = false;
  if (event.key === "ArrowDown") downPressed = false;
});

// Put the ball back in the middle and serve it
function resetBall(direction) {
  ballX = 235;
  ballY = 155;
  ballDX = 4 * direction;
  if (Math.random() < 0.5) {
    ballDY = 3;
  } else {
    ballDY = -3;
  }
}

// Is the ball touching the paddle at (x, y)? Answers true or false.
function hitsPaddle(x, y) {
  return ballX < x + paddleWidth &&
         ballX + ballSize > x &&
         ballY < y + paddleHeight &&
         ballY + ballSize > y;
}

function draw() {
  // Clear the screen
  ctx.fillStyle = "black";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Move the paddles
  if (wPressed) leftY -= paddleSpeed;
  if (sPressed) leftY += paddleSpeed;
  if (upPressed) rightY -= paddleSpeed;
  if (downPressed) rightY += paddleSpeed;

  // Move the ball
  ballX += ballDX;
  ballY += ballDY;

  // Bounce off the top and bottom
  if (ballY < 0 || ballY + ballSize > canvas.height) {
    ballDY = -ballDY;
  }

  // Bounce off the paddles
  if (hitsPaddle(10, leftY) && ballDX < 0) {
    ballDX = -ballDX;
  }
  if (hitsPaddle(canvas.width - 22, rightY) && ballDX > 0) {
    ballDX = -ballDX;
  }

  // Someone scored!
  if (ballX + ballSize < 0) {
    rightScore++;
    resetBall(1);
  }
  if (ballX > canvas.width) {
    leftScore++;
    resetBall(-1);
  }

  // Draw the net
  ctx.fillStyle = "gray";
  for (let y = 0; y < canvas.height; y += 20) {
    ctx.fillRect(canvas.width / 2 - 1, y, 2, 10);
  }

  // Draw the paddles and the ball
  ctx.fillStyle = "white";
  ctx.fillRect(10, leftY, paddleWidth, paddleHeight);
  ctx.fillRect(canvas.width - 22, rightY, paddleWidth, paddleHeight);
  ctx.fillRect(ballX, ballY, ballSize, ballSize);

  // Draw the scores
  ctx.font = "36px monospace";
  ctx.fillText(leftScore, 180, 45);
  ctx.fillText(rightScore, 280, 45);

  // TODO: if someone has 5 points, show who won and stop the game

  requestAnimationFrame(draw);
}

draw();
`),
      solution: code(`
// ===== PONG (part 2): Two players! =====

let paddleWidth = 12;
let paddleHeight = 70;
let paddleSpeed = 6;

let leftY = 125;
let rightY = 125;
let leftScore = 0;
let rightScore = 0;

let ballX = 235;
let ballY = 155;
let ballDX = 4;
let ballDY = 3;
let ballSize = 10;

let wPressed = false;
let sPressed = false;
let upPressed = false;
let downPressed = false;

document.addEventListener("keydown", function (event) {
  if (event.key === "w" || event.key === "W") wPressed = true;
  if (event.key === "s" || event.key === "S") sPressed = true;
  if (event.key === "ArrowUp") upPressed = true;
  if (event.key === "ArrowDown") downPressed = true;
});

document.addEventListener("keyup", function (event) {
  if (event.key === "w" || event.key === "W") wPressed = false;
  if (event.key === "s" || event.key === "S") sPressed = false;
  if (event.key === "ArrowUp") upPressed = false;
  if (event.key === "ArrowDown") downPressed = false;
});

function resetBall(direction) {
  ballX = 235;
  ballY = 155;
  ballDX = 4 * direction;
  if (Math.random() < 0.5) {
    ballDY = 3;
  } else {
    ballDY = -3;
  }
}

function hitsPaddle(x, y) {
  return ballX < x + paddleWidth &&
         ballX + ballSize > x &&
         ballY < y + paddleHeight &&
         ballY + ballSize > y;
}

// Keep a paddle on the screen
function keepOnScreen(y) {
  if (y < 0) return 0;
  if (y + paddleHeight > canvas.height) return canvas.height - paddleHeight;
  return y;
}

function draw() {
  ctx.fillStyle = "black";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  if (wPressed) leftY -= paddleSpeed;
  if (sPressed) leftY += paddleSpeed;
  if (upPressed) rightY -= paddleSpeed;
  if (downPressed) rightY += paddleSpeed;

  // Computer player: delete the // on the next two lines to play on your own
  // if (ballY > rightY + paddleHeight / 2) rightY += 4;
  // if (ballY < rightY + paddleHeight / 2) rightY -= 4;

  leftY = keepOnScreen(leftY);
  rightY = keepOnScreen(rightY);

  ballX += ballDX;
  ballY += ballDY;

  if (ballY < 0 || ballY + ballSize > canvas.height) {
    ballDY = -ballDY;
  }

  if (hitsPaddle(10, leftY) && ballDX < 0) {
    ballDX = -ballDX;
  }
  if (hitsPaddle(canvas.width - 22, rightY) && ballDX > 0) {
    ballDX = -ballDX;
  }

  if (ballX + ballSize < 0) {
    rightScore++;
    resetBall(1);
  }
  if (ballX > canvas.width) {
    leftScore++;
    resetBall(-1);
  }

  ctx.fillStyle = "gray";
  for (let y = 0; y < canvas.height; y += 20) {
    ctx.fillRect(canvas.width / 2 - 1, y, 2, 10);
  }

  ctx.fillStyle = "tomato";
  ctx.fillRect(10, leftY, paddleWidth, paddleHeight);
  ctx.fillStyle = "dodgerblue";
  ctx.fillRect(canvas.width - 22, rightY, paddleWidth, paddleHeight);
  ctx.fillStyle = "gold";
  ctx.fillRect(ballX, ballY, ballSize, ballSize);

  ctx.fillStyle = "white";
  ctx.font = "36px monospace";
  ctx.fillText(leftScore, 180, 45);
  ctx.fillText(rightScore, 280, 45);

  if (leftScore === 5 || rightScore === 5) {
    ctx.font = "40px Arial";
    ctx.textAlign = "center";
    if (leftScore === 5) {
      ctx.fillText("Left player wins!", canvas.width / 2, 170);
    } else {
      ctx.fillText("Right player wins!", canvas.width / 2, 170);
    }
    ctx.font = "18px Arial";
    ctx.fillText("Press Run to play again", canvas.width / 2, 205);
    return;
  }

  requestAnimationFrame(draw);
}

draw();
`),
    },

    // ------------------------------------------------------------------
    {
      id: "lists",
      section: BRICKS,
      title: "Lists and objects",
      intro: `
<p>Blast-a-Brick has <b>40 bricks</b>. Making 40 separate variables would be crazy! Instead we use a <b>list</b> (programmers call it an <b>array</b>).</p>
${pre(`let colours = ["red", "orange", "gold", "lime"];`)}
<ul>
  <li>A list uses square brackets <code>[ ]</code>, with commas between the things in it.</li>
  <li>Get one thing out using its number: <code>colours[0]</code> is <code>"red"</code>. <b>Lists start counting at 0!</b></li>
  <li><code>colours.length</code> tells you how many things are in the list.</li>
  <li><code>colours.push("pink")</code> adds something to the end.</li>
</ul>
<h3>Objects</h3>
<p>An <b>object</b> keeps lots of facts about <b>one</b> thing together, using curly brackets <code>{ }</code>:</p>
${pre(`
let player = { name: "Sam", score: 0, lives: 3 };

console.log(player.name);   // "Sam"
player.score = 100;`)}
<p>Use a dot to get or change a fact: <code>player.lives</code>.</p>
<div class="tip">Lists and objects work brilliantly together. In Blast-a-Brick, each brick is an object, and all the bricks live in one big list.</div>`,
      missions: [
        "Print <code>colours[2]</code>. Which colour is it? Is that what you expected?",
        "Add <code>colours.push(\"dodgerblue\");</code> <i>before</i> the loop. Then shrink the squares (change 110 to 75 and 100 to 70) so they all fit.",
        "Give <code>player</code> a new fact, <code>level: 1</code>, and print it.",
        "Make the player lose a life: <code>player.lives = player.lives - 1;</code> then print <i>\"Lives left: ...\"</i>",
        "<b>Bonus:</b> make a list of your 3 favourite games, and use a loop to print them all.",
      ],
      hint: `
${pre(`
let colours = ["red", "orange", "gold", "lime"];
colours.push("dodgerblue");

for (let i = 0; i < colours.length; i++) {
  ctx.fillStyle = colours[i];
  ctx.fillRect(20 + i * 75, 60, 70, 70);
}`)}
<p>Because the loop uses <code>colours.length</code>, it automatically draws however many colours are in the list!</p>`,
      code: code(`
// A list (programmers say "array") holds lots of things in order.
let colours = ["red", "orange", "gold", "lime"];

console.log(colours[0]);       // the first thing is number 0!
console.log(colours.length);   // how many things are in the list?

// Loop through the list and draw a square for each colour
for (let i = 0; i < colours.length; i++) {
  ctx.fillStyle = colours[i];
  ctx.fillRect(20 + i * 110, 60, 100, 100);
}

// An object keeps several facts about one thing together.
let player = { name: "Sam", score: 0, lives: 3 };

player.score = player.score + 100;
console.log(player.name + " has " + player.score + " points");
`),
      solution: code(`
let colours = ["red", "orange", "gold", "lime"];
colours.push("dodgerblue");

console.log(colours[2]);
console.log(colours.length);

for (let i = 0; i < colours.length; i++) {
  ctx.fillStyle = colours[i];
  ctx.fillRect(20 + i * 75, 60, 70, 70);
}

let player = { name: "Sam", score: 0, lives: 3, level: 1 };

player.score = player.score + 100;
console.log(player.name + " has " + player.score + " points");
console.log("Level: " + player.level);

player.lives = player.lives - 1;
console.log("Lives left: " + player.lives);

let games = ["Minecraft", "Mario Kart", "Pong"];
for (let i = 0; i < games.length; i++) {
  console.log((i + 1) + ". " + games[i]);
}
`),
    },

    // ------------------------------------------------------------------
    {
      id: "wall",
      section: BRICKS,
      title: "Build the brick wall",
      intro: `
<p>Let's build the wall for <b>Blast-a-Brick</b>! Every brick is an <b>object</b> that remembers:</p>
<ul>
  <li><code>x</code> and <code>y</code>: where it is</li>
  <li><code>alive</code>: <code>true</code> while it's still there, <code>false</code> once it's been smashed</li>
  <li><code>colour</code>: what colour it is</li>
</ul>
<p>All the bricks go in one big list called <code>bricks</code>. A loop inside a loop (just like in lesson 8) makes a brick for every row and column, and <code>push</code> adds each one to the list.</p>
<p>To draw the wall, we loop through the list and only draw the bricks that are still <code>alive</code>. Later, when the ball hits a brick, we just set <code>alive</code> to <code>false</code>, and it vanishes!</p>
<div class="tip"><code>col * (brickWidth + gap)</code> means each brick starts one brick-width plus one gap further along than the last one.</div>`,
      missions: [
        "Run it. How many bricks are there? (Look in the console.) Can you work out why?",
        "Change <code>rows</code> to 3, then to 8. Then put it back to 5.",
        "Just before the drawing loop, add <code>bricks[0].alive = false;</code> Which brick disappeared? Now try <code>bricks[9]</code>.",
        "Use a loop to knock out every other brick: <code>for (let i = 0; i &lt; bricks.length; i += 2) { bricks[i].alive = false; }</code>",
        "<b>Bonus:</b> make a list <code>let rowColours = [\"red\", \"orange\", \"gold\", \"lime\", \"dodgerblue\"];</code> and use <code>rowColours[row]</code> as each brick's colour.",
      ],
      hint: `
<p>There are 5 rows and 8 columns. 5 times 8 = 40 bricks.</p>
<p><code>bricks[9]</code> is the 10th brick (remember, counting starts at 0). The first row has bricks 0 to 7, so brick 9 is the second brick on the second row.</p>`,
      code: code(`
let rows = 5;
let columns = 8;
let brickWidth = 50;
let brickHeight = 18;
let gap = 8;

let bricks = [];

// Make the bricks
for (let row = 0; row < rows; row++) {
  for (let col = 0; col < columns; col++) {
    bricks.push({
      x: 12 + col * (brickWidth + gap),
      y: 40 + row * (brickHeight + gap),
      alive: true,
      colour: "hsl(" + row * 50 + ", 80%, 55%)"
    });
  }
}

console.log("Number of bricks: " + bricks.length);

// Draw the bricks that are still alive
for (let i = 0; i < bricks.length; i++) {
  let b = bricks[i];
  if (b.alive) {
    ctx.fillStyle = b.colour;
    ctx.fillRect(b.x, b.y, brickWidth, brickHeight);
  }
}
`),
      solution: code(`
let rows = 5;
let columns = 8;
let brickWidth = 50;
let brickHeight = 18;
let gap = 8;
let rowColours = ["red", "orange", "gold", "lime", "dodgerblue"];

let bricks = [];

for (let row = 0; row < rows; row++) {
  for (let col = 0; col < columns; col++) {
    bricks.push({
      x: 12 + col * (brickWidth + gap),
      y: 40 + row * (brickHeight + gap),
      alive: true,
      colour: rowColours[row]
    });
  }
}

console.log("Number of bricks: " + bricks.length);

// Knock out every other brick
for (let i = 0; i < bricks.length; i += 2) {
  bricks[i].alive = false;
}

for (let i = 0; i < bricks.length; i++) {
  let b = bricks[i];
  if (b.alive) {
    ctx.fillStyle = b.colour;
    ctx.fillRect(b.x, b.y, brickWidth, brickHeight);
  }
}
`),
    },

    // ------------------------------------------------------------------
    {
      id: "bricks",
      section: BRICKS,
      title: "Blast-a-Brick: the full game",
      intro: `
<p>This is the big one! <b>Blast-a-Brick</b> uses everything you've learned: variables, ifs, loops, functions, keyboard events, lists and objects.</p>
<p>The paddle, the ball and the wall are all working, but the ball flies straight through the bricks! Your job is to finish the game.</p>
<h3>Hitting bricks</h3>
<p>Every frame, we check <b>every</b> brick. If the brick is alive and the ball is touching it:</p>
<ol>
  <li>Smash it: <code>b.alive = false</code></li>
  <li>Bounce the ball: <code>ballDY = -ballDY</code></li>
  <li>Score some points!</li>
</ol>
${pre(`
for (let i = 0; i < bricks.length; i++) {
  let b = bricks[i];
  if (b.alive && /* the ball is touching b */) {
    // smash, bounce, score!
  }
}`)}
<p>The "touching" check is just like the paddle check in Pong: the ball and the brick have to overlap on all four sides.</p>
<div class="tip"><code>break</code> stops a loop straight away. Use it after hitting a brick, so the ball only smashes one brick at a time.</div>`,
      missions: [
        "Play it with the left and right arrow keys. (The ball goes through the bricks, for now!)",
        "Find the TODO and add the brick-smashing code. (Look at the hint if you're stuck.)",
        "Add 10 to <code>score</code> every time you smash a brick.",
        "Add <code>lives</code>, starting at 3. Lose one when the ball falls off the bottom, and show them on the screen.",
        "When lives get to 0, show <i>\"GAME OVER\"</i> and stop. When every brick is gone, show <i>\"YOU WIN!\"</i>",
        "<b>Bonus:</b> make the ball bounce at an angle, depending on where it hits the paddle.",
      ],
      hint: `
<p>Brick smashing (put this where the TODO is):</p>
${pre(`
for (let i = 0; i < bricks.length; i++) {
  let b = bricks[i];
  if (b.alive &&
      ballX + ballRadius > b.x &&
      ballX - ballRadius < b.x + brickWidth &&
      ballY + ballRadius > b.y &&
      ballY - ballRadius < b.y + brickHeight) {
    b.alive = false;
    ballDY = -ballDY;
    score += 10;
    break;
  }
}`)}
<p><b>Lives:</b> add <code>let lives = 3;</code> at the top. Where the ball falls off the bottom, add <code>lives--;</code></p>
<p><b>Game over:</b> just before <code>requestAnimationFrame</code>, add <code>if (lives === 0) { ... return; }</code> and draw the message inside it. You win when <code>score === bricks.length * 10</code>.</p>
<p><b>Angles:</b> when the ball hits the paddle, <code>ballDX = (ballX - (paddleX + paddleWidth / 2)) * 0.12;</code></p>`,
      code: code(`
// ===== BLAST-A-BRICK =====
// Left and Right arrow keys move the paddle.
// Smash every brick to win!

// ----- The brick wall -----
let rows = 5;
let columns = 8;
let brickWidth = 50;
let brickHeight = 18;
let gap = 8;
let bricks = [];

for (let row = 0; row < rows; row++) {
  for (let col = 0; col < columns; col++) {
    bricks.push({
      x: 12 + col * (brickWidth + gap),
      y: 40 + row * (brickHeight + gap),
      alive: true,
      colour: "hsl(" + row * 50 + ", 80%, 55%)"
    });
  }
}

// ----- The paddle -----
let paddleWidth = 80;
let paddleHeight = 12;
let paddleX = 200;
let paddleY = 295;
let leftPressed = false;
let rightPressed = false;

// ----- The ball -----
let ballX = 240;
let ballY = 260;
let ballDX = 3;
let ballDY = -3;
let ballRadius = 7;

let score = 0;

document.addEventListener("keydown", function (event) {
  if (event.key === "ArrowLeft") leftPressed = true;
  if (event.key === "ArrowRight") rightPressed = true;
});

document.addEventListener("keyup", function (event) {
  if (event.key === "ArrowLeft") leftPressed = false;
  if (event.key === "ArrowRight") rightPressed = false;
});

function resetBall() {
  ballX = 240;
  ballY = 260;
  ballDX = 3;
  ballDY = -3;
}

function drawBricks() {
  for (let i = 0; i < bricks.length; i++) {
    let b = bricks[i];
    if (b.alive) {
      ctx.fillStyle = b.colour;
      ctx.fillRect(b.x, b.y, brickWidth, brickHeight);
    }
  }
}

function draw() {
  // Clear the screen
  ctx.fillStyle = "black";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Move the paddle (but not off the screen)
  if (leftPressed && paddleX > 0) paddleX -= 7;
  if (rightPressed && paddleX + paddleWidth < canvas.width) paddleX += 7;

  // Move the ball
  ballX += ballDX;
  ballY += ballDY;

  // Bounce off the side walls and the ceiling
  if (ballX - ballRadius < 0 || ballX + ballRadius > canvas.width) {
    ballDX = -ballDX;
  }
  if (ballY - ballRadius < 0) {
    ballDY = -ballDY;
  }

  // Bounce off the paddle
  if (ballY + ballRadius > paddleY &&
      ballY - ballRadius < paddleY + paddleHeight &&
      ballX > paddleX &&
      ballX < paddleX + paddleWidth &&
      ballDY > 0) {
    ballDY = -ballDY;
  }

  // TODO: check every brick to see if the ball hit it

  // The ball fell off the bottom
  if (ballY - ballRadius > canvas.height) {
    resetBall();
  }

  // Draw everything
  drawBricks();

  ctx.fillStyle = "white";
  ctx.fillRect(paddleX, paddleY, paddleWidth, paddleHeight);

  ctx.beginPath();
  ctx.arc(ballX, ballY, ballRadius, 0, Math.PI * 2);
  ctx.fill();

  ctx.font = "18px Arial";
  ctx.fillText("Score: " + score, 10, 25);

  requestAnimationFrame(draw);
}

draw();
`),
      solution: code(`
// ===== BLAST-A-BRICK =====

// ----- The brick wall -----
let rows = 5;
let columns = 8;
let brickWidth = 50;
let brickHeight = 18;
let gap = 8;
let bricks = [];

for (let row = 0; row < rows; row++) {
  for (let col = 0; col < columns; col++) {
    bricks.push({
      x: 12 + col * (brickWidth + gap),
      y: 40 + row * (brickHeight + gap),
      alive: true,
      colour: "hsl(" + row * 50 + ", 80%, 55%)"
    });
  }
}

// ----- The paddle -----
let paddleWidth = 80;
let paddleHeight = 12;
let paddleX = 200;
let paddleY = 295;
let leftPressed = false;
let rightPressed = false;

// ----- The ball -----
let ballX = 240;
let ballY = 260;
let ballDX = 3;
let ballDY = -3;
let ballRadius = 7;

let score = 0;
let lives = 3;

document.addEventListener("keydown", function (event) {
  if (event.key === "ArrowLeft") leftPressed = true;
  if (event.key === "ArrowRight") rightPressed = true;
});

document.addEventListener("keyup", function (event) {
  if (event.key === "ArrowLeft") leftPressed = false;
  if (event.key === "ArrowRight") rightPressed = false;
});

function resetBall() {
  ballX = 240;
  ballY = 260;
  ballDX = 3;
  ballDY = -3;
}

function drawBricks() {
  for (let i = 0; i < bricks.length; i++) {
    let b = bricks[i];
    if (b.alive) {
      ctx.fillStyle = b.colour;
      ctx.fillRect(b.x, b.y, brickWidth, brickHeight);
    }
  }
}

function showMessage(text) {
  ctx.fillStyle = "white";
  ctx.textAlign = "center";
  ctx.font = "48px Arial";
  ctx.fillText(text, canvas.width / 2, 200);
  ctx.font = "18px Arial";
  ctx.fillText("Press Run to play again", canvas.width / 2, 235);
}

function draw() {
  ctx.fillStyle = "black";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  if (leftPressed && paddleX > 0) paddleX -= 7;
  if (rightPressed && paddleX + paddleWidth < canvas.width) paddleX += 7;

  ballX += ballDX;
  ballY += ballDY;

  if (ballX - ballRadius < 0 || ballX + ballRadius > canvas.width) {
    ballDX = -ballDX;
  }
  if (ballY - ballRadius < 0) {
    ballDY = -ballDY;
  }

  // Bounce off the paddle. Hitting near the ends sends the ball off at an angle.
  if (ballY + ballRadius > paddleY &&
      ballY - ballRadius < paddleY + paddleHeight &&
      ballX > paddleX &&
      ballX < paddleX + paddleWidth &&
      ballDY > 0) {
    ballDY = -ballDY;
    ballDX = (ballX - (paddleX + paddleWidth / 2)) * 0.12;
  }

  // Smash bricks
  for (let i = 0; i < bricks.length; i++) {
    let b = bricks[i];
    if (b.alive &&
        ballX + ballRadius > b.x &&
        ballX - ballRadius < b.x + brickWidth &&
        ballY + ballRadius > b.y &&
        ballY - ballRadius < b.y + brickHeight) {
      b.alive = false;
      ballDY = -ballDY;
      score += 10;
      break;
    }
  }

  // Fell off the bottom: lose a life
  if (ballY - ballRadius > canvas.height) {
    lives--;
    if (lives > 0) {
      resetBall();
    }
  }

  drawBricks();

  ctx.fillStyle = "white";
  ctx.fillRect(paddleX, paddleY, paddleWidth, paddleHeight);

  ctx.beginPath();
  ctx.arc(ballX, ballY, ballRadius, 0, Math.PI * 2);
  ctx.fill();

  ctx.font = "18px Arial";
  ctx.textAlign = "left";
  ctx.fillText("Score: " + score, 10, 25);
  ctx.textAlign = "right";
  ctx.fillText("Lives: " + lives, canvas.width - 10, 25);

  if (lives === 0) {
    showMessage("GAME OVER");
    return;
  }
  if (score === bricks.length * 10) {
    showMessage("YOU WIN!");
    return;
  }

  requestAnimationFrame(draw);
}

draw();
`),
    },

    // ------------------------------------------------------------------
    {
      id: "yourgame",
      section: OWN,
      title: "Make your own game",
      intro: `
<p>You've built two classic video games. That makes you a <b>game developer</b>! Now it's time to invent your own.</p>
<p>Here's a tiny game to start from: <b>Coin Catcher</b>. Move with the arrow keys and grab the gold coins. Change it, add to it, or delete it all and make something completely new.</p>
<h3>Game ideas</h3>
<ul>
  <li><b>Coin Catcher+</b>: add a timer, an enemy that chases you, or super-coins worth more points.</li>
  <li><b>Dodge!</b>: things fall from the top of the screen (like the ball in lesson 10). Move left and right to avoid them.</li>
  <li><b>Flappy</b>: use gravity from lesson 11. Press space to flap (<code>dy = -6</code>) and fly through gaps in the walls.</li>
  <li><b>Space Invaders</b>: use the brick wall from lesson 16 as aliens that slide side to side, plus a ship that shoots.</li>
  <li><b>Snake</b>: a harder one! Keep the snake's body in a list of squares.</li>
</ul>
<div class="tip"><b>The secret of real game developers:</b> build your game one tiny step at a time. Get one thing working, press Run, and only then add the next thing.</div>
<p>Your code saves automatically, so you can come back to it any time.</p>`,
      missions: [
        "Play Coin Catcher and collect some coins.",
        "Change the player's colour, size and speed.",
        "Stop the player going off the edges of the screen.",
        "Add a 30-second timer, and show <i>\"Time's up!\"</i> at the end. (Hint: there are 60 frames every second.)",
        "Add an enemy that slowly chases you. If it catches you, it's game over!",
        "<b>Bonus:</b> invent your own game! Pick one of the ideas above, or make up something new.",
      ],
      hint: `
<p><b>Timer:</b> count the frames. 60 frames = 1 second.</p>
${pre(`
let frames = 0;        // at the top

// inside draw():
frames++;
let secondsLeft = 30 - Math.floor(frames / 60);`)}
<p><b>Enemy:</b> make an object just like <code>coin</code>. Each frame, move it a little towards the player:</p>
${pre(`
if (enemy.x < player.x) enemy.x += 1.5;
if (enemy.x > player.x) enemy.x -= 1.5;
// ...and the same for y`)}
<p>Use <code>touching(player, enemy)</code> to check if it caught you.</p>`,
      code: code(`
// ===== COIN CATCHER =====
// A tiny game to build on. Arrow keys move the player.

let player = { x: 220, y: 140, size: 30, speed: 4 };
let coin = { x: 100, y: 100, size: 16 };
let score = 0;
let keys = {};

// Remember which keys are being held down
document.addEventListener("keydown", function (event) {
  keys[event.key] = true;
});
document.addEventListener("keyup", function (event) {
  keys[event.key] = false;
});

// Put the coin somewhere random
function moveCoin() {
  coin.x = Math.random() * (canvas.width - coin.size);
  coin.y = Math.random() * (canvas.height - coin.size);
}

// Are two things touching? (They need x, y and size.)
function touching(a, b) {
  return a.x < b.x + b.size &&
         a.x + a.size > b.x &&
         a.y < b.y + b.size &&
         a.y + a.size > b.y;
}

function draw() {
  ctx.fillStyle = "#123";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Move the player
  if (keys["ArrowLeft"]) player.x -= player.speed;
  if (keys["ArrowRight"]) player.x += player.speed;
  if (keys["ArrowUp"]) player.y -= player.speed;
  if (keys["ArrowDown"]) player.y += player.speed;

  // Got the coin?
  if (touching(player, coin)) {
    score++;
    moveCoin();
  }

  // Draw the coin
  ctx.fillStyle = "gold";
  ctx.beginPath();
  ctx.arc(coin.x + coin.size / 2, coin.y + coin.size / 2, coin.size / 2, 0, Math.PI * 2);
  ctx.fill();

  // Draw the player
  ctx.fillStyle = "deepskyblue";
  ctx.fillRect(player.x, player.y, player.size, player.size);

  // Draw the score
  ctx.fillStyle = "white";
  ctx.font = "20px Arial";
  ctx.fillText("Score: " + score, 10, 25);

  requestAnimationFrame(draw);
}

moveCoin();
draw();
`),
      solution: code(`
// ===== COIN CATCHER: with a timer and an enemy =====

let player = { x: 220, y: 140, size: 30, speed: 4 };
let coin = { x: 100, y: 100, size: 16 };
let enemy = { x: 0, y: 0, size: 26, speed: 1.5 };
let score = 0;
let frames = 0;
let keys = {};

document.addEventListener("keydown", function (event) {
  keys[event.key] = true;
});
document.addEventListener("keyup", function (event) {
  keys[event.key] = false;
});

function moveCoin() {
  coin.x = Math.random() * (canvas.width - coin.size);
  coin.y = Math.random() * (canvas.height - coin.size);
}

function touching(a, b) {
  return a.x < b.x + b.size &&
         a.x + a.size > b.x &&
         a.y < b.y + b.size &&
         a.y + a.size > b.y;
}

function showMessage(text) {
  ctx.fillStyle = "white";
  ctx.textAlign = "center";
  ctx.font = "36px Arial";
  ctx.fillText(text, canvas.width / 2, 160);
  ctx.font = "18px Arial";
  ctx.fillText("Press Run to play again", canvas.width / 2, 195);
}

function draw() {
  ctx.fillStyle = "#123";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Move the player
  if (keys["ArrowLeft"]) player.x -= player.speed;
  if (keys["ArrowRight"]) player.x += player.speed;
  if (keys["ArrowUp"]) player.y -= player.speed;
  if (keys["ArrowDown"]) player.y += player.speed;

  // Stay on the screen
  if (player.x < 0) player.x = 0;
  if (player.y < 0) player.y = 0;
  if (player.x + player.size > canvas.width) player.x = canvas.width - player.size;
  if (player.y + player.size > canvas.height) player.y = canvas.height - player.size;

  // The enemy chases the player
  if (enemy.x < player.x) enemy.x += enemy.speed;
  if (enemy.x > player.x) enemy.x -= enemy.speed;
  if (enemy.y < player.y) enemy.y += enemy.speed;
  if (enemy.y > player.y) enemy.y -= enemy.speed;

  // Got the coin? The enemy gets a bit faster!
  if (touching(player, coin)) {
    score++;
    enemy.speed += 0.1;
    moveCoin();
  }

  // Timer: 60 frames every second
  frames++;
  let secondsLeft = 30 - Math.floor(frames / 60);

  // Draw
  ctx.fillStyle = "gold";
  ctx.beginPath();
  ctx.arc(coin.x + coin.size / 2, coin.y + coin.size / 2, coin.size / 2, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "crimson";
  ctx.fillRect(enemy.x, enemy.y, enemy.size, enemy.size);

  ctx.fillStyle = "deepskyblue";
  ctx.fillRect(player.x, player.y, player.size, player.size);

  ctx.fillStyle = "white";
  ctx.font = "20px Arial";
  ctx.textAlign = "left";
  ctx.fillText("Score: " + score, 10, 25);
  ctx.textAlign = "right";
  ctx.fillText("Time: " + secondsLeft, canvas.width - 10, 25);

  if (touching(player, enemy)) {
    showMessage("Caught! You got " + score);
    return;
  }
  if (secondsLeft <= 0) {
    showMessage("Time's up! You got " + score);
    return;
  }

  requestAnimationFrame(draw);
}

moveCoin();
draw();
`),
    },
  ];
})();
