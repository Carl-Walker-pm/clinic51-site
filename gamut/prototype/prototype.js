(function () {
  "use strict";

  var ACTIVITIES = {
    shapes: {
      title: "Sorting shapes",
      instruction: "Put each shape in the matching space.",
      kind: "match",
      items: [
        { id: "circle", label: "Circle", mark: "circle" },
        { id: "square", label: "Square", mark: "square" },
        { id: "triangle", label: "Triangle", mark: "triangle" }
      ]
    },
    colors: {
      title: "Matching colors",
      instruction: "Put each color in the matching space.",
      kind: "match",
      items: [
        { id: "slate", label: "Slate", mark: "swatch-slate" },
        { id: "clay", label: "Clay", mark: "swatch-clay" },
        { id: "sage", label: "Sage", mark: "swatch-sage" }
      ]
    },
    sequence: {
      title: "Sequencing steps",
      instruction: "Put the steps in order.",
      kind: "sequence",
      items: [
        { id: "open", label: "Open the book", order: 1 },
        { id: "read", label: "Read the page", order: 2 },
        { id: "close", label: "Close the book", order: 3 }
      ]
    }
  };

  var screenEls = {
    choose: document.getElementById("screen-choose"),
    do: document.getElementById("screen-do"),
    done: document.getElementById("screen-done")
  };

  var btnBack = document.getElementById("btn-back");
  var btnNext = document.getElementById("btn-next");
  var btnRepeat = document.getElementById("btn-repeat");
  var btnAnother = document.getElementById("btn-another");
  var doInstruction = document.getElementById("do-instruction");
  var doHeading = document.getElementById("do-h");
  var doWorkspace = document.getElementById("do-workspace");
  var doStatus = document.getElementById("do-status");

  var currentScreen = "choose";
  var currentActivity = null;
  var selectedId = null;
  var placed = {};

  function shuffle(list) {
    var copy = list.slice();
    var i;
    var j;
    var t;
    for (i = copy.length - 1; i > 0; i -= 1) {
      j = Math.floor(Math.random() * (i + 1));
      t = copy[i];
      copy[i] = copy[j];
      copy[j] = t;
    }
    return copy;
  }

  function markSvg(mark) {
    if (mark === "circle") {
      return '<svg class="shape-mark" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="14" fill="#6A7B8A"></circle></svg>';
    }
    if (mark === "square") {
      return '<svg class="shape-mark" viewBox="0 0 40 40" aria-hidden="true"><rect x="6" y="6" width="28" height="28" fill="#7A6B5A"></rect></svg>';
    }
    if (mark === "triangle") {
      return '<svg class="shape-mark" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 6 L34 34 H6 Z" fill="#5E6E62"></path></svg>';
    }
    if (mark && mark.indexOf("swatch-") === 0) {
      return '<span class="swatch ' + mark + '" aria-hidden="true"></span>';
    }
    return "";
  }

  function setStatus(text) {
    doStatus.textContent = text;
  }

  function allPlaced(activity) {
    return activity.items.every(function (item) {
      return placed[item.id];
    });
  }

  function showScreen(name, focusId) {
    currentScreen = name;
    Object.keys(screenEls).forEach(function (key) {
      if (key === name) {
        screenEls[key].removeAttribute("hidden");
      } else {
        screenEls[key].setAttribute("hidden", "");
      }
    });
    var focusEl = document.getElementById(focusId || name + "-h");
    if (focusEl) {
      focusEl.focus();
    }
  }

  function clearSelection() {
    selectedId = null;
    Array.prototype.forEach.call(doWorkspace.querySelectorAll(".piece"), function (el) {
      el.setAttribute("aria-pressed", "false");
    });
  }

  function selectPiece(piece) {
    if (piece.classList.contains("is-placed")) {
      return;
    }
    clearSelection();
    selectedId = piece.getAttribute("data-id");
    piece.setAttribute("aria-pressed", "true");
    setStatus("Selected: " + piece.getAttribute("data-label") + ". Now pick a space.");
  }

  function tryPlace(piece, target) {
    var activity = ACTIVITIES[currentActivity];
    var pieceId = piece.getAttribute("data-id");
    var accept = target.getAttribute("data-accept");

    if (target.classList.contains("is-filled")) {
      setStatus("That space is already filled. Try another space.");
      return;
    }

    if (pieceId !== accept) {
      clearSelection();
      setStatus("That does not fit. Try another place.");
      return;
    }

    placed[pieceId] = true;
    piece.classList.add("is-placed");
    piece.setAttribute("draggable", "false");
    piece.setAttribute("aria-pressed", "false");
    piece.disabled = true;
    target.classList.add("is-filled");
    target.removeAttribute("role");
    target.setAttribute("tabindex", "-1");
    target.setAttribute("aria-disabled", "true");
    var homeLi = piece.closest("li");
    target.appendChild(piece);
    if (homeLi && homeLi.parentNode && homeLi.parentNode.classList.contains("parts")) {
      homeLi.parentNode.removeChild(homeLi);
    }
    selectedId = null;

    if (allPlaced(activity)) {
      setStatus("All pieces are in place. Press Next when you are done.");
      btnNext.hidden = false;
      btnNext.focus();
    } else {
      setStatus("That fits.");
    }
  }

  function findPiece(id) {
    return doWorkspace.querySelector('.piece[data-id="' + id + '"]');
  }

  function startActivity(id) {
    var activity = ACTIVITIES[id];
    if (!activity) {
      return;
    }
    currentActivity = id;
    selectedId = null;
    placed = {};
    btnNext.hidden = true;
    setStatus("");
    doHeading.textContent = "Do";
    doInstruction.textContent = activity.instruction;
    renderWorkspace(activity);
    showScreen("do", "do-h");
  }

  function renderWorkspace(activity) {
    var parts = shuffle(activity.items);
    var targets;
    var html = "";
    var partsHtml = "";
    var targetsHtml = "";

    parts.forEach(function (item) {
      partsHtml +=
        '<li>' +
        '<button type="button" class="piece" data-id="' + item.id +
        '" data-label="' + item.label +
        '" aria-pressed="false" draggable="true">' +
        markSvg(item.mark) +
        '<span class="piece-label">' + item.label + "</span>" +
        "</button></li>";
    });

    if (activity.kind === "sequence") {
      targets = activity.items.slice().sort(function (a, b) {
        return a.order - b.order;
      });
      targets.forEach(function (item) {
        targetsHtml +=
          '<li><div class="target" data-accept="' + item.id +
          '" tabindex="0" role="button" aria-label="Step ' + item.order + ' space">' +
          '<span class="target-label">Step ' + item.order + "</span>" +
          "</div></li>";
      });
    } else {
      targets = activity.items;
      targets.forEach(function (item) {
        targetsHtml +=
          '<li><div class="target" data-accept="' + item.id +
          '" tabindex="0" role="button" aria-label="' + item.label + ' space">' +
          '<span class="target-label">' + item.label + "</span>" +
          "</div></li>";
      });
    }

    html += '<p class="group-label" id="parts-label">Items to place</p>';
    html += '<ul class="parts" aria-labelledby="parts-label">' + partsHtml + "</ul>";
    html += '<p class="group-label" id="targets-label">Spaces</p>';
    html += '<ul class="targets" aria-labelledby="targets-label">' + targetsHtml + "</ul>";
    doWorkspace.innerHTML = html;
  }

  function onWorkspaceClick(event) {
    var piece = event.target.closest(".piece");
    var target = event.target.closest(".target");
    if (piece && !piece.classList.contains("is-placed") && !target) {
      selectPiece(piece);
      return;
    }
    if (target) {
      if (selectedId) {
        tryPlace(findPiece(selectedId), target);
      }
    }
  }

  function onWorkspaceKeydown(event) {
    if (event.key !== "Enter" && event.key !== " ") {
      return;
    }
    var piece = event.target.closest(".piece");
    var target = event.target.closest(".target");
    if (piece && !piece.classList.contains("is-placed")) {
      event.preventDefault();
      selectPiece(piece);
      return;
    }
    if (target) {
      event.preventDefault();
      if (selectedId) {
        tryPlace(findPiece(selectedId), target);
      }
    }
  }

  function onDragStart(event) {
    var piece = event.target.closest(".piece");
    if (!piece || piece.classList.contains("is-placed")) {
      event.preventDefault();
      return;
    }
    selectPiece(piece);
    event.dataTransfer.setData("text/plain", piece.getAttribute("data-id"));
    event.dataTransfer.effectAllowed = "move";
  }

  function onDragOver(event) {
    if (event.target.closest(".target")) {
      event.preventDefault();
      event.dataTransfer.dropEffect = "move";
    }
  }

  function onDrop(event) {
    var target = event.target.closest(".target");
    var id;
    if (!target) {
      return;
    }
    event.preventDefault();
    id = event.dataTransfer.getData("text/plain") || selectedId;
    if (id && findPiece(id)) {
      tryPlace(findPiece(id), target);
    }
  }

  document.querySelectorAll(".choose-card").forEach(function (btn) {
    btn.addEventListener("click", function () {
      startActivity(btn.getAttribute("data-activity"));
    });
  });

  doWorkspace.addEventListener("click", onWorkspaceClick);
  doWorkspace.addEventListener("keydown", onWorkspaceKeydown);
  doWorkspace.addEventListener("dragstart", onDragStart);
  doWorkspace.addEventListener("dragover", onDragOver);
  doWorkspace.addEventListener("drop", onDrop);

  btnBack.addEventListener("click", function (event) {
    if (currentScreen === "choose") {
      return;
    }
    event.preventDefault();
    if (currentScreen === "do") {
      currentActivity = null;
      showScreen("choose", "choose-h");
      return;
    }
    if (currentScreen === "done") {
      showScreen("do", "do-h");
    }
  });

  btnNext.addEventListener("click", function () {
    showScreen("done", "done-h");
  });

  btnRepeat.addEventListener("click", function () {
    if (currentActivity) {
      startActivity(currentActivity);
    }
  });

  btnAnother.addEventListener("click", function () {
    currentActivity = null;
    showScreen("choose", "choose-h");
  });
})();
