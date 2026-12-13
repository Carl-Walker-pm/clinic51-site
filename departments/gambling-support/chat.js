/* Gambling support: Phase 0 scripted button chat.
   Plain JavaScript. Buttons only. No network calls, no cookies, no storage,
   no analytics. Answers stay in the page and are cleared on restart.
   If JavaScript is off, the chat box stays hidden and the page is unchanged. */
(function () {
  "use strict";

  var root = document.getElementById("gs-chat");
  if (!root) { return; }

  var CRISIS_LABEL = "I'm in crisis / thinking of hurting myself";

  /* Each step: heading, lines of text, links, choices. */
  var steps = {
    welcome: {
      heading: "A short guided chat",
      lines: [
        "Welcome. This is an automated guide, not a person and not a clinician.",
        "It uses buttons only. It stores nothing, and nothing you choose here leaves your browser.",
        "It asks a few questions to help you think about your gambling, and then offers some practical steps."
      ],
      choices: [
        { label: "Start", to: "q_time" },
        { label: "About the clinic", to: "clinic" }
      ]
    },
    q_time: {
      heading: "Question 1 of 5: time",
      lines: ["Does gambling take more of your time than you would like?"],
      answer: true,
      next: "q_money"
    },
    q_money: {
      heading: "Question 2 of 5: money",
      lines: ["Do you spend more money on gambling than you planned?"],
      answer: true,
      next: "q_mood"
    },
    q_mood: {
      heading: "Question 3 of 5: mood",
      lines: ["Does gambling leave you feeling low, worried or restless?"],
      answer: true,
      next: "q_hide"
    },
    q_hide: {
      heading: "Question 4 of 5: keeping it hidden",
      lines: ["Do you keep your gambling hidden from people close to you?"],
      answer: true,
      next: "q_chase"
    },
    q_chase: {
      heading: "Question 5 of 5: chasing losses",
      lines: ["After losing money, do you gamble again to try to win it back?"],
      answer: true,
      next: "reflect"
    },
    reflect: {
      heading: "Thank you for taking a moment",
      lines: [
        "There is no score here, and your answers are not kept.",
        "If some of these questions felt close to home, you are not alone in thinking about it. Here are some practical steps, in general terms."
      ],
      choices: [{ label: "See practical steps", to: "steps" }]
    },
    steps: {
      heading: "Practical steps",
      lines: ["Choose a step to read more about it."],
      choices: [
        { label: "Setting spending limits", to: "step_limits" },
        { label: "Using blocking tools", to: "step_blocking" },
        { label: "Talking to someone you trust", to: "step_talk" },
        { label: "Taking breaks", to: "step_breaks" },
        { label: "About the clinic", to: "clinic" }
      ]
    },
    step_limits: {
      heading: "Setting spending limits",
      lines: [
        "Decide in advance how much money you are willing to spend, and how much time you want to give to gambling.",
        "Keep that limit in mind, and stop when you reach it. Some people also keep their bank cards away while they gamble."
      ],
      stepBack: true
    },
    step_blocking: {
      heading: "Using blocking tools",
      lines: [
        "Blocking tools can stop gambling websites and apps from opening on your phone, computer or home network.",
        "Many phones, computers and internet routers have blocking settings built in, and blocking software is also available.",
        "Someone you trust can help you choose and set up a tool."
      ],
      stepBack: true
    },
    step_talk: {
      heading: "Talking to someone you trust",
      lines: [
        "Think of a person you trust, such as a friend, a family member or someone else close to you.",
        "You could tell them how gambling has been for you, and ask them to listen. You do not have to go through it alone."
      ],
      stepBack: true
    },
    step_breaks: {
      heading: "Taking breaks",
      lines: [
        "Plan regular breaks, both while you gamble and across the week.",
        "Use the time for something else you enjoy, away from gambling, and notice how you feel during the break."
      ],
      stepBack: true
    },
    clinic: {
      heading: "About the clinic",
      lines: [
        "Clinic 51 has not opened booking yet, and this site does not take requests or offer visits.",
        "The booking page explains where things stand."
      ],
      links: [{ label: "Read the booking page", href: "/booking/" }],
      choices: [{ label: "Back to the start", to: "welcome" }]
    },
    crisis: {
      heading: "Support in a crisis",
      lines: ["This guide has stopped here."],
      crisis: true,
      choices: []
    }
  };

  var current = "welcome";

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) { n.className = cls; }
    if (text) { n.textContent = text; }
    return n;
  }

  function button(label, cls, onClick) {
    var b = el("button", "gs-btn" + (cls ? " " + cls : ""), label);
    b.type = "button";
    b.addEventListener("click", onClick);
    return b;
  }

  function go(id) {
    current = id;
    render(true);
  }

  function render(moveFocus) {
    var s = steps[current];
    root.textContent = "";

    var h = el("h2", "gs-title", s.heading);
    h.id = "gs-chat-h";
    h.tabIndex = -1;
    root.setAttribute("aria-labelledby", "gs-chat-h");
    root.appendChild(h);

    s.lines.forEach(function (t) { root.appendChild(el("p", "gs-line", t)); });

    if (s.crisis) {
      var box = el("p", "gs-crisis-line");
      box.appendChild(document.createTextNode("Call or text "));
      var a = el("a", "gs-crisis-number", "988");
      a.href = "tel:988";
      box.appendChild(a);
      box.appendChild(document.createTextNode(" (US Suicide & Crisis Lifeline)"));
      root.appendChild(box);
      root.appendChild(el("p", "gs-line", "If you are in immediate danger, contact local emergency services."));
    }

    if (s.links) {
      s.links.forEach(function (l) {
        var p = el("p", "gs-line");
        var link = el("a", null, l.label);
        link.href = l.href;
        p.appendChild(link);
        root.appendChild(p);
      });
    }

    var list = el("div", "gs-choices");

    if (s.answer) {
      ["Yes", "Sometimes", "No"].forEach(function (label) {
        list.appendChild(button(label, null, function () { go(s.next); }));
      });
    }

    (s.choices || []).forEach(function (c) {
      list.appendChild(button(c.label, null, function () { go(c.to); }));
    });

    if (s.stepBack) {
      list.appendChild(button("Back to practical steps", null, function () { go("steps"); }));
    }

    if (current !== "crisis") {
      list.appendChild(button(CRISIS_LABEL, "gs-btn-crisis", function () { go("crisis"); }));
    }

    if (current !== "welcome") {
      list.appendChild(button("Start again", "gs-btn-restart", function () { go("welcome"); }));
    }

    root.appendChild(list);

    if (moveFocus) { h.focus(); }
  }

  render(false);
  root.hidden = false;
  var sec = document.getElementById("gs-chat-section");
  if (sec) { sec.hidden = false; }
})();
