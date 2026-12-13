// VB Lab lessons. Same path as Code Lab, written in a VB.NET subset
// that runs in the browser (see transpile.js).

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
    {
      id: "hello",
      section: BASICS,
      title: "Hello, computer!",
      intro: `
<p>Welcome to VB Lab! You'll learn <b>VB.NET</b> (Visual Basic) by making games in the browser. Here's how it works:</p>
<ul>
  <li><b>This side</b> explains things and gives you missions.</li>
  <li><b>The middle</b> is where you type your code.</li>
  <li><b>The right side</b> shows what your code does: a <b>game screen</b> on top, and a <b>console</b> underneath.</li>
</ul>
<p>Press the green <b>Run</b> button (or <kbd>Ctrl</kbd> + <kbd>Enter</kbd>). You can always press <b>Start over</b>.</p>
<p>This lab runs a friendly <b>subset</b> of VB.NET (enough for these games). Real VB.NET in Visual Studio can do even more.</p>
<h3>Making the computer talk</h3>
<p><code>Console.WriteLine( )</code> writes a message in the console.</p>
${pre(`Console.WriteLine("I am a coder!")`)}
<p>Words need <b>quote marks</b>. Programmers call that a <b>String</b>. Numbers don't need quotes, and the computer can do maths: <code>+</code> <code>-</code> <code>*</code> <code>/</code>.</p>
<div class="tip"><b>Comments:</b> lines that start with <code>'</code> are notes for humans. VB skips them.</div>`,
      missions: [
        "Click <b>Run</b> and find the messages in the console.",
        "Change <code>\"Hello, world!\"</code> so it says hello to <i>you</i>.",
        "Add a new line that prints your favourite food.",
        "Try <code>Console.WriteLine(7 * 6)</code> with no quotes. What does it print?",
        "Now try <code>Console.WriteLine(\"7 * 6\")</code> <i>with</i> quotes. Why is it different?",
      ],
      hint: `
${pre(`
Console.WriteLine("Hello, my name is Alex!")
Console.WriteLine("My favourite food is pizza")`)}
<p>Spelling matters, but in VB.NET <b>capital letters don't</b>: <code>console.writeline</code> works too.</p>`,
      code: code(`
' This is a comment. The computer skips it!

Console.WriteLine("Hello, world!")
Console.WriteLine(2 + 2)
`),
      solution: code(`
Console.WriteLine("Hello, my name is Alex!")
Console.WriteLine("My favourite food is pizza")
Console.WriteLine(7 * 6)
Console.WriteLine("7 * 6")
`),
    },

    {
      id: "variables",
      section: BASICS,
      title: "Variables: boxes for stuff",
      intro: `
<p>Games need to remember things: your score, lives, where the player is. For that we use <b>variables</b>.</p>
<p>In VB.NET you make a box with <code>Dim</code> (short for dimension):</p>
${pre(`Dim score As Integer = 0`)}
<p>Read it as: <i>"Make a box called score, it holds a whole number, put 0 in it."</i></p>
<p>You can skip the type if you like: <code>Dim score = 0</code>.</p>
<div class="tip">In VB, <code>=</code> means <b>put into the box</b> when it's a statement, and <b>equals</b> when it's a question in an If.</div>
<h3>Changing what's in the box</h3>
${pre(`score = score + 10`)}
<p>You only write <code>Dim</code> the <b>first</b> time.</p>
<h3>Sticking strings together</h3>
<p>Use <code>&amp;</code> (not <code>+</code>) to join words: <code>"Hi " &amp; name</code>.</p>`,
      missions: [
        "Run the code and read the console.",
        "Change <code>name</code> to your own name and run it again.",
        "Make <code>Dim nextYear = age + 1</code> and print <i>\"Next year you will be ...\"</i> using <code>&amp;</code>.",
        "Add 50 more points to <code>score</code> and print the score again.",
        "Make a variable for your favourite animal and print a sentence about it.",
      ],
      hint: `
${pre(`
Dim nextYear = age + 1
Console.WriteLine("Next year you will be " & nextYear)

score = score + 50
Console.WriteLine("Score: " & score)`)}
<p>Leave a space inside <code>"be "</code> or you'll get <i>be12</i>.</p>`,
      code: code(`
Dim name As String = "Sam"
Dim age As Integer = 11

Console.WriteLine("Hi " & name & "!")
Console.WriteLine("You are " & age & " years old.")

Dim score As Integer = 0
Console.WriteLine("Score: " & score)

score = score + 10
Console.WriteLine("Score: " & score)
`),
      solution: code(`
Dim name As String = "Alex"
Dim age As Integer = 11

Console.WriteLine("Hi " & name & "!")
Console.WriteLine("You are " & age & " years old.")

Dim nextYear = age + 1
Console.WriteLine("Next year you will be " & nextYear)

Dim score As Integer = 0
Console.WriteLine("Score: " & score)

score = score + 10
Console.WriteLine("Score: " & score)

score = score + 50
Console.WriteLine("Score: " & score)

Dim animal As String = "red panda"
Console.WriteLine("My favourite animal is the " & animal)
`),
    },

    {
      id: "if",
      section: BASICS,
      title: "Making decisions with If",
      intro: `
<p>Games are full of decisions: did you hit the wall? Are lives at 0? VB uses <code>If ... Then ... End If</code>.</p>
${pre(`
If lives = 0 Then
    Console.WriteLine("Game over")
End If`)}
<p>In VB you compare with <code>=</code> (not <code>===</code> like JavaScript). Other questions: <code>&lt;</code> <code>&gt;</code> <code>&lt;=</code> <code>&gt;=</code> <code>&lt;&gt;</code> (not equal).</p>
<p><code>ElseIf</code> and <code>Else</code> add extra branches. VB checks them in order and runs the <b>first</b> one that's true.</p>
<div class="tip">One-line If is allowed: <code>If leftPressed Then x = x - 5</code></div>`,
      missions: [
        "Run it. Change <code>score</code> to 12, then to 3, and run each time.",
        "Add an <code>ElseIf score = 10 Then</code> branch that prints <i>\"Exactly 10!\"</i>",
        "Make a <code>temperature</code> variable. If it's over 25 print <i>\"Hot\"</i>, else print <i>\"Not hot\"</i>.",
        "Use <code>AndAlso</code> so you only print <i>\"You win!\"</i> when score is at least 10 <b>and</b> lives is more than 0.",
      ],
      hint: `
${pre(`
If score >= 10 AndAlso lives > 0 Then
    Console.WriteLine("You win!")
End If`)}
<p><code>AndAlso</code> means AND. <code>OrElse</code> means OR.</p>`,
      code: code(`
Dim score As Integer = 7
Dim lives As Integer = 3

If score >= 10 Then
    Console.WriteLine("High score!")
ElseIf score >= 5 Then
    Console.WriteLine("Nice try")
Else
    Console.WriteLine("Keep going")
End If

If lives = 0 Then
    Console.WriteLine("Game over")
Else
    Console.WriteLine("Lives left: " & lives)
End If
`),
      solution: code(`
Dim score As Integer = 12
Dim lives As Integer = 3

If score = 10 Then
    Console.WriteLine("Exactly 10!")
ElseIf score >= 10 Then
    Console.WriteLine("High score!")
ElseIf score >= 5 Then
    Console.WriteLine("Nice try")
Else
    Console.WriteLine("Keep going")
End If

Dim temperature As Integer = 28
If temperature > 25 Then
    Console.WriteLine("Hot")
Else
    Console.WriteLine("Not hot")
End If

If score >= 10 AndAlso lives > 0 Then
    Console.WriteLine("You win!")
End If
`),
    },

    {
      id: "loops",
      section: BASICS,
      title: "Loops: again and again",
      intro: `
<p>A <b>For</b> loop counts through numbers:</p>
${pre(`
For i As Integer = 0 To 9
    Console.WriteLine(i)
Next`)}
<p>That prints 0, 1, 2 ... 9. In VB the last number <b>is included</b> (unlike JavaScript's <code>i &lt; 10</code>).</p>
<p>Optional: <code>For i = 0 To 10 Step 2</code> counts 0, 2, 4...</p>
<h3>While</h3>
${pre(`
While lives > 0
    ' keep playing
End While`)}
<p>A While loop keeps going as long as the question is true. It must change something inside, or it never ends!</p>`,
      missions: [
        "Run it. Then change the 5 to 20.",
        "Print the 7 times table: 7, 14, 21 ... 70. (Hint: <code>For n = 1 To 10</code> and print <code>n * 7</code>.)",
        "Use <code>Step 2</code> to print the even numbers from 0 to 20.",
        "A countdown: <code>For n = 10 To 1 Step -1</code> then print <i>\"Lift off!\"</i>",
      ],
      hint: `
${pre(`
For n As Integer = 1 To 10
    Console.WriteLine(n * 7)
Next`)}`,
      code: code(`
For i As Integer = 1 To 5
    Console.WriteLine("Hello " & i)
Next
`),
      solution: code(`
For i As Integer = 1 To 20
    Console.WriteLine("Hello " & i)
Next

For n As Integer = 1 To 10
    Console.WriteLine(n * 7)
Next

For n As Integer = 0 To 20 Step 2
    Console.WriteLine(n)
Next

For n As Integer = 10 To 1 Step -1
    Console.WriteLine(n)
Next
Console.WriteLine("Lift off!")
`),
    },

    {
      id: "functions",
      section: BASICS,
      title: "Functions: your own commands",
      intro: `
<p>A <b>Function</b> is a command you invent. It can take inputs and <code>Return</code> an answer.</p>
${pre(`
Function DoubleIt(number As Integer) As Integer
    Return number * 2
End Function

Console.WriteLine(DoubleIt(7))   ' 14`)}
<p>A <b>Sub</b> (subroutine) is a command that <b>does</b> something but doesn't return a value: drawing, printing, moving a paddle.</p>
${pre(`
Sub Cheer(team As String)
    Console.WriteLine("Go " & team & "!")
End Sub`)}
<p>Every Function needs <code>End Function</code>. Every Sub needs <code>End Sub</code>.</p>`,
      missions: [
        "Run it. Call <code>SayHello</code> with your name.",
        "Write <code>Function Triple(number As Integer) As Integer</code> that returns number times 3, and print <code>Triple(5)</code>.",
        "Write a Sub <code>Cheer(team As String)</code> and call it with your favourite team.",
        "Write <code>Function Area(width, height)</code> that returns width times height. Print the area of a 4 by 5 rectangle.",
      ],
      hint: `
${pre(`
Function Triple(number As Integer) As Integer
    Return number * 3
End Function`)}`,
      code: code(`
Sub SayHello(person As String)
    Console.WriteLine("Hello, " & person & "!")
End Sub

Function DoubleIt(number As Integer) As Integer
    Return number * 2
End Function

SayHello("Sam")
Console.WriteLine(DoubleIt(7))
`),
      solution: code(`
Sub SayHello(person As String)
    Console.WriteLine("Hello, " & person & "!")
End Sub

Function DoubleIt(number As Integer) As Integer
    Return number * 2
End Function

Function Triple(number As Integer) As Integer
    Return number * 3
End Function

Sub Cheer(team As String)
    Console.WriteLine("Go " & team & "!")
End Sub

Function Area(width As Integer, height As Integer) As Integer
    Return width * height
End Function

SayHello("Alex")
Console.WriteLine(DoubleIt(7))
Console.WriteLine(Triple(5))
Cheer("City")
Console.WriteLine(Area(4, 5))
`),
    },

    {
      id: "canvas",
      section: DRAWING,
      title: "Your first drawing",
      intro: `
<p>Time to draw! VB Lab gives you a paintbrush called <code>g</code> (like <code>Graphics</code> in Windows Forms) and a <b>canvas</b> 480 wide and 320 tall.</p>
${coordinateDiagram}
<div class="warn">On the canvas, y goes <b>down</b>. 0 is the top.</div>
${pre(`g.FillRectangle("red", 120, 85, 60, 36)    ' colour, x, y, width, height`)}
<p>Colours can be names like <code>"red"</code>, <code>"gold"</code>, <code>"lime"</code>, or codes like <code>"#ff8800"</code>.</p>
<div class="tip">Later drawings go <b>on top</b>. Paint the background first.</div>`,
      missions: [
        "Run it. Which number moves the red box across? Which one moves it down?",
        "Make the blue square twice as big.",
        "Draw a green rectangle in the bottom-right corner.",
        "Paint the whole background with <code>g.FillRectangle(\"skyblue\", 0, 0, 480, 320)</code> first. Why first?",
        "Draw a house: walls, a door and two windows.",
        "<b>Bonus:</b> peek at the answer for a triangle roof.",
      ],
      hint: `
${pre(`g.FillRectangle("green", 370, 260, 100, 50)`)}
<p>If you draw the background last, it covers everything else.</p>`,
      code: code(`
g.FillRectangle("red", 50, 40, 100, 60)
g.FillRectangle("dodgerblue", 200, 120, 80, 80)
`),
      solution: code(`
g.FillRectangle("skyblue", 0, 0, 480, 320)
g.FillRectangle("green", 0, 250, 480, 70)
g.FillRectangle("peru", 160, 130, 160, 120)
g.FillRectangle("saddlebrown", 220, 190, 40, 60)
g.FillRectangle("lightyellow", 175, 150, 35, 35)
g.FillRectangle("lightyellow", 270, 150, 35, 35)
g.FillTriangle("firebrick", 150, 130, 240, 70, 330, 130)
`),
    },

    {
      id: "circles",
      section: DRAWING,
      title: "Circles, colours and words",
      intro: `
<p>A circle needs a colour, the <b>middle</b> (x, y) and a <b>radius</b>:</p>
${pre(`g.FillCircle("gold", 240, 160, 50)`)}
<h3>Writing words</h3>
${pre(`g.DrawText("Hello!", "white", 180, 280)`)}
<p>Optional extra number: font size, <code>g.DrawText("Hi", "white", 10, 30, 40)</code>.</p>
<h3>Arcs (smiles)</h3>
${pre(`g.DrawArc("black", 240, 155, 45, 0, Math.PI, 6)`)}
<p><code>Math.PI</code> is half way round a circle. The last number is how thick the line is.</p>`,
      missions: [
        "Move the circle to the top-left and make it smaller. Then put it back.",
        "Turn it into a smiley: add two small black circles for eyes.",
        "Add a smile with <code>g.DrawArc</code>.",
        "Change the words to your name, in a big font.",
        "<b>Bonus:</b> draw a snowman: three white circles, getting smaller.",
      ],
      hint: `
${pre(`
g.FillCircle("black", 210, 125, 10)
g.FillCircle("black", 270, 125, 10)
g.DrawArc("black", 240, 155, 45, 0, Math.PI, 6)`)}`,
      code: code(`
g.FillRectangle("midnightblue", 0, 0, 480, 320)
g.FillCircle("gold", 240, 150, 80)
g.DrawText("Hello!", "white", 200, 290)
`),
      solution: code(`
g.FillRectangle("midnightblue", 0, 0, 480, 320)
g.FillCircle("gold", 240, 150, 80)
g.FillCircle("black", 210, 125, 10)
g.FillCircle("black", 270, 125, 10)
g.DrawArc("black", 240, 155, 45, 0, Math.PI, 6)
g.DrawText("Alex", "white", 200, 295, 40)
`),
    },

    {
      id: "patterns",
      section: DRAWING,
      title: "Patterns with loops",
      intro: `
<p>Rows of bricks are a job for a loop:</p>
${pre(`
For i As Integer = 0 To 7
    g.FillRectangle("orange", 12 + i * 58, 20, 50, 20)
Next`)}
<p>Each brick starts 58 further along. For lots of rows, put a loop inside a loop.</p>
<p>The rainbow trick: <code>"hsl(" &amp; (row * 50) &amp; ", 80%, 55%)"</code> — the first number is a hue from 0 to 360.</p>
<p>Remainder: <code>Mod</code>. <code>(row + col) Mod 2 = 0</code> is true for every other square.</p>`,
      missions: [
        "Change the 7 to 3, then try 19. What happens to bricks that don't fit?",
        "Add a second row at y = 48.",
        "Use a loop inside a loop for 5 rows. y should be <code>20 + row * 28</code>. The inner loop is columns 0 To 7.",
        "Make each row a different colour with the rainbow trick.",
        "<b>Bonus:</b> a checkerboard with <code>If (row + col) Mod 2 = 0 Then</code>.",
      ],
      hint: `
${pre(`
For row As Integer = 0 To 4
    For col As Integer = 0 To 7
        g.FillRectangle("orange", 12 + col * 58, 20 + row * 28, 50, 20)
    Next
Next`)}`,
      code: code(`
g.Clear("black")

For i As Integer = 0 To 7
    g.FillRectangle("orange", 12 + i * 58, 20, 50, 20)
Next
`),
      solution: code(`
g.Clear("black")

For row As Integer = 0 To 4
    For col As Integer = 0 To 7
        g.FillRectangle("hsl(" & (row * 50) & ", 80%, 55%)", 12 + col * 58, 20 + row * 28, 50, 20)
    Next
Next
`),
    },

    {
      id: "drawfunctions",
      section: DRAWING,
      title: "Drawing with functions",
      intro: `
<p>Put drawing in a <b>Sub</b> so one line draws a whole ball:</p>
${pre(`
Sub DrawBall(x As Integer, y As Integer, colour As String)
    g.FillCircle(colour, x, y, 15)
End Sub

DrawBall(100, 100, "red")`)}
<h3>Random numbers</h3>
<p><code>Rnd()</code> is a number from 0 to 1. <code>Rnd() * 480</code> is anywhere across the screen.</p>`,
      missions: [
        "Draw two more balls in new places and colours.",
        "Add a 4th input <code>size</code> and use it instead of 15.",
        "Write <code>Sub DrawPaddle(x, y)</code> that draws a white rectangle 12 wide and 70 tall. One on the left, one on the right.",
        "Use a loop to draw 10 balls in a line.",
        "<b>Bonus:</b> a loop and <code>Rnd()</code> to draw 50 tiny white stars.",
      ],
      hint: `
${pre(`
Sub DrawPaddle(x As Integer, y As Integer)
    g.FillRectangle("white", x, y, 12, 70)
End Sub
DrawPaddle(10, 125)
DrawPaddle(458, 125)`)}`,
      code: code(`
g.Clear("black")

Sub DrawBall(x As Integer, y As Integer, colour As String)
    g.FillCircle(colour, x, y, 15)
End Sub

DrawBall(100, 100, "red")
DrawBall(200, 160, "lime")
DrawBall(300, 220, "dodgerblue")
`),
      solution: code(`
g.Clear("black")

Sub DrawBall(x As Integer, y As Integer, colour As String, size As Integer)
    g.FillCircle(colour, x, y, size)
End Sub

Sub DrawPaddle(x As Integer, y As Integer)
    g.FillRectangle("white", x, y, 12, 70)
End Sub

For i As Integer = 1 To 50
    DrawBall(Rnd() * 480, Rnd() * 320, "white", 2)
Next

DrawBall(100, 100, "red", 15)
DrawBall(200, 160, "lime", 25)
DrawBall(300, 220, "dodgerblue", 10)

For i As Integer = 0 To 9
    DrawBall(30 + i * 45, 290, "gold", 12)
Next

DrawPaddle(10, 125)
DrawPaddle(458, 125)
`),
    },

    {
      id: "animation",
      section: MOVING,
      title: "Animation: the game loop",
      intro: `
<p>About <b>60 times a second</b> a game clears, draws, moves, and does it again. That's the <b>game loop</b>.</p>
${pre(`
Sub Draw()
    g.Clear("black")
    ' move and draw...
    NextFrame(AddressOf Draw)
End Sub
Draw()`)}
<p><code>NextFrame(AddressOf Draw)</code> means <i>"run Draw again when you're ready for the next picture."</i> <code>AddressOf</code> points at the Sub, like in real VB.NET.</p>
<p>Each frame, add a little to <code>x</code> and the ball slides across.</p>`,
      missions: [
        "Run it. Then make the ball faster.",
        "Make it move down as well, using a <code>y</code> variable.",
        "When it goes off the right, put it back at x = 0.",
        "<b>Bonus:</b> change colour as it moves, using <code>\"hsl(\" &amp; x &amp; \", 80%, 60%)\"</code>.",
      ],
      hint: `
${pre(`
If x > Canvas.Width Then
    x = 0
End If`)}`,
      code: code(`
Dim x As Integer = 0

Sub Draw()
    g.Clear("black")
    g.FillCircle("lime", x, 80, 20)
    x = x + 3
    NextFrame(AddressOf Draw)
End Sub

Draw()
`),
      solution: code(`
Dim x As Integer = 0
Dim y As Integer = 80

Sub Draw()
    g.Clear("black")
    g.FillCircle("hsl(" & x & ", 80%, 60%)", x, y, 20)
    x = x + 6
    y = y + 1
    If x > Canvas.Width Then
        x = 0
    End If
    NextFrame(AddressOf Draw)
End Sub

Draw()
`),
    },

    {
      id: "bounce",
      section: MOVING,
      title: "The bouncing ball",
      intro: `
<p><code>dx</code> is how far the ball moves across each frame. <code>dy</code> is how far down. To bounce, flip the sign:</p>
${pre(`dx = -dx`)}
<p>The ball's x is its middle, so the right edge is <code>x + radius</code>.</p>
${pre(`
If x + radius > Canvas.Width OrElse x - radius < 0 Then
    dx = -dx
End If`)}
<p><code>OrElse</code> means OR.</p>`,
      missions: [
        "Run it. It bounces off the sides but escapes top and bottom!",
        "Find the TODO and bounce off the top and bottom. Use <code>y</code>, <code>dy</code> and <code>Canvas.Height</code>.",
        "Make it faster.",
        "Change colour on bounce: <code>colour = \"hsl(\" &amp; (Rnd() * 360) &amp; \", 100%, 60%)\"</code>",
        "<b>Bonus:</b> gravity! <code>dy = dy + 0.3</code> each frame.",
      ],
      hint: `
${pre(`
If y + radius > Canvas.Height OrElse y - radius < 0 Then
    dy = -dy
End If`)}`,
      code: code(`
Dim x = 240
Dim y = 160
Dim dx = 3
Dim dy = 2
Dim radius = 15
Dim colour = "gold"

Sub Draw()
    g.Clear("black")
    g.FillCircle(colour, x, y, radius)

    x = x + dx
    y = y + dy

    If x + radius > Canvas.Width OrElse x - radius < 0 Then
        dx = -dx
    End If

    ' TODO: bounce off the top and bottom walls!

    NextFrame(AddressOf Draw)
End Sub

Draw()
`),
      solution: code(`
Dim x = 240
Dim y = 160
Dim dx = 4
Dim dy = 3
Dim radius = 15
Dim colour = "gold"

Sub Draw()
    g.Clear("black")
    g.FillCircle(colour, x, y, radius)

    x = x + dx
    y = y + dy

    If x + radius > Canvas.Width OrElse x - radius < 0 Then
        dx = -dx
        colour = "hsl(" & (Rnd() * 360) & ", 100%, 60%)"
    End If

    If y + radius > Canvas.Height OrElse y - radius < 0 Then
        dy = -dy
        colour = "hsl(" & (Rnd() * 360) & ", 100%, 60%)"
    End If

    NextFrame(AddressOf Draw)
End Sub

Draw()
`),
    },

    {
      id: "keyboard",
      section: MOVING,
      title: "Keyboard controls",
      intro: `
<p>Write a Sub called <code>OnKeyDown</code> and VB Lab calls it whenever a key goes down. <code>OnKeyUp</code> when it comes up.</p>
${pre(`
Sub OnKeyDown(key As String)
    If key = "ArrowLeft" Then leftPressed = True
End Sub`)}
<p>In the game loop, if <code>leftPressed</code> is True, move a bit.</p>
<p>You can also write <code>If Keys("ArrowLeft") Then</code> inside <code>Draw</code>.</p>
<div class="tip">Click the game screen so it hears the keyboard. A yellow border means it's listening.</div>`,
      missions: [
        "Run it and move the paddle with left and right arrows.",
        "Stop the paddle going off the left and right edges.",
        "Make it faster.",
        "Move up and down too, with <code>paddleY</code> and ArrowUp / ArrowDown.",
        "<b>Bonus:</b> <code>Console.WriteLine(key)</code> inside OnKeyDown to learn other key names.",
      ],
      hint: `
${pre(`
If paddleX < 0 Then paddleX = 0
If paddleX + 80 > Canvas.Width Then paddleX = Canvas.Width - 80`)}`,
      code: code(`
Dim paddleX = 200
Dim leftPressed As Boolean = False
Dim rightPressed As Boolean = False

Sub OnKeyDown(key As String)
    If key = "ArrowLeft" Then leftPressed = True
    If key = "ArrowRight" Then rightPressed = True
End Sub

Sub OnKeyUp(key As String)
    If key = "ArrowLeft" Then leftPressed = False
    If key = "ArrowRight" Then rightPressed = False
End Sub

Sub Draw()
    g.Clear("black")
    If leftPressed Then paddleX = paddleX - 5
    If rightPressed Then paddleX = paddleX + 5
    g.FillRectangle("white", paddleX, 290, 80, 12)
    NextFrame(AddressOf Draw)
End Sub

Draw()
`),
      solution: code(`
Dim paddleX = 200
Dim paddleY = 290
Dim leftPressed As Boolean = False
Dim rightPressed As Boolean = False
Dim upPressed As Boolean = False
Dim downPressed As Boolean = False

Sub OnKeyDown(key As String)
    Console.WriteLine(key)
    If key = "ArrowLeft" Then leftPressed = True
    If key = "ArrowRight" Then rightPressed = True
    If key = "ArrowUp" Then upPressed = True
    If key = "ArrowDown" Then downPressed = True
End Sub

Sub OnKeyUp(key As String)
    If key = "ArrowLeft" Then leftPressed = False
    If key = "ArrowRight" Then rightPressed = False
    If key = "ArrowUp" Then upPressed = False
    If key = "ArrowDown" Then downPressed = False
End Sub

Sub Draw()
    g.Clear("black")
    If leftPressed Then paddleX = paddleX - 8
    If rightPressed Then paddleX = paddleX + 8
    If upPressed Then paddleY = paddleY - 8
    If downPressed Then paddleY = paddleY + 8
    If paddleX < 0 Then paddleX = 0
    If paddleX + 80 > Canvas.Width Then paddleX = Canvas.Width - 80
    If paddleY < 0 Then paddleY = 0
    If paddleY + 12 > Canvas.Height Then paddleY = Canvas.Height - 12
    g.FillRectangle("white", paddleX, paddleY, 80, 12)
    NextFrame(AddressOf Draw)
End Sub

Draw()
`),
    },

    {
      id: "pong1",
      section: PONG,
      title: "Pong, part 1: paddle and ball",
      intro: `
<p><b>Pong</b> (1972): don't let the ball past your paddle. Up and Down arrows.</p>
<p>Two rectangles overlap when <b>all four</b> edges overlap. In VB, <code>AndAlso</code> means AND.</p>
<table class="ops">
  <tr><td><code>x += 5</code></td><td>same as <code>x = x + 5</code></td></tr>
</table>`,
      missions: [
        "Run it. The ball goes through the paddle!",
        "Find the TODO and bounce off the paddle. Look at the hint.",
        "Stop the paddle going off the top and bottom.",
        "Add a <code>hits</code> variable, add 1 on each hit, and <code>g.DrawText</code> it.",
        "<b>Bonus:</b> make the ball a little faster every hit.",
      ],
      hint: `
${pre(`
If ballX < paddleX + paddleWidth AndAlso
   ballX + ballSize > paddleX AndAlso
   ballY + ballSize > paddleY AndAlso
   ballY < paddleY + paddleHeight AndAlso
   ballDX < 0 Then
    ballDX = -ballDX
End If`)}`,
      code: code(`
Dim paddleX = 10
Dim paddleY = 125
Dim paddleWidth = 12
Dim paddleHeight = 70
Dim upPressed As Boolean = False
Dim downPressed As Boolean = False

Dim ballX = 240
Dim ballY = 160
Dim ballDX = 4
Dim ballDY = 3
Dim ballSize = 10

Sub OnKeyDown(key As String)
    If key = "ArrowUp" Then upPressed = True
    If key = "ArrowDown" Then downPressed = True
End Sub
Sub OnKeyUp(key As String)
    If key = "ArrowUp" Then upPressed = False
    If key = "ArrowDown" Then downPressed = False
End Sub

Sub ResetBall()
    ballX = 240
    ballY = 160
    ballDX = 4
End Sub

Sub Draw()
    g.Clear("black")
    If upPressed Then paddleY -= 6
    If downPressed Then paddleY += 6
    ballX += ballDX
    ballY += ballDY

    If ballY < 0 OrElse ballY + ballSize > Canvas.Height Then
        ballDY = -ballDY
    End If
    If ballX + ballSize > Canvas.Width Then
        ballDX = -ballDX
    End If

    ' TODO: bounce the ball off the paddle!

    If ballX + ballSize < 0 Then
        ResetBall()
    End If

    g.FillRectangle("white", paddleX, paddleY, paddleWidth, paddleHeight)
    g.FillRectangle("white", ballX, ballY, ballSize, ballSize)
    NextFrame(AddressOf Draw)
End Sub

Draw()
`),
      solution: code(`
Dim paddleX = 10
Dim paddleY = 125
Dim paddleWidth = 12
Dim paddleHeight = 70
Dim upPressed As Boolean = False
Dim downPressed As Boolean = False
Dim ballX = 240
Dim ballY = 160
Dim ballDX = 4
Dim ballDY = 3
Dim ballSize = 10
Dim hits = 0

Sub OnKeyDown(key As String)
    If key = "ArrowUp" Then upPressed = True
    If key = "ArrowDown" Then downPressed = True
End Sub
Sub OnKeyUp(key As String)
    If key = "ArrowUp" Then upPressed = False
    If key = "ArrowDown" Then downPressed = False
End Sub

Sub ResetBall()
    ballX = 240
    ballY = 160
    ballDX = 4
    hits = 0
End Sub

Sub Draw()
    g.Clear("black")
    If upPressed Then paddleY -= 6
    If downPressed Then paddleY += 6
    If paddleY < 0 Then paddleY = 0
    If paddleY + paddleHeight > Canvas.Height Then paddleY = Canvas.Height - paddleHeight

    ballX += ballDX
    ballY += ballDY
    If ballY < 0 OrElse ballY + ballSize > Canvas.Height Then ballDY = -ballDY
    If ballX + ballSize > Canvas.Width Then ballDX = -ballDX

    If ballX < paddleX + paddleWidth AndAlso ballX + ballSize > paddleX AndAlso ballY + ballSize > paddleY AndAlso ballY < paddleY + paddleHeight AndAlso ballDX < 0 Then
        ballDX = -ballDX + 0.5
        hits += 1
    End If

    If ballX + ballSize < 0 Then ResetBall()

    g.FillRectangle("white", paddleX, paddleY, paddleWidth, paddleHeight)
    g.FillRectangle("white", ballX, ballY, ballSize, ballSize)
    g.DrawText("Hits: " & hits, "white", 330, 35)
    NextFrame(AddressOf Draw)
End Sub

Draw()
`),
    },

    {
      id: "pong2",
      section: PONG,
      title: "Pong, part 2: two players",
      intro: `
<p>Left player: <kbd>W</kbd> / <kbd>S</kbd>. Right player: arrow keys.</p>
<p>A Function can return True or False so you don't copy the long collision check:</p>
${pre(`
If HitsPaddle(10, leftY) Then
    ' the ball hit the left paddle
End If`)}
<p>If <code>Draw</code> <code>Return</code>s before <code>NextFrame</code>, the game stops. That's how you end it when someone wins.</p>`,
      missions: [
        "Play a game against someone! (Click the game screen first.)",
        "Stop both paddles going off the top and bottom.",
        "When someone gets 5 points, show who won and stop.",
        "Change the colours of the paddles and ball.",
        "<b>Bonus:</b> make the right paddle a computer that follows the ball.",
      ],
      hint: `
${pre(`
If leftScore = 5 OrElse rightScore = 5 Then
    If leftScore = 5 Then
        g.DrawTextCentre("Left player wins!", "white", Canvas.Width / 2, 170, 36)
    Else
        g.DrawTextCentre("Right player wins!", "white", Canvas.Width / 2, 170, 36)
    End If
    Return
End If`)}`,
      code: code(`
Dim paddleWidth = 12
Dim paddleHeight = 70
Dim leftY = 125
Dim rightY = 125
Dim leftScore = 0
Dim rightScore = 0
Dim ballX = 235
Dim ballY = 155
Dim ballDX = 4
Dim ballDY = 3
Dim ballSize = 10

Sub OnKeyDown(key As String)
    If key = "w" OrElse key = "W" Then wPressed = True
    If key = "s" OrElse key = "S" Then sPressed = True
    If key = "ArrowUp" Then upPressed = True
    If key = "ArrowDown" Then downPressed = True
End Sub
Sub OnKeyUp(key As String)
    If key = "w" OrElse key = "W" Then wPressed = False
    If key = "s" OrElse key = "S" Then sPressed = False
    If key = "ArrowUp" Then upPressed = False
    If key = "ArrowDown" Then downPressed = False
End Sub

Dim wPressed As Boolean = False
Dim sPressed As Boolean = False
Dim upPressed As Boolean = False
Dim downPressed As Boolean = False

Sub ResetBall(direction As Integer)
    ballX = 235
    ballY = 155
    ballDX = 4 * direction
    If Rnd() < 0.5 Then ballDY = 3 Else ballDY = -3
End Sub

Function HitsPaddle(x As Integer, y As Integer) As Boolean
    Return ballX < x + paddleWidth AndAlso ballX + ballSize > x AndAlso ballY < y + paddleHeight AndAlso ballY + ballSize > y
End Function

Sub Draw()
    g.Clear("black")
    If wPressed Then leftY -= 6
    If sPressed Then leftY += 6
    If upPressed Then rightY -= 6
    If downPressed Then rightY += 6

    ballX += ballDX
    ballY += ballDY
    If ballY < 0 OrElse ballY + ballSize > Canvas.Height Then ballDY = -ballDY

    If HitsPaddle(10, leftY) AndAlso ballDX < 0 Then ballDX = -ballDX
    If HitsPaddle(458, rightY) AndAlso ballDX > 0 Then ballDX = -ballDX

    If ballX < 0 Then
        rightScore += 1
        ResetBall(1)
    End If
    If ballX > Canvas.Width Then
        leftScore += 1
        ResetBall(-1)
    End If

    ' TODO: stop at 5 points and show who won

    g.FillRectangle("white", 10, leftY, paddleWidth, paddleHeight)
    g.FillRectangle("white", 458, rightY, paddleWidth, paddleHeight)
    g.FillRectangle("white", ballX, ballY, ballSize, ballSize)
    g.DrawText(leftScore & "  :  " & rightScore, "white", 200, 40)
    NextFrame(AddressOf Draw)
End Sub

Draw()
`),
      solution: code(`
Dim paddleWidth = 12
Dim paddleHeight = 70
Dim leftY = 125
Dim rightY = 125
Dim leftScore = 0
Dim rightScore = 0
Dim ballX = 235
Dim ballY = 155
Dim ballDX = 4
Dim ballDY = 3
Dim ballSize = 10
Dim wPressed As Boolean = False
Dim sPressed As Boolean = False
Dim upPressed As Boolean = False
Dim downPressed As Boolean = False

Sub OnKeyDown(key As String)
    If key = "w" OrElse key = "W" Then wPressed = True
    If key = "s" OrElse key = "S" Then sPressed = True
    If key = "ArrowUp" Then upPressed = True
    If key = "ArrowDown" Then downPressed = True
End Sub
Sub OnKeyUp(key As String)
    If key = "w" OrElse key = "W" Then wPressed = False
    If key = "s" OrElse key = "S" Then sPressed = False
    If key = "ArrowUp" Then upPressed = False
    If key = "ArrowDown" Then downPressed = False
End Sub

Sub ResetBall(direction As Integer)
    ballX = 235
    ballY = 155
    ballDX = 4 * direction
    If Rnd() < 0.5 Then ballDY = 3 Else ballDY = -3
End Sub

Function HitsPaddle(x As Integer, y As Integer) As Boolean
    Return ballX < x + paddleWidth AndAlso ballX + ballSize > x AndAlso ballY < y + paddleHeight AndAlso ballY + ballSize > y
End Function

Sub Draw()
    g.Clear("black")
    If wPressed Then leftY -= 6
    If sPressed Then leftY += 6
    If upPressed Then rightY -= 6
    If downPressed Then rightY += 6
    If leftY < 0 Then leftY = 0
    If leftY + paddleHeight > Canvas.Height Then leftY = Canvas.Height - paddleHeight
    If rightY < 0 Then rightY = 0
    If rightY + paddleHeight > Canvas.Height Then rightY = Canvas.Height - paddleHeight

    ballX += ballDX
    ballY += ballDY
    If ballY < 0 OrElse ballY + ballSize > Canvas.Height Then ballDY = -ballDY
    If HitsPaddle(10, leftY) AndAlso ballDX < 0 Then ballDX = -ballDX
    If HitsPaddle(458, rightY) AndAlso ballDX > 0 Then ballDX = -ballDX

    If ballX < 0 Then
        rightScore += 1
        ResetBall(1)
    End If
    If ballX > Canvas.Width Then
        leftScore += 1
        ResetBall(-1)
    End If

    g.FillRectangle("tomato", 10, leftY, paddleWidth, paddleHeight)
    g.FillRectangle("dodgerblue", 458, rightY, paddleWidth, paddleHeight)
    g.FillRectangle("gold", ballX, ballY, ballSize, ballSize)
    g.DrawText(leftScore & "  :  " & rightScore, "white", 200, 40)

    If leftScore = 5 OrElse rightScore = 5 Then
        If leftScore = 5 Then
            g.DrawTextCentre("Left player wins!", "white", Canvas.Width / 2, 170, 36)
        Else
            g.DrawTextCentre("Right player wins!", "white", Canvas.Width / 2, 170, 36)
        End If
        Return
    End If

    NextFrame(AddressOf Draw)
End Sub

Draw()
`),
    },

    {
      id: "lists",
      section: BRICKS,
      title: "Lists and objects",
      intro: `
<p>A <b>list</b> holds lots of things. In this lab:</p>
${pre(`Dim colours = {"red", "orange", "gold", "lime"}`)}
<ul>
  <li>Get one thing with round brackets: <code>colours(0)</code> is <code>"red"</code>. <b>Counting starts at 0!</b></li>
  <li><code>colours.Count</code> is how many.</li>
  <li><code>colours.Add("pink")</code> adds to the end. (Like <code>List(Of String)</code> in real VB.NET.)</li>
</ul>
<h3>Objects</h3>
<p>Keep facts about one thing together with <code>New With</code>:</p>
${pre(`
Dim player = New With { .Name = "Sam", .Score = 0, .Lives = 3 }
Console.WriteLine(player.Name)
player.Score = 100`)}`,
      missions: [
        "Print <code>colours(2)</code>. Which colour is it?",
        "Add <code>colours.Add(\"dodgerblue\")</code> before the loop, and shrink the squares so they fit.",
        "Give <code>player</code> a <code>.Level = 1</code> fact and print it.",
        "Make the player lose a life, then print lives left.",
        "<b>Bonus:</b> a list of 3 favourite games, loop and print them.",
      ],
      hint: `
${pre(`
colours.Add("dodgerblue")
For i = 0 To colours.Count - 1
    g.FillRectangle(colours(i), 20 + i * 75, 60, 70, 70)
Next`)}`,
      code: code(`
Dim colours = {"red", "orange", "gold", "lime"}
Console.WriteLine(colours(0))
Console.WriteLine(colours.Count)

For i As Integer = 0 To colours.Count - 1
    g.FillRectangle(colours(i), 20 + i * 110, 60, 100, 100)
Next

Dim player = New With { .Name = "Sam", .Score = 0, .Lives = 3 }
player.Score = player.Score + 100
Console.WriteLine(player.Name & " has " & player.Score & " points")
`),
      solution: code(`
Dim colours = {"red", "orange", "gold", "lime"}
colours.Add("dodgerblue")
Console.WriteLine(colours(2))
Console.WriteLine(colours.Count)

For i As Integer = 0 To colours.Count - 1
    g.FillRectangle(colours(i), 20 + i * 75, 60, 70, 70)
Next

Dim player = New With { .Name = "Sam", .Score = 0, .Lives = 3, .Level = 1 }
player.Score = player.Score + 100
Console.WriteLine(player.Name & " has " & player.Score & " points")
Console.WriteLine("Level: " & player.Level)
player.Lives = player.Lives - 1
Console.WriteLine("Lives left: " & player.Lives)

Dim games = {"Minecraft", "Mario Kart", "Pong"}
For i As Integer = 0 To games.Count - 1
    Console.WriteLine((i + 1) & ". " & games(i))
Next
`),
    },

    {
      id: "wall",
      section: BRICKS,
      title: "Build the brick wall",
      intro: `
<p>Each brick is an object with <code>.X</code>, <code>.Y</code>, <code>.Alive</code> and <code>.Colour</code>. All bricks live in one list. <code>Add</code> puts a brick on the list. Only draw bricks where <code>.Alive</code> is True. Smash one by setting <code>.Alive = False</code>.</p>`,
      missions: [
        "Run it. How many bricks are in the console, and why?",
        "Change <code>rows</code> to 3, then 8, then back to 5.",
        "Before drawing, set <code>bricks(0).Alive = False</code>. Which vanished? Try <code>bricks(9)</code>.",
        "Knock out every other brick with <code>For i = 0 To bricks.Count - 1 Step 2</code>.",
        "<b>Bonus:</b> a list of row colours and use <code>rowColours(row)</code>.",
      ],
      hint: `<p>5 rows times 8 columns = 40 bricks. Index 9 is the second brick on the second row.</p>`,
      code: code(`
Dim rows = 5
Dim columns = 8
Dim brickWidth = 50
Dim brickHeight = 18
Dim gap = 8
Dim bricks As New List

For row As Integer = 0 To rows - 1
    For col As Integer = 0 To columns - 1
        bricks.Add(New With {
            .X = 12 + col * (brickWidth + gap),
            .Y = 40 + row * (brickHeight + gap),
            .Alive = True,
            .Colour = "hsl(" & (row * 50) & ", 80%, 55%)"
        })
    Next
Next

Console.WriteLine("Number of bricks: " & bricks.Count)

For i As Integer = 0 To bricks.Count - 1
    Dim b = bricks(i)
    If b.Alive Then
        g.FillRectangle(b.Colour, b.X, b.Y, brickWidth, brickHeight)
    End If
Next
`),
      solution: code(`
Dim rows = 5
Dim columns = 8
Dim brickWidth = 50
Dim brickHeight = 18
Dim gap = 8
Dim rowColours = {"red", "orange", "gold", "lime", "dodgerblue"}
Dim bricks As New List

For row As Integer = 0 To rows - 1
    For col As Integer = 0 To columns - 1
        bricks.Add(New With {
            .X = 12 + col * (brickWidth + gap),
            .Y = 40 + row * (brickHeight + gap),
            .Alive = True,
            .Colour = rowColours(row)
        })
    Next
Next

For i As Integer = 0 To bricks.Count - 1 Step 2
    bricks(i).Alive = False
Next

For i As Integer = 0 To bricks.Count - 1
    Dim b = bricks(i)
    If b.Alive Then
        g.FillRectangle(b.Colour, b.X, b.Y, brickWidth, brickHeight)
    End If
Next
`),
    },

    {
      id: "bricks",
      section: BRICKS,
      title: "Blast-a-Brick: the full game",
      intro: `
<p>The ball still flies through the bricks. Every frame, check every brick: if it's alive and touching the ball, smash it, bounce, score. <code>Exit For</code> stops the loop so you only smash one brick per frame.</p>`,
      missions: [
        "Play with left and right arrows. (The ball goes through bricks for now.)",
        "Find the TODO and add brick-smashing. Use the hint.",
        "Add 10 to <code>score</code> for every smash.",
        "Add <code>lives</code> starting at 3. Lose one when the ball falls off the bottom.",
        "At 0 lives show GAME OVER and stop. When every brick is gone, show YOU WIN.",
        "<b>Bonus:</b> bounce at an angle based on where it hits the paddle.",
      ],
      hint: `
${pre(`
For i As Integer = 0 To bricks.Count - 1
    Dim b = bricks(i)
    If b.Alive AndAlso ballX + ballRadius > b.X AndAlso ballX - ballRadius < b.X + brickWidth AndAlso ballY + ballRadius > b.Y AndAlso ballY - ballRadius < b.Y + brickHeight Then
        b.Alive = False
        ballDY = -ballDY
        score += 10
        Exit For
    End If
Next`)}`,
      code: code(`
Dim rows = 5
Dim columns = 8
Dim brickWidth = 50
Dim brickHeight = 18
Dim gap = 8
Dim bricks As New List

For row As Integer = 0 To rows - 1
    For col As Integer = 0 To columns - 1
        bricks.Add(New With {
            .X = 12 + col * (brickWidth + gap),
            .Y = 40 + row * (brickHeight + gap),
            .Alive = True,
            .Colour = "hsl(" & (row * 50) & ", 80%, 55%)"
        })
    Next
Next

Dim paddleWidth = 80
Dim paddleHeight = 12
Dim paddleX = 200
Dim paddleY = 295
Dim ballX = 240
Dim ballY = 260
Dim ballDX = 3
Dim ballDY = -3
Dim ballRadius = 7
Dim score = 0

Sub ResetBall()
    ballX = 240
    ballY = 260
    ballDX = 3
    ballDY = -3
End Sub

Sub Draw()
    g.Clear("black")
    If Keys("ArrowLeft") AndAlso paddleX > 0 Then paddleX -= 7
    If Keys("ArrowRight") AndAlso paddleX + paddleWidth < Canvas.Width Then paddleX += 7

    ballX += ballDX
    ballY += ballDY
    If ballX - ballRadius < 0 OrElse ballX + ballRadius > Canvas.Width Then ballDX = -ballDX
    If ballY - ballRadius < 0 Then ballDY = -ballDY

    If ballY + ballRadius > paddleY AndAlso ballY - ballRadius < paddleY + paddleHeight AndAlso ballX > paddleX AndAlso ballX < paddleX + paddleWidth AndAlso ballDY > 0 Then
        ballDY = -ballDY
    End If

    ' TODO: check every brick to see if the ball hit it

    If ballY - ballRadius > Canvas.Height Then
        ResetBall()
    End If

    For i As Integer = 0 To bricks.Count - 1
        Dim b = bricks(i)
        If b.Alive Then
            g.FillRectangle(b.Colour, b.X, b.Y, brickWidth, brickHeight)
        End If
    Next
    g.FillRectangle("white", paddleX, paddleY, paddleWidth, paddleHeight)
    g.FillCircle("white", ballX, ballY, ballRadius)
    g.DrawText("Score: " & score, "white", 10, 25)
    NextFrame(AddressOf Draw)
End Sub

Draw()
`),
      solution: code(`
Dim rows = 5
Dim columns = 8
Dim brickWidth = 50
Dim brickHeight = 18
Dim gap = 8
Dim bricks As New List
For row As Integer = 0 To rows - 1
    For col As Integer = 0 To columns - 1
        bricks.Add(New With {
            .X = 12 + col * (brickWidth + gap),
            .Y = 40 + row * (brickHeight + gap),
            .Alive = True,
            .Colour = "hsl(" & (row * 50) & ", 80%, 55%)"
        })
    Next
Next

Dim paddleWidth = 80
Dim paddleHeight = 12
Dim paddleX = 200
Dim paddleY = 295
Dim ballX = 240
Dim ballY = 260
Dim ballDX = 3
Dim ballDY = -3
Dim ballRadius = 7
Dim score = 0
Dim lives = 3

Sub ResetBall()
    ballX = 240
    ballY = 260
    ballDX = 3
    ballDY = -3
End Sub

Sub Draw()
    g.Clear("black")
    If Keys("ArrowLeft") AndAlso paddleX > 0 Then paddleX -= 7
    If Keys("ArrowRight") AndAlso paddleX + paddleWidth < Canvas.Width Then paddleX += 7
    ballX += ballDX
    ballY += ballDY
    If ballX - ballRadius < 0 OrElse ballX + ballRadius > Canvas.Width Then ballDX = -ballDX
    If ballY - ballRadius < 0 Then ballDY = -ballDY

    If ballY + ballRadius > paddleY AndAlso ballY - ballRadius < paddleY + paddleHeight AndAlso ballX > paddleX AndAlso ballX < paddleX + paddleWidth AndAlso ballDY > 0 Then
        ballDY = -ballDY
        ballDX = (ballX - (paddleX + paddleWidth / 2)) * 0.12
    End If

    For i As Integer = 0 To bricks.Count - 1
        Dim b = bricks(i)
        If b.Alive AndAlso ballX + ballRadius > b.X AndAlso ballX - ballRadius < b.X + brickWidth AndAlso ballY + ballRadius > b.Y AndAlso ballY - ballRadius < b.Y + brickHeight Then
            b.Alive = False
            ballDY = -ballDY
            score += 10
            Exit For
        End If
    Next

    If ballY - ballRadius > Canvas.Height Then
        lives -= 1
        If lives > 0 Then ResetBall()
    End If

    For i As Integer = 0 To bricks.Count - 1
        Dim b = bricks(i)
        If b.Alive Then
            g.FillRectangle(b.Colour, b.X, b.Y, brickWidth, brickHeight)
        End If
    Next
    g.FillRectangle("white", paddleX, paddleY, paddleWidth, paddleHeight)
    g.FillCircle("white", ballX, ballY, ballRadius)
    g.DrawText("Score: " & score, "white", 10, 25)
    g.DrawText("Lives: " & lives, "white", 380, 25)

    If lives = 0 Then
        g.DrawTextCentre("GAME OVER", "white", Canvas.Width / 2, 200, 40)
        Return
    End If
    If score = bricks.Count * 10 Then
        g.DrawTextCentre("YOU WIN!", "white", Canvas.Width / 2, 200, 40)
        Return
    End If
    NextFrame(AddressOf Draw)
End Sub

Draw()
`),
    },

    {
      id: "yourgame",
      section: OWN,
      title: "Make your own game",
      intro: `
<p>You've built Pong and Blast-a-Brick in VB.NET. Now invent something. Start from <b>Coin Catcher</b>, or delete it all.</p>
<ul>
  <li><b>Coin Catcher+</b>: timer, chasing enemy, super-coins.</li>
  <li><b>Dodge!</b>: things fall from the top.</li>
  <li><b>Flappy</b>: gravity, space to flap.</li>
</ul>
<div class="tip">Build one tiny step at a time. Get it working, press Run, then add the next thing.</div>`,
      missions: [
        "Play Coin Catcher and collect some coins.",
        "Change the player's colour, size and speed.",
        "Stop the player going off the edges.",
        "Add a 30-second timer. 60 frames = 1 second. Show Time's up when it hits 0.",
        "Add an enemy that slowly chases you.",
        "<b>Bonus:</b> invent your own game.",
      ],
      hint: `
${pre(`
frames += 1
Dim secondsLeft = 30 - Int(frames / 60)`)}`,
      code: code(`
Dim player = New With { .X = 220, .Y = 140, .Size = 30, .Speed = 4 }
Dim coin = New With { .X = 100, .Y = 100, .Size = 16 }
Dim score = 0

Sub MoveCoin()
    coin.X = Rnd() * (Canvas.Width - coin.Size)
    coin.Y = Rnd() * (Canvas.Height - coin.Size)
End Sub

Function Touching(a, b) As Boolean
    Return a.X < b.X + b.Size AndAlso a.X + a.Size > b.X AndAlso a.Y < b.Y + b.Size AndAlso a.Y + a.Size > b.Y
End Function

Sub Draw()
    g.Clear("#123")
    If Keys("ArrowLeft") Then player.X -= player.Speed
    If Keys("ArrowRight") Then player.X += player.Speed
    If Keys("ArrowUp") Then player.Y -= player.Speed
    If Keys("ArrowDown") Then player.Y += player.Speed

    If Touching(player, coin) Then
        score += 1
        MoveCoin()
    End If

    g.FillCircle("gold", coin.X + coin.Size / 2, coin.Y + coin.Size / 2, coin.Size / 2)
    g.FillRectangle("deepskyblue", player.X, player.Y, player.Size, player.Size)
    g.DrawText("Score: " & score, "white", 10, 25)
    NextFrame(AddressOf Draw)
End Sub

MoveCoin()
Draw()
`),
      solution: code(`
Dim player = New With { .X = 220, .Y = 140, .Size = 30, .Speed = 4 }
Dim coin = New With { .X = 100, .Y = 100, .Size = 16 }
Dim enemy = New With { .X = 0, .Y = 0, .Size = 26, .Speed = 1.5 }
Dim score = 0
Dim frames = 0

Sub MoveCoin()
    coin.X = Rnd() * (Canvas.Width - coin.Size)
    coin.Y = Rnd() * (Canvas.Height - coin.Size)
End Sub

Function Touching(a, b) As Boolean
    Return a.X < b.X + b.Size AndAlso a.X + a.Size > b.X AndAlso a.Y < b.Y + b.Size AndAlso a.Y + a.Size > b.Y
End Function

Sub Draw()
    g.Clear("#123")
    If Keys("ArrowLeft") Then player.X -= player.Speed
    If Keys("ArrowRight") Then player.X += player.Speed
    If Keys("ArrowUp") Then player.Y -= player.Speed
    If Keys("ArrowDown") Then player.Y += player.Speed
    If player.X < 0 Then player.X = 0
    If player.Y < 0 Then player.Y = 0
    If player.X + player.Size > Canvas.Width Then player.X = Canvas.Width - player.Size
    If player.Y + player.Size > Canvas.Height Then player.Y = Canvas.Height - player.Size

    If enemy.X < player.X Then enemy.X += enemy.Speed
    If enemy.X > player.X Then enemy.X -= enemy.Speed
    If enemy.Y < player.Y Then enemy.Y += enemy.Speed
    If enemy.Y > player.Y Then enemy.Y -= enemy.Speed

    If Touching(player, coin) Then
        score += 1
        enemy.Speed += 0.1
        MoveCoin()
    End If

    frames += 1
    Dim secondsLeft = 30 - Int(frames / 60)

    g.FillCircle("gold", coin.X + coin.Size / 2, coin.Y + coin.Size / 2, coin.Size / 2)
    g.FillRectangle("crimson", enemy.X, enemy.Y, enemy.Size, enemy.Size)
    g.FillRectangle("deepskyblue", player.X, player.Y, player.Size, player.Size)
    g.DrawText("Score: " & score, "white", 10, 25)
    g.DrawText("Time: " & secondsLeft, "white", 380, 25)

    If Touching(player, enemy) Then
        g.DrawTextCentre("Caught! You got " & score, "white", Canvas.Width / 2, 160, 32)
        Return
    End If
    If secondsLeft <= 0 Then
        g.DrawTextCentre("Time's up! You got " & score, "white", Canvas.Width / 2, 160, 32)
        Return
    End If
    NextFrame(AddressOf Draw)
End Sub

MoveCoin()
Draw()
`),
    },
  ];
})();
