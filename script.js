(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function el(tag, attrs, html) {
    var e = document.createElement(tag);
    for (var k in (attrs || {})) e.setAttribute(k, attrs[k]);
    if (html != null) e.innerHTML = html;
    return e;
  }

  /* ---------- Theme (remembered, with safe storage) ---------- */
  var root = document.documentElement, themeBtn = $("#themeBtn");
  function setTheme(t) {
    root.setAttribute("data-theme", t);
    themeBtn.setAttribute("aria-pressed", String(t === "dark"));
    themeBtn.textContent = t === "dark" ? "Light mode" : "Dark mode";
    try { localStorage.setItem("hci-theme", t); } catch (e) {}
  }
  var saved = null;
  try { saved = localStorage.getItem("hci-theme"); } catch (e) {}
  setTheme(saved || (window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
  themeBtn.addEventListener("click", function () { setTheme(root.getAttribute("data-theme") === "dark" ? "light" : "dark"); });

  /* ---------- Mobile menu ---------- */
  var menuBtn = $("#menuBtn"), nav = $("#nav");
  menuBtn.addEventListener("click", function () {
    var open = nav.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(open));
  });
  $$("#nav a").forEach(function (a) {
    a.addEventListener("click", function () { nav.classList.remove("open"); menuBtn.setAttribute("aria-expanded", "false"); });
  });

  /* ---------- Active nav link while scrolling ---------- */
  var links = $$("#nav a");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          links.forEach(function (l) {
            if (l.getAttribute("href") === "#" + en.target.id) l.setAttribute("aria-current", "true");
            else l.removeAttribute("aria-current");
          });
        }
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    ["home", "concepts", "heuristics", "trends", "quiz", "about"].forEach(function (id) { io.observe(document.getElementById(id)); });
  }

  /* ---------- Generic accessible tab list (arrow keys, roving tabindex) ---------- */
  function tabs(container, items, render, label) {
    var btns = [];
    items.forEach(function (it, i) {
      var b = el("button", { type: "button", "class": "chip", role: "tab", "aria-selected": "false", tabindex: "-1" }, label(it));
      b.addEventListener("click", function () { select(i, false); });
      b.addEventListener("keydown", function (e) {
        var vertical = container.getAttribute("aria-orientation") === "vertical";
        var next = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (e.key === "Home") next = -999; if (e.key === "End") next = 999;
        if (!next || (vertical && (e.key === "ArrowLeft" || e.key === "ArrowRight") && false)) return;
        e.preventDefault();
        var n = next === -999 ? 0 : next === 999 ? btns.length - 1 : (i + next + btns.length) % btns.length;
        select(n, true);
      });
      btns.push(b); container.appendChild(b);
    });
    function select(i, focus) {
      btns.forEach(function (b, j) {
        b.setAttribute("aria-selected", String(i === j));
        b.tabIndex = i === j ? 0 : -1;
      });
      render(items[i], i);
      if (focus) btns[i].focus();
    }
    select(0, false);
  }

  /* ---------- 1. Timeline ---------- */
  var timeline = [
    { y: "1963", t: "Sketchpad", d: "Ivan Sutherland's Sketchpad let a person draw directly on a screen with a light pen. It is often called the first interactive graphical interface and the start of direct manipulation." },
    { y: "1968", t: "Engelbart's demo", d: "Douglas Engelbart demonstrated the mouse, windows, hypertext and collaborative editing in what became known as \"the mother of all demos\"." },
    { y: "1973–81", t: "Xerox Alto & Star", d: "Xerox PARC built the Alto and later the Star, which popularized the graphical desktop with windows, icons, menus and a pointer (WIMP)." },
    { y: "1984", t: "Macintosh", d: "Apple's Macintosh brought the graphical user interface to the mass market and made consistency and direct manipulation everyday ideas." },
    { y: "1990s", t: "The Web", d: "The World Wide Web put interfaces in front of billions of non-expert users. Usability engineering and heuristic evaluation became standard practice." },
    { y: "2007", t: "Multi-touch phones", d: "The iPhone made multi-touch gestures mainstream, shifting HCI toward mobile, context and finger-sized targets." },
    { y: "2010s", t: "Voice & wearables", d: "Voice assistants, smartwatches and smart speakers moved interaction beyond the screen and keyboard." },
    { y: "2020s", t: "AI & spatial computing", d: "Generative AI, AR/VR headsets and multimodal systems raise new questions about trust, control, transparency and ethics." }
  ];
  var tlPanel = $("#timelinePanel");
  tabs($("#timeline"), timeline, function (it) {
    tlPanel.innerHTML = "<h4>" + it.y + ": " + it.t + "</h4><p>" + it.d + "</p>";
  }, function (it) { return it.y; });

  /* ---------- 2. Norman's action cycle ---------- */
  var stages = [
    { n: "Goal", side: "exec", d: "The user forms the goal: what they want to achieve.", ex: "\"I want to send this photo to my friend.\"", tip: "Make the system's purpose obvious at first sight." },
    { n: "Plan", side: "exec", d: "The user decides which action sequence could reach the goal.", ex: "\"I'll open the chat and attach the photo.\"", tip: "Use familiar patterns and words so plans come easily." },
    { n: "Specify", side: "exec", d: "The user works out the exact actions to take.", ex: "\"Tap the paperclip, then choose the gallery.\"", tip: "Show visible signifiers: labeled, recognizable controls." },
    { n: "Perform", side: "exec", d: "The user carries out the action on the interface.", ex: "Tapping the paperclip icon.", tip: "Make controls large, reachable and responsive." },
    { n: "Perceive", side: "eval", d: "The user notices what the system did in response.", ex: "A thumbnail appears in the message box.", tip: "Give immediate, visible feedback." },
    { n: "Interpret", side: "eval", d: "The user makes sense of what they perceived.", ex: "\"The photo is attached, but not yet sent.\"", tip: "Use clear wording and states that are easy to read." },
    { n: "Compare", side: "eval", d: "The user compares the outcome with the original goal.", ex: "\"The friend received it, so I'm done.\"", tip: "Confirm success, or explain what went wrong and how to fix it." }
  ];
  var cyc = $("#cycle"), cpanel = $("#cyclePanel");
  stages.forEach(function (s, i) {
    var li = el("li", { "class": s.side });
    var b = el("button", { type: "button", "aria-pressed": "false" }, (i + 1) + ". " + s.n);
    b.addEventListener("click", function () {
      $$("button", cyc).forEach(function (x) { x.setAttribute("aria-pressed", "false"); });
      b.setAttribute("aria-pressed", "true");
      cpanel.innerHTML = "<h4>" + (i + 1) + ". " + s.n + " <span class=\"muted\">(" + (s.side === "exec" ? "Gulf of Execution" : "Gulf of Evaluation") + ")</span></h4>" +
        "<p>" + s.d + "</p><p><strong>Example:</strong> " + s.ex + "</p><p><strong>Design tip:</strong> " + s.tip + "</p>";
    });
    li.appendChild(b); cyc.appendChild(li);
  });
  cpanel.innerHTML = "<p>Select a stage above to read about it. Green underline = execution, amber underline = evaluation.</p>";

  /* feedback demo */
  var fbBtn = $("#fbBtn"), fbOut = $("#fbOut"), fbTimer;
  fbBtn.addEventListener("click", function () {
    fbBtn.disabled = true; fbBtn.textContent = "Preparing…"; fbOut.textContent = "Preparing your file…";
    clearTimeout(fbTimer);
    fbTimer = setTimeout(function () {
      fbBtn.disabled = false; fbBtn.textContent = "Download report";
      fbOut.textContent = "✔ Done: report.pdf is ready (demo only, no file is downloaded).";
    }, 1200);
  });

  /* ---------- 3. Nielsen's heuristics ---------- */
  var H = [
    { n: "Visibility of system status", d: "Keep users informed about what is going on through appropriate, timely feedback.", dos: "Show a progress bar while uploading; highlight the current page in the menu.", donts: "Leave a blank screen after a tap so the user wonders if anything happened." },
    { n: "Match between system and the real world", d: "Use words, phrases and concepts familiar to the user, not internal jargon.", dos: "Use a shopping-cart icon and the word \"Checkout\".", donts: "Show \"Error 0x80070057: null reference\" to an ordinary user." },
    { n: "User control and freedom", d: "Provide a clearly marked way out: undo, redo, cancel.", dos: "Offer \"Undo\" after deleting an email.", donts: "Trap users in a pop-up with no close button." },
    { n: "Consistency and standards", d: "The same words and actions should mean the same thing. Follow platform conventions.", dos: "Use the same style for every primary button across the site.", donts: "Use \"Save\" on one page and \"Store\" on another for the same action." },
    { n: "Error prevention", d: "Design so problems do not happen in the first place, or confirm before risky actions.", dos: "Disable \"Submit\" until required fields are filled; confirm before deleting an account.", donts: "Put \"Delete all\" right next to \"Save\" with no confirmation." },
    { n: "Recognition rather than recall", d: "Make options visible so users do not have to remember information across screens.", dos: "Show recent searches and labeled icons.", donts: "Ask the user to type a code they saw three screens ago." },
    { n: "Flexibility and efficiency of use", d: "Offer shortcuts and personalization so experts go faster without confusing novices.", dos: "Keyboard shortcuts such as Ctrl+S; customizable dashboards.", donts: "Force every user through the same ten-step wizard every time." },
    { n: "Aesthetic and minimalist design", d: "Show only relevant information. Extra content competes with what matters.", dos: "A clean form with only the fields you need.", donts: "A homepage crowded with banners, pop-ups and unrelated links." },
    { n: "Help users recognize, diagnose, and recover from errors", d: "Error messages should use plain language, state the problem, and suggest a fix.", dos: "\"Password must be at least 8 characters. Add 2 more.\"", donts: "\"Invalid input.\"" },
    { n: "Help and documentation", d: "Best if no help is needed, but provide searchable, task-focused help when it is.", dos: "Short, searchable help with steps and screenshots.", donts: "A 200-page PDF manual with no search." }
  ];
  var hp = $("#heurPanel");
  tabs($("#heurList"), H, function (it, i) {
    hp.innerHTML = "<h4>" + (i + 1) + ". " + it.n + "</h4><p>" + it.d + "</p>" +
      "<div class=\"dd\"><div><p class=\"tag good\">Do</p><p>" + it.dos + "</p></div><div><p class=\"tag bad\">Don't</p><p>" + it.donts + "</p></div></div>";
  }, function (it) { return it.n; });
  $("#heurList").setAttribute("aria-orientation", "vertical");

  /* form demos */
  $("#badForm").addEventListener("submit", function (e) {
    e.preventDefault(); $("#badMsg").textContent = "Invalid input.";
  });
  var ge = $("#goodEmail"), gm = $("#goodMsg");
  function checkGood() {
    var v = ge.value.trim(), ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
    ge.classList.toggle("ok", ok); ge.classList.toggle("err", !ok && v.length > 0);
    gm.textContent = ok ? "✔ Looks good." : v.length ? "That doesn't look like an email yet. Add an @ and a domain, like name@example.com." : "Use the format name@example.com.";
    return ok;
  }
  ge.addEventListener("input", checkGood);
  $("#goodForm").addEventListener("submit", function (e) {
    e.preventDefault();
    if (checkGood()) gm.textContent = "✔ Signed up (demo only, nothing was sent).";
    else ge.focus();
  });

  /* ---------- 4. Emerging trends ---------- */
  var T = [
    { n: "Multimodal", d: "Systems that combine several input and output channels, such as touch, speech, gaze, gesture and sound, so people can choose what suits the moment.", up: "Flexibility, accessibility (a person who cannot use a screen can speak), and robustness when one channel fails.", ch: "Keeping channels consistent, handling conflicting inputs, and deciding which channel gives feedback.", tip: "Never make one modality the only way to complete a task." },
    { n: "Voice & NUI", d: "Natural User Interfaces use speech, touch, gesture and body movement that feel closer to everyday behavior than a keyboard and mouse.", up: "Hands-free use while driving or cooking, and lower learning cost for simple commands.", ch: "Poor discoverability (users don't know what to say), speech errors, noisy places, privacy, and no visible state.", tip: "Confirm what was heard, offer example phrases, and give a non-voice fallback." },
    { n: "AR / VR", d: "Augmented reality overlays digital content on the real world; virtual reality replaces it. Both are forms of spatial computing.", up: "Training, remote assistance, design review and immersive learning.", ch: "Motion sickness, fatigue, small or hard-to-aim targets, accessibility and bystander privacy.", tip: "Keep frame rate high, avoid forced camera motion, and place content within comfortable reach." },
    { n: "AI-driven UX", d: "Interfaces that use machine learning or generative AI to predict, recommend or create, so the system's behavior can change and be uncertain.", up: "Personalization, faster drafting and search, and automation of routine tasks.", ch: "Wrong or biased outputs, over-trust, lack of explanation, and loss of user control.", tip: "Make clear what the AI can do and how well, let users correct it, and explain why it acted (Amershi et al., 2019)." }
  ];
  var tp = $("#tabPanel");
  tabs($("#tabs"), T, function (it) {
    tp.innerHTML = "<h3 style=\"margin-top:0\">" + it.n + "</h3><p>" + it.d + "</p>" +
      "<div class=\"grid2\"><div class=\"card\"><h4>Opportunities</h4><p>" + it.up + "</p></div><div class=\"card\"><h4>Challenges</h4><p>" + it.ch + "</p></div></div>" +
      "<p><strong>Design tip:</strong> " + it.tip + "</p>";
  }, function (it) { return it.n; });

  /* ---------- Quiz ---------- */
  var Q = [
    { q: "Which part of Norman's cycle is in the Gulf of Evaluation?", o: ["Plan", "Specify", "Interpret", "Perform"], a: 2, e: "Perceive, Interpret and Compare are the evaluation side." },
    { q: "A visible clue that shows how to use an object is called a…", o: ["Signifier", "Mental model", "Heuristic", "Gulf"], a: 0, e: "Signifiers communicate where and how to act." },
    { q: "\"Invalid input.\" breaks which heuristic most clearly?", o: ["Aesthetic and minimalist design", "Help users recognize, diagnose, and recover from errors", "Flexibility and efficiency", "Match with the real world"], a: 1, e: "A good message states the problem in plain words and suggests a fix." },
    { q: "Showing a progress bar during an upload supports…", o: ["Error prevention", "Consistency and standards", "Visibility of system status", "Help and documentation"], a: 2, e: "Users should always know what the system is doing." },
    { q: "Which is a known challenge of voice interfaces?", o: ["Too many visible buttons", "Poor discoverability of what to say", "They can only be used with a mouse", "They never make errors"], a: 1, e: "With no visible menu, users may not know which commands exist." }
  ];
  var qf = $("#quizForm");
  Q.forEach(function (it, i) {
    var fs = el("fieldset", { "class": "q" }, "<legend>" + (i + 1) + ". " + it.q + "</legend>");
    it.o.forEach(function (o, j) {
      fs.appendChild(el("label", {}, "<input type=\"radio\" name=\"q" + i + "\" value=\"" + j + "\"> " + o));
    });
    fs.appendChild(el("p", { "class": "fb", id: "fb" + i }));
    qf.appendChild(fs);
  });
  $("#quizBtn").addEventListener("click", function () {
    var score = 0, answered = 0;
    Q.forEach(function (it, i) {
      var c = $("input[name=q" + i + "]:checked"), fs = $$("fieldset", qf)[i], fb = $("#fb" + i);
      fs.classList.remove("right", "wrong");
      if (!c) { fb.textContent = "Please choose an answer."; return; }
      answered++;
      if (+c.value === it.a) { score++; fs.classList.add("right"); fb.textContent = "✔ Correct. " + it.e; }
      else { fs.classList.add("wrong"); fb.textContent = "✘ Not quite. " + it.e; }
    });
    $("#quizOut").textContent = answered < Q.length ? "Answer all questions to see your final score (" + score + " correct so far)." : "Score: " + score + " / " + Q.length + (score === Q.length ? ". Excellent!" : ". Review the sections above and try again.");
  });
  $("#quizReset").addEventListener("click", function () {
    $$("input[type=radio]", qf).forEach(function (r) { r.checked = false; });
    $$("fieldset", qf).forEach(function (f) { f.classList.remove("right", "wrong"); });
    $$(".fb", qf).forEach(function (f) { f.textContent = ""; });
    $("#quizOut").textContent = "";
  });
})();