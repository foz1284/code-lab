// All the lessons for MES Lab.
// Each lesson has: track ("core", "newcomer", "engineer" or "manager"), section, title,
// intro (HTML), sim ({ type, title, config } from mes-sims.js), missions and quiz.
// A mission is either an HTML string (ticked by the learner) or { text, goal } where goal is
// an event name or a metric test like "finalOee>=0.6" that the simulation ticks automatically.
// Missions starting with "<b>Bonus" are optional.

(function () {
  function esc(s) {
    return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  function pre(src) {
    return "<pre><code>" + esc(src.replace(/^\n/, "").replace(/\s+$/, "")) + "</code></pre>";
  }

  const CORE = "Core: How a factory runs";
  const NEW = "Newcomer: Working with an MES";
  const ENG = "Engineer: Building and integrating an MES";
  const MGR = "Manager: Choosing and rolling out an MES";

  window.MES_LESSONS = [
    // ==================================================================
    // CORE
    // ==================================================================
    {
      id: "core-what",
      track: "core",
      section: CORE,
      title: "What is an MES?",
      intro: `
<p>Welcome to MES Lab. No coding here: you will learn by reading, running simulated factories and answering questions.</p>
<ul>
  <li><b>This side</b> explains the idea and gives you missions.</li>
  <li><b>The right side</b> is a simulation. Some missions tick themselves when you do them there.</li>
  <li><b>The log</b> underneath tells you what just happened on the shop floor.</li>
</ul>
<h3>The gap in the middle</h3>
<p>Every factory has two very different worlds:</p>
<ul>
  <li>The <b>business world</b> runs on ERP software (like SAP). It knows customer orders, stock and costs. It plans in <b>days and weeks</b>: "make 500 brackets by Friday".</li>
  <li>The <b>machine world</b> runs on PLCs and control systems. They know motor speeds and sensor values. They work in <b>milliseconds</b>.</li>
</ul>
<p>Something has to connect them: turn "500 by Friday" into "Line 2 runs this job now, with this material, by this operator, to these settings", and then report back what really happened. That is the job of a <b>Manufacturing Execution System (MES)</b>.</p>
<h3>What an MES does</h3>
<ul>
  <li><b>Dispatches work:</b> which order runs where and when.</li>
  <li><b>Tracks production:</b> how many made, how many scrapped, what is in progress.</li>
  <li><b>Enforces the process:</b> right steps, right order, right material, right settings.</li>
  <li><b>Records everything:</b> who did what, with which lots, so you can trace any product.</li>
  <li><b>Measures performance:</b> downtime, OEE, quality.</li>
</ul>
<div class="tip">Without an MES, most of this lives on paper travellers, whiteboards and spreadsheets typed up at the end of the shift, often wrong and always late.</div>`,
      sim: {
        type: "sort",
        title: "Who does what?",
        config: {
          prompt: "Which system normally does this job?",
          buckets: [
            { id: "erp", label: "ERP", blurb: "Business: orders, stock, money" },
            { id: "mes", label: "MES", blurb: "Shop floor execution" },
            { id: "plc", label: "Machine control (PLC/SCADA)", blurb: "Runs the equipment" },
          ],
          items: [
            { text: "Take a customer order for 500 brackets", bucket: "erp", why: "Customer orders are business transactions, so they live in ERP.", hint: "Is this about money and customers, or about the shop floor?" },
            { text: "Tell Line 2 which work order to run next", bucket: "mes", why: "Dispatching work to lines and stations is a core MES job." },
            { text: "Stop the conveyor when a light curtain is broken", bucket: "plc", why: "Safety and machine logic must react in milliseconds, so it is done by the PLC.", hint: "How fast does this need to happen?" },
            { text: "Record that resin lot RS-881 went into housing lot MH-201", bucket: "mes", why: "Lot genealogy is recorded by the MES as material is consumed." },
            { text: "Order more steel from a supplier", bucket: "erp", why: "Purchasing is a business process handled in ERP." },
            { text: "Check the operator is trained before letting them start a job", bucket: "mes", why: "Enforcing who may do what, at the moment of doing it, is MES work." },
            { text: "Keep an oven at 180 \u00b0C", bucket: "plc", why: "Closed-loop control of temperature is done by the controller." },
            { text: "Calculate the cost of goods sold this month", bucket: "erp", why: "Costing and finance are ERP." },
            { text: "Count good and scrapped parts for each order this shift", bucket: "mes", why: "Production tracking per order is MES." },
          ],
        },
      },
      missions: [
        { text: "Sort all nine jobs in the simulation into ERP, MES or machine control.", goal: "sorted" },
        "Think of a factory you know (or imagine a bakery). Name one thing its MES would track.",
      ],
      quiz: [
        {
          q: "Which best describes the job of an MES?",
          options: ["Planning sales and purchasing", "Controlling motors and valves in milliseconds", "Executing and recording production on the shop floor in real time", "Designing new products"],
          answer: 2,
          explain: "MES sits between planning (ERP) and control (PLCs), and runs and records the actual production.",
        },
        {
          q: "An ERP plan says \"500 brackets by Friday\". What does the MES add?",
          options: ["The customer's address", "Which line, which material lots, which operator, and what really got made", "The price of steel", "The PLC program"],
          answer: 1,
          explain: "The MES turns the plan into concrete execution and reports the actual results back.",
        },
      ],
    },

    // ------------------------------------------------------------------
    {
      id: "core-isa95",
      track: "core",
      section: CORE,
      title: "The ISA-95 levels",
      intro: `
<p>Because every factory has the same basic layers, the industry agreed a standard way to describe them: <b>ISA-95</b> (also published as IEC 62264). You will hear it in every MES project.</p>
<p>It splits a manufacturing company into levels:</p>
<table class="facts">
  <tr><th>Level</th><th>What</th><th>Time scale</th></tr>
  <tr><td>4</td><td>Business planning and logistics (ERP)</td><td>Months to days</td></tr>
  <tr><td>3</td><td>Manufacturing operations management (MES)</td><td>Days to minutes</td></tr>
  <tr><td>2</td><td>Supervisory control (SCADA, HMI)</td><td>Minutes to seconds</td></tr>
  <tr><td>1</td><td>Control (PLCs)</td><td>Seconds to milliseconds</td></tr>
  <tr><td>0</td><td>The physical process</td><td>Real time</td></tr>
</table>
<h3>Why it matters</h3>
<ul>
  <li>It gives everyone shared words. "That is a level 3 problem" means "it is an MES problem, not an ERP or PLC problem".</li>
  <li>It defines what information flows between level 4 and level 3: schedules down, actual production and material use back up.</li>
  <li>A good rule: each level only talks to the level next to it. ERP should not talk straight to a PLC.</li>
</ul>
<div class="tip">The easiest way to place something is to ask: <b>how fast does it need to happen?</b> Weeks means level 4, minutes means level 3, milliseconds means level 1.</div>`,
      sim: { type: "pyramid", title: "ISA-95 pyramid" },
      missions: [
        { text: "Click every level of the pyramid and read what it does.", goal: "allLevels" },
        { text: "Place all nine examples on the right level.", goal: "placedAll" },
        { text: "<b>Bonus:</b> get every one right first time.", goal: "placeScore>=1" },
      ],
      quiz: [
        {
          q: "A SCADA screen showing live tank levels sits at which level?",
          options: ["Level 4", "Level 3", "Level 2", "Level 0"],
          answer: 2,
          explain: "Supervisory monitoring and control (SCADA, HMI) is level 2.",
        },
        {
          q: "Why should ERP not send commands straight to a PLC?",
          options: ["It is illegal", "ERP thinks in days and has no idea of machine state, material or who is on shift; level 3 must translate", "PLCs cannot receive messages", "ERP is too fast"],
          answer: 1,
          explain: "Each level adds context the one above does not have. The MES translates plans into safe, real execution.",
        },
      ],
    },

    // ------------------------------------------------------------------
    {
      id: "core-orders",
      track: "core",
      section: CORE,
      title: "Products, BOMs, routings and work orders",
      intro: `
<p>Before anything can be made, the MES needs to know <b>what</b> a product is and <b>how</b> it is made. Three pieces of data do that.</p>
<h3>Bill of materials (BOM): the ingredients</h3>
<p>The list of components for <b>one</b> unit. A steel bracket might need 0.5 m\u00b2 of sheet, 4 bolts and 0.1 kg of paint.</p>
<h3>Routing: the recipe steps</h3>
<p>The ordered operations, where each happens (the <b>work centre</b>) and how long it should take (the <b>standard time</b>): Cut on the laser, then Weld in cell 1, then Paint, then Inspect.</p>
<h3>Work order: the instruction</h3>
<p>"Make 40 of bracket A." When a work order is created, the system multiplies the BOM by the quantity to know how much material to get ready, and uses the routing to know which stations it will visit and roughly how long it will take.</p>
<div class="tip">This is called <b>master data</b>. It usually lives in ERP and is copied to the MES. If it is wrong (a missing step, a wrong quantity), every order built from it is wrong too.</div>
<h3>Released</h3>
<p>A created order is just a plan. When it is <b>released</b>, it appears on the shop floor dispatch list and people can start it.</p>`,
      sim: { type: "orders", title: "Product data and work orders" },
      missions: [
        { text: "Look at both products. Notice how different their routings are.", goal: "viewedAll" },
        { text: "Create a work order for 50 of <b>Heavy bracket B</b> and read the material it needs.", goal: "orderCreated_BRK-B" },
        { text: "Release a work order to the shop floor.", goal: "orderReleased" },
        "How many M8 bolts does a 50-unit order of bracket B need? Check your answer in the work order card.",
      ],
      quiz: [
        {
          q: "Bracket A needs 4 bolts. How many bolts does a work order for 25 need?",
          options: ["4", "29", "100", "25"],
          answer: 2,
          explain: "BOM quantity per unit times order quantity: 4 x 25 = 100.",
        },
        {
          q: "Which tells you the order of operations and where each one happens?",
          options: ["The BOM", "The routing", "The invoice", "The work order number"],
          answer: 1,
          explain: "The routing lists operations in sequence with their work centres and standard times.",
        },
        {
          q: "What changes when a work order is released?",
          options: ["It gets deleted", "It becomes visible on the shop floor so it can be started", "It is sent to the customer", "Its BOM changes"],
          answer: 1,
          explain: "Release moves an order from planning to execution.",
        },
      ],
    },

    // ------------------------------------------------------------------
    {
      id: "core-tracking",
      track: "core",
      section: CORE,
      title: "Tracking production and WIP",
      intro: `
<p>Once orders are running, the MES keeps a live picture of the floor. This is the simulated line you will use in many lessons:</p>
<ul>
  <li><b>Stations</b> (Cut, Weld, Paint, Inspect) each work on one part at a time. Each has a <b>cycle time</b>: how long one part takes.</li>
  <li><b>Buffers</b> between stations hold up to 3 waiting parts.</li>
  <li>A station can be <b>Running</b>, <b>Idle</b> (starved: nothing to work on), <b>Blocked</b> (the next buffer is full) or <b>Stopped</b>.</li>
</ul>
<h3>WIP</h3>
<p><b>Work in progress</b> is every part that has started but not finished. Too little WIP and stations starve. Too much and you have cash tied up, long lead times and hidden problems.</p>
<h3>The bottleneck</h3>
<p>The slowest station sets the pace of the whole line. Weld takes 3 minutes per part, so the line can never make more than one part every 3 minutes, however fast the others are. Watch the stations before and after Weld.</p>
<div class="tip">Use the <b>20x</b> button to speed up time. The shift is 4 hours long.</div>`,
      sim: { type: "line", title: "Line 1", config: { orders: [{ id: "WO-1001", product: "Bracket A", qty: 30 }, { id: "WO-1002", product: "Bracket B", qty: 25 }, { id: "WO-1003", product: "Bracket A", qty: 30 }], scrapRate: 0.03, seed: 21 } },
      missions: [
        { text: "Start the shift.", goal: "shiftStarted" },
        { text: "Release a work order so the line has work.", goal: "orderReleased" },
        { text: "See a work order through to complete.", goal: "orderCompleted" },
        { text: "Make 40 good parts this shift. (Keep releasing orders so the line never runs dry.)", goal: "good>=40" },
        "Watch the stations: which ones go Idle or Blocked, and why? Which station is the bottleneck?",
      ],
      quiz: [
        {
          q: "Paint is shown as Idle while Weld is Running. What is happening?",
          options: ["Paint is broken", "Paint is starved: Weld, the bottleneck, cannot feed it fast enough", "Paint is blocked by Inspect", "The shift has ended"],
          answer: 1,
          explain: "Stations after the bottleneck regularly wait for parts. That is normal.",
        },
        {
          q: "The line has stations of 2, 3, 2.5 and 1.5 minutes per part. At best, how many parts per hour?",
          options: ["40", "30", "20", "24"],
          answer: 2,
          explain: "The bottleneck (3 min) sets the pace: 60 / 3 = 20 parts per hour.",
        },
      ],
    },

    // ------------------------------------------------------------------
    {
      id: "core-trace",
      track: "core",
      section: CORE,
      title: "Quality and traceability",
      intro: `
<p>Imagine a customer finds cracked plastic housings in a drill you shipped. Which other drills have the same problem? Without records, the only safe answer is "all of them". That is a huge, expensive recall.</p>
<h3>Lots</h3>
<p>Material is tracked in <b>lots</b> (or batches): a quantity that shares the same history, such as one delivery of resin, or one production run of housings. Every lot has an ID.</p>
<h3>Genealogy</h3>
<p>Each time a lot is used to make another lot, the MES records the link. Over time this builds a family tree, called <b>genealogy</b>:</p>
<ul>
  <li><b>Trace backward</b> (where did this come from?) from a bad product to its ingredients.</li>
  <li><b>Trace forward</b> (where did this go?) from a bad ingredient to every product and customer it reached.</li>
</ul>
<p>Good genealogy turns "recall everything from May" into "recall these three shipments".</p>
<div class="warn">Genealogy is only as good as the data. If someone skips scanning a lot, the chain breaks, and the trace silently misses products.</div>`,
      sim: { type: "genealogy", title: "Lot genealogy" },
      missions: [
        { text: "Select shipment <b>SH-3</b> (the complaint) and <b>trace backward</b> to find its raw materials.", goal: "tracedBack" },
        { text: "Read the lab result in the log. Then select the bad lot and <b>trace forward</b>.", goal: "tracedForward" },
        { text: "Recall exactly the shipments that contain the bad lot, no more and no fewer.", goal: "recallCorrect" },
      ],
      quiz: [
        {
          q: "A supplier warns that one lot of screws is faulty. Which trace do you run?",
          options: ["Backward from the screw lot", "Forward from the screw lot", "Backward from every shipment", "None, just recall everything"],
          answer: 1,
          explain: "Start at the bad input and trace forward to find every product and shipment it went into.",
        },
        {
          q: "What does genealogy depend on most?",
          options: ["Fast computers", "Every material consumption being recorded with its lot ID", "The colour of the labels", "The ERP price list"],
          answer: 1,
          explain: "A single unrecorded consumption breaks the chain.",
        },
      ],
    },

    // ------------------------------------------------------------------
    {
      id: "core-oee",
      track: "core",
      section: CORE,
      title: "OEE: how good is this line?",
      intro: `
<p>Managers want one number for "how well is this line doing?" The most common is <b>OEE</b>, Overall Equipment Effectiveness.</p>
<div class="formula">OEE = Availability &times; Performance &times; Quality</div>
<table class="facts">
  <tr><th>Factor</th><th>Question</th><th>Lost to</th></tr>
  <tr><td>Availability</td><td>Was it running when it should have been?</td><td>Breakdowns, changeovers, waiting</td></tr>
  <tr><td>Performance</td><td>When running, did it run at full speed?</td><td>Slow cycles, small stops, starving</td></tr>
  <tr><td>Quality</td><td>Were the parts good?</td><td>Scrap and rework</td></tr>
</table>
<p>Example: running 90% of the time, at 95% speed, with 98% good parts: 0.90 &times; 0.95 &times; 0.98 = <b>84%</b>. That is close to "world class" (about 85%). Many factories are really around 50 to 60%.</p>
<h3>This shift has breakdowns</h3>
<p>Stations will now stop. When one does, click <b>Call maintenance</b>. Our line counts as stopped whenever any station is stopped, so every minute you leave it down costs availability.</p>
<div class="tip">Release all three orders early so the line never starves, then run at 5x and react quickly. Slow down to 1x if it gets busy.</div>`,
      sim: { type: "line", title: "Line 1 with breakdowns", config: { faults: true, faultRate: 0.006, pareto: true, seed: 42, targets: { oee: 0.55 } } },
      missions: [
        { text: "Start the shift and release work.", goal: "orderReleased" },
        { text: "Deal with a breakdown by calling maintenance.", goal: "repairCalled" },
        { text: "Finish the shift.", goal: "shiftComplete" },
        { text: "Finish with OEE of at least 55%.", goal: "finalOee>=0.55" },
        { text: "Open the <b>Downtime Pareto</b> tab and see which cause cost the most time.", goal: "paretoViewed" },
      ],
      quiz: [
        {
          q: "A line is available 80% of the time, runs at 90% speed and makes 95% good parts. What is its OEE?",
          options: ["About 68%", "About 88%", "95%", "265%"],
          answer: 0,
          explain: "0.80 x 0.90 x 0.95 = 0.684, about 68%.",
        },
        {
          q: "A station runs fine, but often waits because no work order is released. Which factor suffers in our simulation?",
          options: ["Quality", "Performance", "Nothing, waiting is free"],
          answer: 1,
          explain: "The line is \"running\" but not producing, so fewer parts are made per minute of run time.",
        },
        {
          q: "Why is a Pareto chart of downtime useful?",
          options: ["It looks nice", "It shows the few causes that make up most of the lost time, so you fix those first", "It replaces OEE", "It lists operators by name"],
          answer: 1,
          explain: "Usually a small number of causes dominate. Fix the biggest bar first.",
        },
      ],
    },

    // ==================================================================
    // NEWCOMER TRACK
    // ==================================================================
    {
      id: "new-terminal",
      track: "newcomer",
      section: NEW,
      title: "A day on the MES terminal",
      intro: `
<p>On most shop floors the MES is a touchscreen or PC next to the line, often with a barcode scanner. Here is how a typical job goes:</p>
<ol>
  <li><b>Log in</b>, usually by scanning your badge. From now on, everything you do is recorded against your name. That protects you as much as the company: it proves what you did.</li>
  <li><b>Pick a job</b> from the <b>dispatch list</b>, the queue of released work orders for your line, in priority order.</li>
  <li><b>Start</b> it. The MES may check that you are trained for this product and that the machine is ready.</li>
  <li>Production runs. The MES counts parts, either from the machine automatically or from your input.</li>
  <li><b>Complete</b> it. This confirms the quantities. The MES sends the result to ERP, which updates stock and tells planning the order is done.</li>
</ol>
<div class="warn">A finished order that is not completed on the terminal does not exist as far as ERP is concerned. Stock looks wrong, planners chase you, and the customer order may look late.</div>
<h3>Why not just use paper?</h3>
<p>Paper is filled in late, from memory, and someone has to type it up. The terminal records the truth as it happens.</p>`,
      sim: {
        type: "line",
        title: "Terminal 3, Line 1",
        config: { terminal: true, shift: 120, orders: [{ id: "WO-2001", product: "Bracket A", qty: 15 }, { id: "WO-2002", product: "Bracket B", qty: 12 }], scrapRate: 0.03, seed: 7 },
      },
      missions: [
        { text: "Start the shift, then log in at the terminal with your badge.", goal: "login" },
        { text: "Start the first work order on the dispatch list.", goal: "orderStarted" },
        { text: "When the order has made all its parts, <b>Complete</b> it so ERP knows.", goal: "orderCompleted" },
        "Try logging out mid-shift and watch what happens to the first station. Then log back in.",
        { text: "<b>Bonus:</b> finish the shift.", goal: "shiftComplete" },
      ],
      quiz: [
        {
          q: "Why do you log in with your own badge rather than a shared login?",
          options: ["So the system knows who did each action, for quality records and to check training", "To make the screen colourful", "Because shared logins are slower", "So you can be paid per click"],
          answer: 0,
          explain: "Personal logins make records trustworthy and let the MES check you are qualified.",
        },
        {
          q: "You finished all 15 parts of WO-2001 but forgot to press Complete. What is the effect?",
          options: ["Nothing", "ERP still thinks the order is open: stock and planning are wrong", "The parts are scrapped", "The machine stops"],
          answer: 1,
          explain: "Completion is what confirms the result to ERP.",
        },
      ],
    },

    // ------------------------------------------------------------------
    {
      id: "new-scrap",
      track: "newcomer",
      section: NEW,
      title: "Recording scrap properly",
      intro: `
<p>Every factory makes some bad parts. What matters is learning <b>why</b>, so it happens less. That only works if scrap is recorded honestly and with the right <b>reason code</b>.</p>
<h3>Reason codes</h3>
<p>A reason code is a short standard label like "Paint defect" or "Dimension out of tolerance". Free text ("bad", "rubbish", "see Dave") cannot be added up. Codes can.</p>
<p>Each week, quality engineers look at scrap by reason. If most scrap is "Weld defect", they work on the welding. If everyone picks "Other" because it is quickest, nobody learns anything.</p>
<h3>Tips</h3>
<ul>
  <li>Record scrap <b>when it happens</b>, not at the end of the shift from memory.</li>
  <li>Choose the code that describes the <b>defect you see</b>.</li>
  <li>Never hide scrap. A hidden bad part is either shipped to a customer, or shows up later as missing stock.</li>
</ul>
<p>In this simulation, the inspection station rejects parts and puts them in the <b>scrap queue</b>. Read the defect and pick the matching reason.</p>`,
      sim: { type: "line", title: "Line 1: scrap recording", config: { autoRelease: true, recordScrap: true, scrapRate: 0.12, shift: 150, seed: 15 } },
      missions: [
        { text: "Start the shift and record your first scrapped part.", goal: "scrapRecorded" },
        { text: "Record a scrapped part with the correct reason code.", goal: "scrapReasonCorrect" },
        { text: "Finish the shift with nothing left in the scrap queue.", goal: "finalUnrecordedScrap<=0" },
        { text: "<b>Bonus:</b> finish the shift with every scrap reason right.", goal: "finalScrapAccuracy>=1" },
      ],
      quiz: [
        {
          q: "A part comes off the line with a hole drilled in the wrong place. Which reason fits best?",
          options: ["Paint defect", "Dimension out of tolerance", "Other", "Handling damage"],
          answer: 1,
          explain: "A feature in the wrong position is a dimensional defect.",
        },
        {
          q: "Why is \"Other\" a poor choice if a proper code exists?",
          options: ["It is not allowed", "It hides the real cause, so the problem never shows up in the scrap analysis", "It costs more", "It deletes the part"],
          answer: 1,
          explain: "\"Other\" cannot be fixed. A specific code points engineers at the real cause.",
        },
      ],
    },

    // ------------------------------------------------------------------
    {
      id: "new-downtime",
      track: "newcomer",
      section: NEW,
      title: "Downtime: why reason codes matter",
      intro: `
<p>When a machine stops, two things matter: getting it running again, and recording <b>why</b> it stopped.</p>
<p>The MES knows <i>that</i> a machine stopped (the machine tells it). It usually cannot know <i>why</i>. Was it a jam, a tool change, a breakdown, or waiting for quality? That knowledge comes from you.</p>
<h3>From reason codes to decisions</h3>
<p>At the end of the week, the downtime is added up by reason in a <b>Pareto chart</b>, biggest bar first. Managers then decide where to spend money: a better feeder to stop jams, a spare motor, faster quality checks.</p>
<p>If reasons are wrong, the chart lies and the money goes to the wrong problem.</p>
<h3>Read the symptom</h3>
<table class="facts">
  <tr><th>Symptom</th><th>Reason code</th></tr>
  <tr><td>Part stuck in the infeed</td><td>Material jam</td></tr>
  <tr><td>Tool life counter reached its limit</td><td>Tool change</td></tr>
  <tr><td>Motor or drive alarm</td><td>Mechanical failure</td></tr>
  <tr><td>Waiting for quality sign-off</td><td>Quality check</td></tr>
</table>
<p>In this simulation, maintenance will only come once you choose a reason code.</p>`,
      sim: { type: "line", title: "Line 1: downtime recording", config: { autoRelease: true, faults: true, faultRate: 0.01, reasons: true, pareto: true, seed: 33 } },
      missions: [
        { text: "Start the shift. When a station stops, record a reason and call maintenance.", goal: "downtimeRecorded" },
        { text: "Record a stop with the correct reason code.", goal: "reasonCorrect" },
        { text: "Open the Downtime Pareto tab once a few stops have been fixed.", goal: "paretoViewed" },
        { text: "Finish the shift with every stop coded correctly.", goal: "finalReasonAccuracy>=1" },
      ],
      quiz: [
        {
          q: "The alarm says \"Tool life counter has reached its limit\". Which code?",
          options: ["Material jam", "Tool change", "Mechanical failure", "Other"],
          answer: 1,
          explain: "It is planned tool replacement, not a breakdown.",
        },
        {
          q: "Everyone codes jams as \"Mechanical failure\" because it is at the top of the list. What happens?",
          options: ["Nothing", "Management buys spare motors when they should fix the feeder", "OEE goes up", "Jams stop happening"],
          answer: 1,
          explain: "Wrong codes send money and effort to the wrong problem.",
        },
      ],
    },

    // ------------------------------------------------------------------
    {
      id: "new-material",
      track: "newcomer",
      section: NEW,
      title: "Labels, scanning and consuming material",
      intro: `
<p>Every pallet, bag or reel of material in an MES-run factory carries a <b>label</b> with a barcode. The barcode holds the <b>lot ID</b>.</p>
<p>When you load material at a machine, you <b>scan</b> it. That one beep does three jobs:</p>
<ol>
  <li><b>Checks</b> it is the right material for this order. Wrong material is blocked before it ever reaches the machine.</li>
  <li><b>Checks</b> the lot is allowed to be used. Lots on <b>quality hold</b> (waiting for a test result, or suspected bad) are blocked.</li>
  <li><b>Records</b> the lot against every part made from it. That is the genealogy you traced in the core lessons.</li>
</ol>
<div class="warn">The most common way genealogy breaks: someone loads material without scanning "just this once" because the scanner is slow or the label is damaged. Ask for a new label instead.</div>
<p>In this simulation, the order needs <b>STEEL-2MM</b>. Some lots are the wrong thickness and one is on hold. Lots also run out, so keep an eye on what is loaded.</p>`,
      sim: {
        type: "line",
        title: "Line 1: material loading",
        config: {
          autoRelease: true,
          shift: 180,
          seed: 19,
          material: {
            need: "STEEL-2MM",
            lots: [
              { id: "L-4480", material: "STEEL-3MM", qty: 40 },
              { id: "L-4471", material: "STEEL-2MM", qty: 20 },
              { id: "L-4502", material: "STEEL-2MM", qty: 30, status: "hold" },
              { id: "L-4519", material: "STEEL-2MM", qty: 40 },
            ],
          },
        },
      },
      missions: [
        { text: "Start the shift and try scanning the wrong material (STEEL-3MM). Watch the MES block it.", goal: "wrongLotRejected" },
        { text: "Try the lot that is on quality hold.", goal: "holdLotRejected" },
        { text: "Scan a good lot so Cut can start.", goal: "lotScanned" },
        { text: "Make 30 good parts. You will need to scan a second lot when the first runs out.", goal: "good>=30" },
      ],
      quiz: [
        {
          q: "Why is a lot put on quality hold?",
          options: ["It is too heavy", "Its quality is not yet confirmed or is suspected bad, so it must not be used", "It is the wrong colour", "It has been used already"],
          answer: 1,
          explain: "Hold means \"do not use until quality says so\".",
        },
        {
          q: "The scanner will not read a damaged label. What should you do?",
          options: ["Load the material anyway", "Type in any lot number", "Get a new label printed for that lot, then scan it", "Use material from another order"],
          answer: 2,
          explain: "Bypassing the scan breaks traceability. A new label keeps the record correct.",
        },
      ],
    },

    // ------------------------------------------------------------------
    {
      id: "new-handover",
      track: "newcomer",
      section: NEW,
      title: "Shift handover and reports",
      intro: `
<p>Factories often run around the clock. The most fragile moment is the <b>handover</b>: what the leaving shift knows has to reach the arriving shift.</p>
<p>The MES helps by producing an <b>end of shift report</b> automatically:</p>
<ul>
  <li>Output: good parts, scrap, OEE.</li>
  <li>Downtime by reason.</li>
  <li>Order status: what finished, what is half done.</li>
  <li><b>Open issues</b>: stopped machines, unrecorded scrap, low material.</li>
</ul>
<p>Numbers are not everything, though. A good <b>handover note</b> adds what the system cannot know: "Weld cell keeps jamming on bracket B, maintenance is coming at 07:00", or "The new lot of paint looks thinner, keep an eye on it."</p>
<h3>What supervisors look at</h3>
<p>Supervisors scan the report for problems they need to act on: OEE well below normal, a big downtime bar, orders that will be late. Your notes tell them <i>why</i>.</p>`,
      sim: {
        type: "line",
        title: "Line 1: end of shift",
        config: { autoRelease: true, faults: true, faultRate: 0.007, reasons: true, recordScrap: true, scrapRate: 0.06, report: true, handover: true, pareto: true, shift: 180, seed: 51 },
      },
      missions: [
        { text: "Run the shift to the end: deal with stops and scrap as they come.", goal: "shiftComplete" },
        "Read the end of shift report, especially the open issues.",
        { text: "Write and submit a handover note that tells the next shift what they need to know.", goal: "handoverSubmitted" },
      ],
      quiz: [
        {
          q: "Which belongs in a handover note rather than the automatic report?",
          options: ["The number of good parts", "The OEE figure", "\"Weld cell sounds rough, maintenance booked for 07:00\"", "The shift start time"],
          answer: 2,
          explain: "The MES already has the numbers. Notes add context only people know.",
        },
        {
          q: "The report lists \"WO-1002 finished but not completed\". What should the next shift do first?",
          options: ["Ignore it", "Complete it on the terminal so ERP gets the confirmation", "Restart the order", "Scrap the parts"],
          answer: 1,
          explain: "Confirming it fixes stock and planning straight away.",
        },
      ],
    },

    // ------------------------------------------------------------------
    {
      id: "new-capstone",
      track: "newcomer",
      section: NEW,
      title: "Capstone: run a full shift",
      intro: `
<p>Time to put it all together. You are running Line 1 for a full 4-hour shift, with everything switched on:</p>
<ul>
  <li>Log in at the terminal and start orders from the dispatch list.</li>
  <li>Scan the right material, and keep the line fed when lots run out.</li>
  <li>Record downtime with the right reason before calling maintenance.</li>
  <li>Record every scrapped part with the right reason.</li>
  <li>Complete orders when they finish.</li>
  <li>Hand over to the next shift.</li>
</ul>
<h3>Targets</h3>
<p>At least <b>50 good parts</b> and <b>OEE of 55%</b> or better, with nothing left in the scrap queue.</p>
<div class="tip">Plan ahead: start the next order before the current one runs out of parts, and scan a new lot before the old one is empty. Use 5x speed and drop to 1x when things go wrong.</div>`,
      sim: {
        type: "line",
        title: "Line 1: full shift",
        config: {
          terminal: true, faults: true, faultRate: 0.005, reasons: true, recordScrap: true, scrapRate: 0.05, report: true, handover: true, pareto: true, seed: 77,
          targets: { good: 50, oee: 0.55 },
          orders: [{ id: "WO-3001", product: "Bracket A", qty: 30 }, { id: "WO-3002", product: "Bracket A", qty: 25 }, { id: "WO-3003", product: "Bracket A", qty: 30 }],
          material: {
            need: "STEEL-2MM",
            lots: [
              { id: "L-5001", material: "STEEL-2MM", qty: 30 },
              { id: "L-5002", material: "STEEL-3MM", qty: 50 },
              { id: "L-5003", material: "STEEL-2MM", qty: 40, status: "hold" },
              { id: "L-5004", material: "STEEL-2MM", qty: 35 },
              { id: "L-5005", material: "STEEL-2MM", qty: 35 },
            ],
          },
        },
      },
      missions: [
        { text: "Make at least 50 good parts.", goal: "finalGood>=50" },
        { text: "Finish with OEE of at least 55%.", goal: "finalOee>=0.55" },
        { text: "End the shift with no unrecorded scrap.", goal: "finalUnrecordedScrap<=0" },
        { text: "Submit your handover note.", goal: "handoverSubmitted" },
        { text: "<b>Bonus:</b> code every stop correctly.", goal: "finalReasonAccuracy>=1" },
      ],
      quiz: [
        {
          q: "Halfway through the shift, OEE is low because the line keeps starving. What is the most likely fix?",
          options: ["Record more scrap", "Start the next work order and scan the next lot before the current ones run out", "Log out", "Speed up the inspection station"],
          answer: 1,
          explain: "Starving is a flow problem: keep work and material ahead of the line.",
        },
        {
          q: "Which of these does the MES NOT know without your help?",
          options: ["That a station stopped", "How many parts were made", "Why a station stopped", "What time it is"],
          answer: 2,
          explain: "Machines report that they stopped. People supply the reason.",
        },
      ],
    },

    // ==================================================================
    // ENGINEER TRACK
    // ==================================================================
    {
      id: "eng-objects",
      track: "engineer",
      section: ENG,
      title: "ISA-95 Part 2: the object model",
      intro: `
<p>ISA-95 is more than a pyramid. Part 2 of the standard defines the <b>objects</b> that level 3 and level 4 exchange. Most MES products and data models are built on these, so learning them makes any MES easier to understand.</p>
<p>There are four resource models, plus the definitions that tie them together:</p>
<table class="facts">
  <tr><th>Model</th><th>Describes</th><th>Examples</th></tr>
  <tr><td><b>Equipment</b></td><td>The physical hierarchy that does the work</td><td>Enterprise &gt; Site &gt; Area &gt; Work centre (line) &gt; Work unit (station)</td></tr>
  <tr><td><b>Material</b></td><td>What is used and made</td><td>Material class, material definition (BRK-A), material lot, sublot</td></tr>
  <tr><td><b>Personnel</b></td><td>Who does the work</td><td>Person, personnel class (Welder), qualification test</td></tr>
  <tr><td><b>Physical asset</b></td><td>The specific physical item, for maintenance</td><td>The serial-numbered robot that is currently installed as "Weld cell 1"</td></tr>
  <tr><td><b>Process / product definition</b></td><td>How things are made</td><td>Process segment (Welding), product segment, operations definition (the routing)</td></tr>
</table>
<h3>Classes and instances</h3>
<p>Each model separates the <b>class</b> (a kind of thing) from the <b>instance</b> (one real thing). "Welder" is a personnel class; Priya is a person who belongs to it. "Steel sheet 2 mm" is a material definition; lot L-4471 is one real lot of it. Rules attach to classes ("only Welders may run Weld cell 1"); records attach to instances.</p>
<h3>Segments</h3>
<p>A <b>process segment</b> is a reusable step ("Weld") saying which classes of equipment, personnel and material it needs. A product's routing is a sequence of segments with the details filled in.</p>`,
      sim: {
        type: "sort",
        title: "ISA-95 object sorting",
        config: {
          prompt: "Which ISA-95 model does this belong to?",
          buckets: [
            { id: "eq", label: "Equipment" },
            { id: "mat", label: "Material" },
            { id: "per", label: "Personnel" },
            { id: "proc", label: "Process / product definition" },
          ],
          items: [
            { text: "Line 2 in the Assembly area", bucket: "eq", why: "Lines are work centres in the equipment hierarchy." },
            { text: "Lot L-4471 of 2 mm steel sheet", bucket: "mat", why: "A material lot is an instance in the material model." },
            { text: "\"Certified welder\" qualification", bucket: "per", why: "Qualifications belong to the personnel model and gate who can do what." },
            { text: "The routing for bracket B: Cut, Bend, Weld, Paint, Assemble, Inspect", bucket: "proc", why: "A routing is an operations definition built from product segments." },
            { text: "Material definition BRK-A \"Steel bracket A\"", bucket: "mat", why: "Material definitions describe a kind of material. Lots are instances of them." },
            { text: "Paint booth 1 (a work unit)", bucket: "eq", why: "Stations and cells are work units in the equipment hierarchy." },
            { text: "Process segment \"Weld\": needs a weld cell, a certified welder, and steel parts", bucket: "proc", why: "Process segments are the reusable building blocks of how things are made." },
            { text: "Priya, badge 102", bucket: "per", why: "A person is an instance in the personnel model." },
            { text: "A sublot: one reel cut from a larger lot", bucket: "mat", why: "Sublots let you split a lot while keeping traceability." },
          ],
        },
      },
      missions: [
        { text: "Sort all nine items into the right ISA-95 model.", goal: "sorted" },
        "For the Weld process segment, name the equipment class, personnel class and material it needs.",
      ],
      quiz: [
        {
          q: "\"Only certified welders may start operations on Weld cell 1.\" Where does this rule attach?",
          options: ["To the person Priya", "To the personnel class (certified welder) and the equipment", "To lot L-4471", "To the ERP"],
          answer: 1,
          explain: "Rules attach to classes so they apply to everyone in them. Records attach to instances.",
        },
        {
          q: "Which is the correct equipment hierarchy, top to bottom?",
          options: ["Site > Enterprise > Line > Area", "Enterprise > Site > Area > Work centre > Work unit", "Work unit > Area > Site", "Area > Enterprise > Work centre"],
          answer: 1,
          explain: "ISA-95 equipment hierarchy: Enterprise, Site, Area, Work centre, Work unit.",
        },
      ],
    },

    // ------------------------------------------------------------------
    {
      id: "eng-datamodel",
      track: "engineer",
      section: ENG,
      title: "The MES data model and genealogy",
      intro: `
<p>Underneath, genealogy is a simple graph:</p>
${pre(`MaterialLot        (id, definition, quantity, status)
LotRelationship    (parentLot, childLot, quantity, operation, time, person)`)}
<p>Every time material is consumed into an operation that produces a lot, the MES writes <b>LotRelationship</b> rows. Trace backward is a recursive query up the parents; trace forward is a recursive query down the children.</p>
<h3>Where it goes wrong</h3>
<ul>
  <li><b>Missed consumption:</b> material was used, but never scanned, so no relationship row exists. The graph has a hole.</li>
  <li><b>Backflushing:</b> the system assumes material was used according to the BOM, without scanning. Quick, but it records the lot that <i>should</i> have been used, not the one that was.</li>
  <li><b>Lot mixing:</b> two lots tipped into one hopper. You need a rule, for example "the hopper holds lot A until 10:42, then lot B", or a new blended lot.</li>
</ul>
<h3>Validate it</h3>
<p>Good MES teams run data quality checks: every produced lot should have inputs that match its BOM. A housing with pigment but no resin is impossible, so a relationship is missing.</p>
<div class="warn">A genealogy gap is dangerous because it is silent. Forward traces just return fewer results, and nobody notices until a recall misses products.</div>`,
      sim: {
        type: "genealogy",
        title: "Genealogy data check",
        config: {
          gap: {
            from: "RS-881",
            to: "MH-203",
            node: "MH-203",
            brief: "Before go-live, an auditor asks you to prove the genealogy is complete. One lot has a hole in its records. Select lots, read what they are <b>made from</b>, and flag the one that cannot be right. Then trace forward from RS-881 and see what the hole hides.",
            explain: "Found it: MH-203 records pigment but no resin. A moulded housing cannot be made without resin, so a consumption was never recorded (probably material tipped into the hopper without a scan). Because of this hole, a forward trace from RS-881 misses MH-203, FG-1042 and the shipment to Cara Retail.",
          },
        },
      },
      missions: [
        { text: "Find and flag the lot with incomplete genealogy.", goal: "gapFound" },
        "Trace forward from RS-881 and note which shipment is missing because of the gap.",
        "Write down a data quality rule that would have caught this automatically.",
      ],
      quiz: [
        {
          q: "What is the main risk of backflushing material consumption?",
          options: ["It is slow", "It records the lot the BOM expected, not the lot actually used, so genealogy can be wrong", "It uses too much disk space", "It cannot work with ERP"],
          answer: 1,
          explain: "Backflushing is fine for cheap untraced items, but not for traceable materials.",
        },
        {
          q: "Which query finds every shipment containing a bad raw lot?",
          options: ["A recursive query over LotRelationship following parent to child", "A count of all lots", "A query over the ERP price list", "A query on operators"],
          answer: 0,
          explain: "Forward trace walks the relationship graph from the bad lot down to its descendants.",
        },
      ],
    },

    // ------------------------------------------------------------------
    {
      id: "eng-erp",
      track: "engineer",
      section: ENG,
      title: "ERP integration: orders down, results up",
      intro: `
<p>The ERP to MES interface is the most important integration in most projects. ISA-95 Part 5 and the <b>B2MML</b> XML schemas define standard messages for it. Even if your systems use JSON or a vendor API, the ideas are the same.</p>
<h3>The main messages</h3>
<table class="facts">
  <tr><th>Direction</th><th>Message</th><th>Content</th></tr>
  <tr><td>ERP to MES</td><td>Master data</td><td>Material definitions, BOMs, routings</td></tr>
  <tr><td>ERP to MES</td><td>ProductionSchedule</td><td>Work orders: product, quantity, due date</td></tr>
  <tr><td>MES to ERP</td><td>Material consumption</td><td>What was used, which lots, how much</td></tr>
  <tr><td>MES to ERP</td><td>ProductionPerformance</td><td>What was made (good, scrap), produced lot IDs</td></tr>
</table>
<h3>Design rules that save you</h3>
<ul>
  <li><b>Master data first:</b> an order for a product the MES does not know will be rejected.</li>
  <li><b>Map code lists:</b> units of measure, reason codes and statuses differ between systems.</li>
  <li><b>Idempotency:</b> every message has a unique ID, and a retry uses the <i>same</i> ID, so duplicates are ignored.</li>
  <li><b>Monitor and alert:</b> a rejected message should page a person, not sit silently in a log.</li>
</ul>`,
      sim: { type: "messages", title: "ERP, MES and machine messages" },
      missions: [
        { text: "Step through the happy path. Click each message to read its payload.", goal: "happyPath" },
        { text: "Diagnose the unit of measure incident.", goal: "diagnosed_uom" },
        { text: "Diagnose the missing work order incident.", goal: "diagnosed_master" },
        { text: "Diagnose the double-counted production incident.", goal: "diagnosed_dup" },
      ],
      quiz: [
        {
          q: "MES retries a confirmation after a timeout. What must be true to avoid double counting?",
          options: ["The retry has a new random ID", "The retry reuses the original message ID and ERP ignores IDs it has already processed", "ERP is restarted", "The quantity is halved"],
          answer: 1,
          explain: "That is idempotency: processing the same message twice has the same effect as once.",
        },
        {
          q: "Which should be sent to the MES before any work orders for a new product?",
          options: ["The sales invoice", "The material definition, BOM and routing", "The production performance", "Nothing"],
          answer: 1,
          explain: "Orders reference master data. Without it they are rejected.",
        },
      ],
    },

    // ------------------------------------------------------------------
    {
      id: "eng-machines",
      track: "engineer",
      section: ENG,
      title: "Machine integration: OPC UA and PackML",
      intro: `
<p>To count parts and see machine status automatically, the MES needs data from the PLCs at level 1 and 2.</p>
<h3>OPC UA</h3>
<p><b>OPC UA</b> is the standard protocol for this. A PLC (or a gateway in front of it) exposes <b>tags</b> (named values, also called nodes) such as <code>Line1.Filler.GoodCount</code>. The MES <b>subscribes</b> to the tags it cares about and is told when they change, rather than asking every second. It is secure (certificates, encryption) and works across vendors. MQTT with a standard payload is a popular alternative for sending data to the cloud.</p>
<h3>The state problem</h3>
<p>Every machine builder used to invent their own status codes: one uses 3 for "running", another uses 7. The MES integrator had to map each machine by hand.</p>
<h3>PackML</h3>
<p><b>PackML</b> (ISA-TR88.00.02) fixes this with a standard <b>state model</b>. Every machine reports the same states with the same numbers: Idle 4, Execute 6, Held 11, Complete 17, Aborted 9 and so on.</p>
<ul>
  <li><b>Acting states</b> (Starting, Holding, Resetting...) are transitions the machine finishes by itself.</li>
  <li><b>Waiting states</b> (Idle, Held, Complete, Stopped, Aborted) wait for a command.</li>
  <li>Only certain <b>commands</b> are valid in each state: you cannot Start from Held.</li>
</ul>
<p>With PackML, the MES can calculate availability and recognise holds the same way for every machine.</p>`,
      sim: { type: "packml", title: "PackML filler state model", config: { target: 20 } },
      missions: [
        { text: "Reset the machine, then Start it and get to <b>Execute</b>.", goal: "state_Execute" },
        { text: "Hold the machine (pretend a jam happened), then Unhold it.", goal: "state_Unholding" },
        { text: "Let it finish the 20 bottles and reach <b>Complete</b>.", goal: "state_Complete" },
        { text: "Send a command that is not valid in the current state and see it rejected.", goal: "rejected" },
        { text: "Abort the machine, then Clear it back to Stopped.", goal: "state_Clearing" },
      ],
      quiz: [
        {
          q: "Why does an MES integrator love PackML?",
          options: ["It makes machines faster", "Every machine reports state with the same model and numbers, so one integration pattern fits all", "It replaces the PLC", "It is free"],
          answer: 1,
          explain: "Standard states mean standard availability and downtime logic.",
        },
        {
          q: "With OPC UA subscriptions, how does the MES learn the good count changed?",
          options: ["It polls every millisecond", "The server notifies it when the value changes", "An operator types it", "It reads the HMI screen"],
          answer: 1,
          explain: "Subscriptions push changes, which is efficient and timely.",
        },
      ],
    },

    // ------------------------------------------------------------------
    {
      id: "eng-events",
      track: "engineer",
      section: ENG,
      title: "Events, historians and where MES stops",
      intro: `
<p>Engineers often ask: "We already have SCADA and a historian. Why do we need an MES?" Each system stores a different kind of data.</p>
<table class="facts">
  <tr><th>System</th><th>Stores</th><th>Example</th></tr>
  <tr><td>Historian</td><td>Time series: a value every second, for years</td><td>Oven temperature 182.4, 182.5, 182.3...</td></tr>
  <tr><td>SCADA / HMI</td><td>The live state and alarms, for control</td><td>"Oven 2 over temperature" alarm</td></tr>
  <tr><td>MES</td><td><b>Events and transactions</b> with business context</td><td>"Batch 47 of BRK-A started on Oven 2 by Priya using lot L-4471"</td></tr>
</table>
<p>The key word is <b>context</b>. The historian knows the temperature at 10:42. Only the MES knows that, at 10:42, Oven 2 was baking batch 47 of product BRK-A. Combine them and you can ask "what was the temperature profile of every batch that later failed inspection?"</p>
<h3>Event-driven design</h3>
<p>Modern MES architectures publish events ("OperationCompleted", "LotConsumed", "MachineStateChanged") on a message bus or a Unified Namespace (often MQTT). Other systems subscribe instead of being called directly. That keeps systems loosely coupled: you can add an analytics tool without changing the MES.</p>`,
      sim: {
        type: "sort",
        title: "Where does this data live?",
        config: {
          prompt: "Which system is the natural home for this data?",
          buckets: [
            { id: "hist", label: "Historian", blurb: "High-volume time series" },
            { id: "scada", label: "SCADA / HMI", blurb: "Live control and alarms" },
            { id: "mes", label: "MES", blurb: "Events with business context" },
          ],
          items: [
            { text: "Spindle vibration sampled 100 times a second", bucket: "hist", why: "High-frequency values are exactly what a historian is built for." },
            { text: "Operator acknowledges a high-pressure alarm", bucket: "scada", why: "Alarm handling is live supervisory control." },
            { text: "Work order WO-5001 completed: 98 good, 2 scrap", bucket: "mes", why: "A production transaction with business context." },
            { text: "Tank level every 5 seconds for the last 3 years", bucket: "hist", why: "Long-term time series storage." },
            { text: "Lot RS-881 consumed into housing lot MH-201", bucket: "mes", why: "Genealogy events are MES data." },
            { text: "Operator presses a button on screen to open a valve", bucket: "scada", why: "Manual control of equipment happens at level 2." },
            { text: "Downtime event: Weld cell, 14 min, reason Material jam", bucket: "mes", why: "Downtime with a reason code and order context is MES." },
            { text: "Motor current trend used to spot bearing wear", bucket: "hist", why: "Trending raw signals over time is a historian job." },
          ],
        },
      },
      missions: [
        { text: "Sort all eight data items into their natural home.", goal: "sorted" },
        "Describe one question you could only answer by combining historian data with MES context.",
      ],
      quiz: [
        {
          q: "What does the MES add that the historian does not have?",
          options: ["More decimal places", "Business context: which order, product, lot and person a time period belongs to", "Faster sampling", "Alarm sounds"],
          answer: 1,
          explain: "Context turns raw signals into answers about products and batches.",
        },
        {
          q: "Why publish MES events on a message bus instead of calling each consumer directly?",
          options: ["It is mandatory in ISA-95", "Systems stay loosely coupled: new consumers subscribe without changing the MES", "It uses less electricity", "Buses are faster than networks"],
          answer: 1,
          explain: "Publish and subscribe decouples producers from consumers.",
        },
      ],
    },

    // ------------------------------------------------------------------
    {
      id: "eng-spc",
      track: "engineer",
      section: ENG,
      title: "SPC and in-process quality",
      intro: `
<p>Inspecting at the end tells you a part is bad after you have made it. <b>Statistical Process Control (SPC)</b> watches the process while it runs, so you can react before it makes scrap.</p>
<h3>The control chart</h3>
<p>Every so often, measure a few parts (a <b>subgroup</b>, here 5) and plot their average. Draw the <b>mean</b> and <b>control limits</b> at 3 standard deviations either side. A stable process stays inside the limits and wanders randomly around the mean.</p>
<h3>Rules that signal a problem</h3>
<ul>
  <li><b>Rule 1:</b> one point outside a control limit. Something unusual happened.</li>
  <li><b>Rule 2:</b> a run of points (we use 7) on the same side of the mean. The process has shifted, for example from tool wear.</li>
</ul>
<h3>Do not tamper</h3>
<p>Adjusting the machine every time a point moves a little (<b>tampering</b>) actually makes variation worse. Only react to real signals.</p>
<div class="tip">Control limits come from the process, not the drawing. A process can be in control and still out of specification, and the reverse.</div>
<p>In an MES, SPC is usually built in: the MES prompts the operator for measurements at the right frequency, plots them, and can put the order on hold when a rule breaks.</p>`,
      sim: { type: "spc", title: "Control chart: hole position" },
      missions: [
        { text: "Watch the chart. Click the point that breaks rule 1.", goal: "flagRule1" },
        { text: "Later the process shifts. Click a point that completes a run of 7 above the mean (rule 2).", goal: "flagRule2" },
        { text: "Adjust the process once it has really shifted.", goal: "adjusted" },
        "<b>Bonus:</b> finish with no false alarms.",
      ],
      quiz: [
        {
          q: "Seven points in a row are above the mean, all inside the limits. What does it mean?",
          options: ["Nothing, they are inside the limits", "The process mean has probably shifted", "The limits are wrong", "Measurement is perfect"],
          answer: 1,
          explain: "A run that long on one side is very unlikely by chance.",
        },
        {
          q: "What is tampering?",
          options: ["Changing the chart colours", "Adjusting a stable process in response to normal variation, which increases variation", "Recording fake values", "Using too many rules"],
          answer: 1,
          explain: "Only react to signals, not to noise.",
        },
      ],
    },

    // ------------------------------------------------------------------
    {
      id: "eng-ebr",
      track: "engineer",
      section: ENG,
      title: "Electronic batch records and e-signatures",
      intro: `
<p>In regulated industries (pharmaceuticals, medical devices, food), the record of how a batch was made is a legal document. On paper it is a <b>batch record</b>; in an MES it is an <b>Electronic Batch Record (eBR)</b>.</p>
<h3>21 CFR Part 11</h3>
<p>The US FDA rule for electronic records (Europe has a similar rule, EU GMP Annex 11). In short:</p>
<ul>
  <li><b>Unique users:</b> every person has their own login. No sharing.</li>
  <li><b>Electronic signatures</b> record <b>who</b> signed, <b>when</b>, and the <b>meaning</b> (performed, verified, approved). They need re-entering a password at the moment of signing.</li>
  <li><b>Audit trail:</b> every create, change and delete is recorded with old value, new value, who, when and why. It cannot be edited or switched off.</li>
  <li><b>Validation:</b> the system must be proven to work as intended (more in the manager track).</li>
</ul>
<h3>Review by exception</h3>
<p>The eBR enforces limits as data is entered. If a value is out of range, it demands a <b>deviation</b> on the spot. QA then reviews only the exceptions, instead of reading every page, which cuts batch release time from days to hours.</p>
<p>In the simulation the password is <code>mes123</code>. Try entering an out-of-range weight such as 51.2 kg.</p>`,
      sim: { type: "ebr", title: "Electronic batch record" },
      missions: [
        { text: "Sign the line clearance step as an operator.", goal: "stepSigned" },
        { text: "Enter an out-of-limits dispense weight and see the MES stop you.", goal: "outOfLimits" },
        { text: "Raise a deviation for it, then complete the step.", goal: "deviationRaised" },
        { text: "Try to approve the batch as an operator.", goal: "fourEyesBlocked" },
        { text: "Approve the batch as QA.", goal: "qaApproved" },
        { text: "Open the audit trail and read what it captured.", goal: "auditViewed" },
        { text: "<b>Bonus:</b> correct a recorded value and see how the change is audited.", goal: "valueCorrected" },
      ],
      quiz: [
        {
          q: "What must an electronic signature record under Part 11?",
          options: ["Only the name", "The signer, date and time, and the meaning of the signature", "The signer's salary", "Just a tick box"],
          answer: 1,
          explain: "Who, when and what the signature means.",
        },
        {
          q: "An operator mistyped a value. What is the right way to fix it?",
          options: ["Delete the record and start again", "Correct it with a reason; the audit trail keeps old and new values", "Ask IT to edit the database", "Leave it"],
          answer: 1,
          explain: "Nothing disappears. Changes are recorded with a reason.",
        },
      ],
    },

    // ------------------------------------------------------------------
    {
      id: "eng-capstone",
      track: "engineer",
      section: ENG,
      title: "Capstone: the go-live incident list",
      intro: `
<p>It is the first week after go-live on a new site. The support queue has four incidents. Your job is to find the root cause of each from the logs.</p>
<p>Use everything from this track:</p>
<ul>
  <li>Master data and code list mapping between ERP and MES.</li>
  <li>Idempotent messages and retries.</li>
  <li>Machine states and what they mean for counts.</li>
  <li>Genealogy and what every consumption message must carry.</li>
</ul>
<div class="tip">Read the evidence carefully: timestamps, IDs and field names. In real incidents, the answer is almost always in the logs, and usually in the boring part.</div>`,
      sim: {
        type: "messages",
        title: "Go-live incidents",
        config: {
          incidents: [
            {
              id: "lot",
              title: "Recall test: ERP cannot show which steel lot went into FG-8120",
              evidence: `MES outbound log 11:02:15
<ProductionPerformance>
  <MaterialConsumedActual>
    <MaterialDefinitionID>STEEL-2MM</MaterialDefinitionID>
    <Quantity unit="M2">42</Quantity>
  </MaterialConsumedActual>
</ProductionPerformance>
MES lot table: FG-8120 parents = [L-6612]`,
              options: ["The steel had no lot number", "MES knows the lot, but the consumption message mapping leaves out MaterialLotID, so ERP's genealogy is incomplete", "ERP deletes lot numbers", "The operator scanned the wrong lot"],
              answer: 1,
              explain: "MES has the relationship (parents = L-6612), but the interface never sends MaterialLotID. Fix the mapping and re-send the missing confirmations.",
            },
            {
              id: "count",
              title: "Line 4 OEE shows 140% performance after go-live",
              evidence: `OPC UA subscription log, Line4.Filler
08:00:00 State=6 (Execute)  GoodCount=0
08:00:10 GoodCount=20
08:00:10 GoodCount=20   (duplicate notification after reconnect)
MES counter logic: count += newValue - lastValueSeenBeforeReconnect`,
              options: ["The filler is really that fast", "After an OPC UA reconnect, the MES uses a stale previous value and adds the same delta twice: counts must be calculated from the cumulative counter, not by summing notifications", "Performance can exceed 100% normally", "The ideal cycle time is too slow"],
              answer: 1,
              explain: "Counters should be cumulative and differenced against the last processed value, and reconnects must re-read the current value before counting.",
            },
            {
              id: "tz",
              title: "Night shift orders appear as completed the day before",
              evidence: `MES (site in Chicago, local time):  WO-7710 completed 2026-12-15 01:30
Message sent:                         <EndTime>2026-12-15T01:30:00</EndTime>
ERP (stores UTC):                     interpreted as 01:30 UTC = 19:30 on 14 Dec local`,
              options: ["The night shift lied", "Timestamps are sent without a time zone, so ERP assumes UTC: always send ISO 8601 with an offset or Z", "ERP is in the wrong country", "The clock battery is flat"],
              answer: 1,
              explain: "Send timestamps with their offset (for example 2026-12-15T01:30:00-06:00) or convert to UTC with a Z.",
            },
            {
              id: "status",
              title: "Orders stuck as \"In process\" in ERP even after completion",
              evidence: `MES status sent:   "COMPLETE"
ERP status values: REL (released), PCNF (partially confirmed), CNF (confirmed), TECO (technically complete)
ERP inbound log:   status "COMPLETE" not recognised, status unchanged`,
              options: ["ERP needs a restart", "Status code lists are not mapped: MES COMPLETE must be translated to the ERP's CNF", "The order was never released", "Completion is not possible in ERP"],
              answer: 1,
              explain: "Like units of measure, statuses come from different code lists and need an explicit mapping.",
            },
          ],
        },
      },
      missions: [
        { text: "Diagnose the missing lot incident.", goal: "diagnosed_lot" },
        { text: "Diagnose the 140% performance incident.", goal: "diagnosed_count" },
        { text: "Diagnose the night shift date incident.", goal: "diagnosed_tz" },
        { text: "Diagnose the stuck status incident.", goal: "diagnosed_status" },
        "For each incident, write one automated test or monitor that would have caught it before go-live.",
      ],
      quiz: [
        {
          q: "Three of these incidents share one root idea. What is it?",
          options: ["Hardware failure", "Two systems use different code lists or formats and the interface does not translate them", "Operator error", "Not enough servers"],
          answer: 1,
          explain: "Units, statuses and time zones: integration is mostly about agreeing what things mean.",
        },
        {
          q: "What is the best way to compute production counts from a machine?",
          options: ["Add one every time any notification arrives", "Use a cumulative counter and take the difference from the last processed value, re-reading after reconnects", "Ask the operator", "Estimate from the ideal cycle time"],
          answer: 1,
          explain: "Cumulative counters are robust to duplicate or missed notifications.",
        },
      ],
    },

    // ==================================================================
    // MANAGER TRACK
    // ==================================================================
    {
      id: "mgr-why",
      track: "manager",
      section: MGR,
      title: "Why factories buy an MES",
      intro: `
<p>An MES is a big investment, so start with the problems it solves, and how you would measure them. Common pains:</p>
<ul>
  <li>"We do not know what is happening on the floor until the next morning."</li>
  <li>"A recall would take us a week and cost a fortune."</li>
  <li>"Our OEE numbers are made up on spreadsheets."</li>
  <li>"Orders ship late and nobody knows why."</li>
  <li>"Auditors find gaps in our paper records."</li>
</ul>
<h3>Turn pains into KPIs</h3>
<p>Every pain should map to a measurable <b>key performance indicator</b> with a baseline today and a target. That is what makes the business case credible and lets you prove success later.</p>
<table class="facts">
  <tr><th>KPI</th><th>Measures</th></tr>
  <tr><td>OEE</td><td>Equipment effectiveness: availability, performance, quality</td></tr>
  <tr><td>First pass yield / scrap rate</td><td>Quality: parts right first time</td></tr>
  <tr><td>On-time delivery</td><td>Orders shipped when promised</td></tr>
  <tr><td>Traceability time</td><td>How long to identify every affected product in a recall</td></tr>
  <tr><td>Batch release time</td><td>How long from end of production to QA release</td></tr>
</table>
<div class="warn">If you cannot say which KPI an MES feature improves, question whether you need it in phase one.</div>`,
      sim: {
        type: "sort",
        title: "Which KPI shows the pain?",
        config: {
          prompt: "Which KPI would show progress on this problem?",
          buckets: [
            { id: "oee", label: "OEE" },
            { id: "fpy", label: "First pass yield / scrap" },
            { id: "otd", label: "On-time delivery" },
            { id: "trace", label: "Traceability / release time" },
          ],
          items: [
            { text: "Machines stand idle waiting for material and nobody notices", bucket: "oee", why: "Waiting is an availability loss, part of OEE." },
            { text: "One in ten housings is rejected at final inspection", bucket: "fpy", why: "Rejects reduce first pass yield." },
            { text: "Customers complain that orders arrive late", bucket: "otd", why: "That is exactly what on-time delivery measures." },
            { text: "A supplier warns of a bad lot and it takes 5 days to find affected products", bucket: "trace", why: "Traceability time measures recall readiness." },
            { text: "Lines run slower than their rated speed for most of the shift", bucket: "oee", why: "Running below rated speed is a performance loss in OEE." },
            { text: "QA spends three days reviewing paper batch records before release", bucket: "trace", why: "Batch release time improves with electronic records and review by exception." },
            { text: "Parts are reworked twice before they pass", bucket: "fpy", why: "Rework means not right first time." },
            { text: "Planners promise dates without knowing real line status", bucket: "otd", why: "Better visibility of real status improves delivery promises." },
          ],
        },
      },
      missions: [
        { text: "Match all eight problems to the KPI that would show progress.", goal: "sorted" },
        "Pick the two pains most relevant to a factory you know, and write down how you would measure the baseline today.",
      ],
      quiz: [
        {
          q: "Why measure a baseline before the MES project starts?",
          options: ["Because the vendor asks", "Without it, you cannot prove the improvement or the return on investment", "It is a legal requirement", "To decide the colour of the screens"],
          answer: 1,
          explain: "No baseline, no proof.",
        },
        {
          q: "Which problem is an MES least likely to fix on its own?",
          options: ["Paper records full of gaps", "No real-time view of the floor", "A product design that is hard to manufacture", "Slow recalls"],
          answer: 2,
          explain: "An MES reveals and records problems; it does not redesign products.",
        },
      ],
    },

    // ------------------------------------------------------------------
    {
      id: "mgr-roi",
      track: "manager",
      section: MGR,
      title: "Building the business case",
      intro: `
<p>The business case answers: is this worth the money? It needs benefits, costs and a way to compare them over time.</p>
<h3>Benefits</h3>
<ul>
  <li><b>More output</b> from higher OEE: each extra point is extra sellable product from the same lines.</li>
  <li><b>Less scrap</b>: material and labour you no longer throw away.</li>
  <li><b>Less paperwork</b>: hours saved recording, typing up and searching.</li>
  <li><b>Risk reduction</b>: smaller recalls, smoother audits. Real, but harder to put a number on.</li>
</ul>
<h3>Costs</h3>
<p>Upfront: licences, implementation partner, internal team time, hardware, training, validation. Every year: subscriptions or support, hosting, an internal support team.</p>
<h3>Measures</h3>
<ul>
  <li><b>Payback period</b>: how many months until savings cover the cost.</li>
  <li><b>NPV</b> (net present value): all future cash, discounted because money later is worth less than money now. Positive means worth doing.</li>
</ul>
<div class="warn">Be honest about <b>ramp-up</b>: benefits do not start on day one. People are learning and processes are settling. Cases that assume full benefits immediately are the ones that disappoint.</div>`,
      sim: { type: "roi", title: "Business case calculator" },
      missions: [
        { text: "Find a realistic set of numbers where the 5-year NPV is positive.", goal: "npv>0" },
        { text: "Find a combination with a payback under 36 months.", goal: "paybackMonths<=36" },
        "Which single slider changes the result the most? That is the assumption to test hardest.",
        { text: "<b>Bonus:</b> switch off the year 1 ramp-up and see how much more optimistic it looks.", goal: "rampOff" },
      ],
      quiz: [
        {
          q: "NPV is negative but payback is 4 years on a 5-year view. What does it tell you?",
          options: ["The project definitely makes money", "Once you account for the time value of money, the benefits do not quite cover the costs over 5 years", "NPV is wrong", "Payback is wrong"],
          answer: 1,
          explain: "Discounting reduces the value of later savings.",
        },
        {
          q: "What is the most common way MES business cases go wrong?",
          options: ["Too much detail", "Optimistic benefits that start immediately, with no ramp-up", "Using NPV", "Including training costs"],
          answer: 1,
          explain: "Benefits build over time. Plan for it.",
        },
      ],
    },

    // ------------------------------------------------------------------
    {
      id: "mgr-buy",
      track: "manager",
      section: MGR,
      title: "Buy, configure or build?",
      intro: `
<p>There are three broad ways to get an MES:</p>
<table class="facts">
  <tr><th>Approach</th><th>What it is</th><th>Good when</th><th>Watch out for</th></tr>
  <tr><td><b>Buy</b> a standard suite</td><td>A big MES product with modules for everything</td><td>Complex, regulated, multi-site operations</td><td>High cost, long projects, heavy customisation temptation</td></tr>
  <tr><td><b>Configure</b> a platform</td><td>Low-code MES or industrial apps platform</td><td>Mid-size plants that want speed and flexibility</td><td>Needs discipline so every plant does not build its own version</td></tr>
  <tr><td><b>Build</b> in-house</td><td>Your developers write it</td><td>Truly unique processes and a strong software team</td><td>You own validation, support and upgrades forever</td></tr>
</table>
<h3>Questions to ask</h3>
<ul>
  <li>How standard are our processes? Most factories are less unique than they think.</li>
  <li>Do we need regulatory features (audit trail, e-signatures) out of the box?</li>
  <li>Who will support it at 3 a.m. in five years' time?</li>
  <li>Cloud or on-premise? What happens if the internet link to the plant goes down?</li>
</ul>
<div class="tip">"Configure, don't customise." Changing a product's code makes every future upgrade expensive.</div>`,
      sim: {
        type: "sort",
        title: "Which approach fits?",
        config: {
          prompt: "Which approach fits this company best?",
          buckets: [
            { id: "buy", label: "Buy a standard suite" },
            { id: "cfg", label: "Configure a platform" },
            { id: "build", label: "Build in-house" },
          ],
          items: [
            { text: "Global pharma company, 12 sites, strict FDA validation, large IT department", bucket: "buy", why: "Scale and regulation favour a proven suite with validation support." },
            { text: "Single 80-person plant that wants OEE and order tracking live in 3 months", bucket: "cfg", why: "A configurable platform gets value quickly without a huge project." },
            { text: "Semiconductor fab with a world-class software team and a unique process", bucket: "build", why: "Unique processes and strong developers can justify building." },
            { text: "Mid-size food company, 3 sites, small IT team, wants to grow module by module", bucket: "cfg", why: "Low-code lets a small team add capability step by step." },
            { text: "Aerospace supplier needing full genealogy, eBR and certified electronic signatures", bucket: "buy", why: "Deep compliance features out of the box matter more than speed." },
            { text: "Startup making a new kind of battery, process changing every month", bucket: "build", why: "When the process itself is the invention and changes constantly, building can make sense, if you accept the support cost." },
          ],
        },
      },
      missions: [
        { text: "Match all six companies to the approach that fits them best.", goal: "sorted" },
        "Which approach would suit your own organisation, and what is the biggest risk with it?",
      ],
      quiz: [
        {
          q: "What does \"configure, don't customise\" protect you from?",
          options: ["Training costs", "Expensive, risky upgrades because the product's code was changed", "Licence audits", "Cloud outages"],
          answer: 1,
          explain: "Customised code has to be re-done or re-tested at every upgrade.",
        },
        {
          q: "What is the long-term cost most often forgotten when building in-house?",
          options: ["Coffee", "Support, upgrades and validation for as long as you use it", "Laptops", "The first demo"],
          answer: 1,
          explain: "Building is a commitment to own the software for its whole life.",
        },
      ],
    },

    // ------------------------------------------------------------------
    {
      id: "mgr-scope",
      track: "manager",
      section: MGR,
      title: "Scoping: which modules first?",
      intro: `
<p>An MES can do a lot: order tracking, material and genealogy, quality and SPC, OEE and downtime, scheduling, maintenance, labour, eBR, warehouse logistics. Trying to do it all at once is the classic way to fail.</p>
<h3>Phase one: the foundation</h3>
<p>Start with what everything else depends on, and what gives quick, visible value:</p>
<ul>
  <li><b>Order tracking and dispatch</b>: the backbone that all other data hangs on.</li>
  <li><b>Downtime and OEE capture</b>: fast, visible improvement that builds support.</li>
  <li>Anything you are <b>legally required</b> to do, such as genealogy for a medical device maker.</li>
</ul>
<h3>Later phases</h3>
<p>Add advanced features once the basics are trusted and the data is clean: SPC, maintenance integration, advanced scheduling, labour management.</p>
<div class="tip">Advanced scheduling built on top of inaccurate tracking data produces confident-looking but wrong schedules. Get the data right first.</div>
<p>For the exercise, imagine a <b>mid-size medical device maker</b> with paper records, frequent unplanned downtime and an FDA audit next year.</p>`,
      sim: {
        type: "sort",
        title: "Phase one or later?",
        config: {
          prompt: "For the medical device maker, does this belong in phase one or later?",
          buckets: [
            { id: "p1", label: "Phase one", blurb: "Foundation and must-haves" },
            { id: "later", label: "Later phase", blurb: "Builds on clean data" },
          ],
          items: [
            { text: "Work order tracking and dispatch", bucket: "p1", why: "Every other module depends on knowing which order is running where." },
            { text: "Downtime capture with reason codes and OEE", bucket: "p1", why: "Quick visible value, and they have frequent unplanned downtime." },
            { text: "Lot genealogy and material scanning", bucket: "p1", why: "Medical device regulations require traceability, and the FDA audit is coming." },
            { text: "Electronic signatures and audit trail for production records", bucket: "p1", why: "Replacing paper records in a regulated plant needs these from the start." },
            { text: "Finite capacity advanced scheduling", bucket: "later", why: "Scheduling needs accurate tracking data first." },
            { text: "Integration with the maintenance system for automatic work requests", bucket: "later", why: "Valuable once downtime data is trusted." },
            { text: "Labour performance dashboards per operator", bucket: "later", why: "Sensitive and needs trust; not needed for the foundation." },
            { text: "Automated SPC with machine-measured data", bucket: "later", why: "Useful, but needs the basics and machine integration first." },
          ],
        },
      },
      missions: [
        { text: "Decide phase one or later for all eight modules.", goal: "sorted" },
        "Write a one-sentence scope statement for phase one that an operator would understand.",
      ],
      quiz: [
        {
          q: "Why is order tracking almost always in phase one?",
          options: ["It is the cheapest", "It is the backbone: downtime, quality and genealogy data all attach to an order", "Operators like it", "Vendors insist"],
          answer: 1,
          explain: "Context comes from knowing which order was running.",
        },
        {
          q: "What is the risk of putting advanced scheduling in phase one?",
          options: ["Schedules will be built on inaccurate data and lose people's trust", "It is too cheap", "It is illegal", "Nothing"],
          answer: 0,
          explain: "Garbage in, confident garbage out.",
        },
      ],
    },

    // ------------------------------------------------------------------
    {
      id: "mgr-rollout",
      track: "manager",
      section: MGR,
      title: "Rollout strategy: pilot first",
      intro: `
<p>How you go live matters as much as what you buy.</p>
<h3>Big bang versus phased</h3>
<p>A <b>big bang</b> switches every line and site at once. Any problem stops the whole business, and support is spread thin. A <b>phased</b> rollout starts with a <b>pilot</b> line, learns, then spreads.</p>
<h3>A proven sequence</h3>
<ol>
  <li><b>Baseline:</b> map today's processes and measure the KPIs.</li>
  <li><b>Configure</b> the system for one pilot line.</li>
  <li><b>Train</b> the people on that line before go-live.</li>
  <li><b>Go live</b> on the pilot, with extra support on the floor ("hypercare").</li>
  <li><b>Stabilise and measure</b> against the baseline. Fix what is wrong.</li>
  <li><b>Roll out</b> to the rest of the site.</li>
  <li>Build a <b>template</b> and roll out to other sites, changing as little as possible per site.</li>
</ol>
<h3>Choosing the pilot</h3>
<p>Pick a line that is representative (so lessons carry over), with a supportive supervisor, but not the most critical line in the plant.</p>`,
      sim: { type: "rollout", title: "Rollout planner" },
      missions: [
        { text: "Build a rollout plan and evaluate it.", goal: "planEvaluated" },
        { text: "Find a plan with no issues.", goal: "goodPlan" },
        "Name a line in a factory you know that would make a good pilot, and why.",
      ],
      quiz: [
        {
          q: "What makes a good pilot line?",
          options: ["The most critical, highest-volume line", "A representative line with a supportive team, where problems will not stop the business", "The newest line, which is not like the others", "Whichever line is cheapest"],
          answer: 1,
          explain: "Representative enough to learn from, safe enough to fail on.",
        },
        {
          q: "Why build a template before going to other sites?",
          options: ["To make each site different", "So sites share the same configuration and processes, which cuts cost and makes support and upgrades easier", "Templates are free", "Auditors require it"],
          answer: 1,
          explain: "Every site-specific variation costs money for the life of the system.",
        },
      ],
    },

    // ------------------------------------------------------------------
    {
      id: "mgr-change",
      track: "manager",
      section: MGR,
      title: "Change management, training and validation",
      intro: `
<p>Most MES projects that fail do not fail because of the software. They fail because people do not use it, or use it badly. Operators who see the MES as "management spying on us" will find workarounds.</p>
<h3>Change management</h3>
<ul>
  <li>Explain <b>why</b>: what problem it fixes for <i>them</i>, such as no more paperwork at the end of the shift, or proof of the good work they do.</li>
  <li>Involve operators early: let key users test screens and suggest changes.</li>
  <li>Have <b>champions</b> (super-users) on every shift to help their colleagues.</li>
  <li>Show the data is used to fix problems, not to blame people.</li>
</ul>
<h3>Validation</h3>
<p>Validation is proving the system does what it should. In regulated industries it is required (often following the GAMP 5 guide); everywhere else it is just good practice:</p>
<ul>
  <li><b>Requirements</b> written down and agreed.</li>
  <li><b>Testing</b> each requirement, with evidence.</li>
  <li><b>Traceability</b> from each requirement to its test.</li>
  <li><b>Change control</b>: after go-live, changes are assessed, tested and approved before they are made.</li>
</ul>`,
      sim: {
        type: "sort",
        title: "People or proof?",
        config: {
          prompt: "Is this mainly change management (people) or validation (proof)?",
          buckets: [
            { id: "people", label: "Change management (people)" },
            { id: "proof", label: "Validation (proof)" },
          ],
          items: [
            { text: "Appoint a super-user on every shift", bucket: "people", why: "Champions help colleagues adopt the system." },
            { text: "Write a test script for \"block lots on quality hold\" and record the result", bucket: "proof", why: "Testing a requirement with evidence is validation." },
            { text: "Run a town hall explaining why the paper travellers are going away", bucket: "people", why: "Explaining why is the heart of change management." },
            { text: "Link every requirement to the test that proves it", bucket: "proof", why: "Requirements traceability is a validation deliverable." },
            { text: "Let operators try the screens early and act on their feedback", bucket: "people", why: "Involvement builds ownership." },
            { text: "Assess, test and approve a change to a reason code list before releasing it", bucket: "proof", why: "That is change control, part of keeping the system validated." },
            { text: "Share a weekly win: \"downtime on Line 2 down 20% thanks to your reason codes\"", bucket: "people", why: "Showing the data is used to fix problems builds trust." },
          ],
        },
      },
      missions: [
        { text: "Sort all seven activities.", goal: "sorted" },
        "Write the one-sentence answer you would give an operator who asks: \"Is this just a way to watch us?\"",
      ],
      quiz: [
        {
          q: "What is the most common root cause of MES project failure?",
          options: ["Slow servers", "People not adopting it or working around it", "Too few reports", "Wrong font"],
          answer: 1,
          explain: "Adoption is everything. Software that is bypassed has no value.",
        },
        {
          q: "After go-live, someone wants to change how scrap is calculated. In a validated system, what happens?",
          options: ["IT changes it that afternoon", "It goes through change control: assess impact, test, approve, then release", "It cannot ever be changed", "Operators vote"],
          answer: 1,
          explain: "Change control keeps the system in its validated state.",
        },
      ],
    },

    // ------------------------------------------------------------------
    {
      id: "mgr-capstone",
      track: "manager",
      section: MGR,
      title: "Capstone: recommend a vendor and a plan",
      intro: `
<p>You are advising the board of <b>Medora Devices</b>. Read the brief in the simulation, then use a <b>weighted scoring matrix</b> to recommend an option.</p>
<h3>How weighted scoring works</h3>
<ol>
  <li>List the criteria that matter.</li>
  <li>Give each a <b>weight</b> from the brief: what matters most to <i>this</i> company?</li>
  <li>Score each option against each criterion (done for you here, from vendor demos and reference calls).</li>
  <li>Multiply and add up. The highest total wins, if the weights are honest.</li>
</ol>
<div class="warn">Set the weights from the brief <b>before</b> looking at who wins. Tweaking weights until your favourite comes out on top is a common, and very visible, trap.</div>
<p>Then answer the questions about the rollout plan you would propose.</p>`,
      sim: {
        type: "vendor",
        title: "Vendor scoring",
        config: {
          brief: "Medora Devices makes surgical instruments at one site with 6 lines, and plans a second site in two years. They are FDA regulated, so audit trails and e-signatures are <b>essential</b>. The IT team is just 3 people and wants to avoid running servers, so <b>ease of configuration</b> and <b>cloud hosting</b> matter a lot. The budget is moderate. Fancy features they will not use are worth little.",
          answer: "flow",
          why: {
            omni: "OmniMES would work, but it is expensive, hard for a 3-person IT team to configure, and weak on cloud. It is over-sized for Medora.",
            lite: "LineLite fails the essential compliance requirement: no proper audit trail or e-signatures. Never pick an option that fails a must-have.",
            build: "Building in-house with a 3-person IT team, while also owning FDA validation, is very high risk.",
          },
        },
      },
      missions: [
        { text: "Set the weights to match the brief.", goal: "weightsChanged" },
        { text: "Recommend the option that fits Medora, with your weights supporting it.", goal: "vendorCorrect" },
        "Write two sentences for the board: what you recommend and why.",
      ],
      quiz: [
        {
          q: "LineLite scores well on cost and ease, but 1 out of 5 on compliance. Medora is FDA regulated. What should you do?",
          options: ["Pick it, it is cheapest", "Rule it out: it fails a must-have, whatever its total score", "Give compliance a weight of 0", "Ask the vendor to add it later"],
          answer: 1,
          explain: "Must-haves are pass or fail gates, applied before scoring.",
        },
        {
          q: "Which rollout plan suits Medora best?",
          options: ["Big bang on all 6 lines on one weekend", "Pilot on one representative line, stabilise, roll out to the site, then use the template for the second site", "Wait for the second site and do both at once", "Let each line choose its own system"],
          answer: 1,
          explain: "Pilot, prove, spread, then template. Exactly the pattern from the rollout lesson.",
        },
        {
          q: "What should be measured before go-live to prove success to the board later?",
          options: ["Nothing", "Baseline KPIs such as OEE, scrap, batch release time and traceability time", "The number of screens", "The vendor's share price"],
          answer: 1,
          explain: "Baselines turn \"we think it helped\" into evidence.",
        },
      ],
    },
  ];
})();
