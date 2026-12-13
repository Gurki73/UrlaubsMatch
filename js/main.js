(function () {
  "use strict";

  const PLAYERS = ["Person A", "Person B"];

  // the player who needs a vacation more urgently is player 0, the other is player 1

  const state = { quiz: null, player: 0, round: 0, answers: [{}, {}], selection: [] };

  function el(tag, text) {
    const node = document.createElement(tag);
    if (text !== undefined) { node.textContent = text; }
    return node;
  }

  function root() {
    const app = document.getElementById("app");
    if (!app) { console.error("Element #app fehlt."); return null; }
    while (app.firstChild) { app.removeChild(app.firstChild); }
    return app;
  }

  async function loadJson(path) {
    try {
      const response = await fetch(path);
      if (!response.ok) { return { data: null, error: "HTTP " + response.status + " bei " + path }; }
      return { data: await response.json(), error: null };
    } catch (err) {
      return { data: null, error: "Laden fehlgeschlagen (" + path + "): " + err.message };
    }
  }

  function showError(message) {
    const app = root();
    if (app) { app.appendChild(el("p", "Fehler: " + message)); }
  }

  function toggleSelection(id, max) {
    const index = state.selection.indexOf(id);
    if (index >= 0) { state.selection.splice(index, 1); return; }
    if (max === 1) { state.selection = [id]; return; }
    if (state.selection.length < max) { state.selection.push(id); }
  }

  function imageNode(file, alt, width, onMissing) {
    if (typeof file !== "string" || file === "") { return null; }
    const base = (state.quiz && typeof state.quiz.imageBase === "string") ? state.quiz.imageBase : "";
    const node = document.createElement("img");
    node.src = "data/" + base + file;
    node.alt = alt || "";
    node.width = width;
    node.addEventListener("error", function () {
      console.error("Bild fehlt: " + node.src);
      node.style.display = "none";
      if (typeof onMissing === "function") { onMissing(); }
    });
    return node;
  }

  function visibleOptions(round) {
    const options = round.options || [];
    if (!round.parent) { return options; }
    const chosen = (state.answers[state.player][round.parent] || [])[0];
    return options.filter(function (option) { return option.parentOption === chosen; });
  }

  function renderRound() {
    const round = (state.quiz.rounds || [])[state.round];
    if (!round) { finishPlayer(); return; }
    const options = visibleOptions(round);
    if (options.length === 0) {
      console.error("Runde " + round.id + ": keine passenden Optionen, Runde wird übersprungen.");
      state.round += 1;
      renderRound();
      return;
    }

    const app = root();
    if (!app) { return; }
    app.appendChild(el("h2", PLAYERS[state.player]));
    const header = imageNode(round.header, "", 160);
    if (header) { app.appendChild(header); }

    const questionNode = el("p", round.question);
    questionNode.id = "question";
    questionNode.tabIndex = -1;
    app.appendChild(questionNode);

    const group = el("div");
    group.setAttribute("role", "group");
    group.setAttribute("aria-labelledby", "question");
    app.appendChild(group);

    const buttons = [];
    let committed = false;

    options.forEach(function (option) {
      const button = el("button");
      button.type = "button";
      button.setAttribute("aria-label", option.label);
      button.setAttribute("aria-pressed", "false");
      const label = el("span", option.label);
      label.className = "visually-hidden";
      const picture = imageNode(option.image, "", 160, function () { label.className = ""; });
      if (picture) { button.appendChild(picture); } else { label.className = ""; }
      button.appendChild(label);
      const mark = el("span");
      mark.setAttribute("aria-hidden", "true");
      button.appendChild(mark);
      buttons.push({ id: option.id, node: button, mark: mark });

      button.addEventListener("click", function () {
        if (committed) { return; }
        committed = true;
        buttons.forEach(function (b) {
          const on = b.id === option.id;
          b.node.setAttribute("aria-pressed", on ? "true" : "false");
          b.mark.textContent = on ? "✓" : "";
        });
        window.setTimeout(function () {
          state.answers[state.player][round.id] = [option.id];
          state.round += 1;
          renderRound();
        }, 250);
      });
      group.appendChild(button);
    });

    questionNode.focus();
  }

  function finishPlayer() {
    if (state.player < PLAYERS.length - 1) {
      const app = root();
      if (!app) { return; }
      app.appendChild(el("h2", "Fertig, " + PLAYERS[state.player] + "!"));
      app.appendChild(el("p", "Bitte das Gerät an " + PLAYERS[state.player + 1] + " weitergeben."));
      const ready = el("button", "Bereit");
      ready.addEventListener("click", function () {
        state.player += 1;
        state.round = 0;
        renderRound();
      });
      app.appendChild(ready);
      return;
    }
    showResult();
  }

  function showResult() {
    const scoring = window.UrlaubsMatchScoring;
    if (!scoring || typeof scoring.scorePerson !== "function") {
      showError("Scoring-Modul nicht geladen (js/scoring.js eingebunden?).");
      return;
    }

    let results;
    try {
      results = state.answers.map(function (answers) {
        return scoring.scorePerson(state.quiz, answers);
      });
    } catch (err) {
      console.error(err);
      showError("Scoring fehlgeschlagen: " + err.message);
      return;
    }
    if (!results[0] || !results[1] || !results[0].profile || !results[1].profile) {
      showError("Scoring lieferte kein Profil.");
      return;
    }

    const app = root();
    if (!app) { return; }
    app.appendChild(el("h2", "Profile"));

    const table = el("table");
    const head = el("tr");
    head.appendChild(el("th", "Achse"));
    PLAYERS.forEach(function (name) { head.appendChild(el("th", name)); });
    table.appendChild(head);

    Object.keys(results[0].profile).forEach(function (key) {
      const row = el("tr");
      row.appendChild(el("td", key));
      results.forEach(function (result) { row.appendChild(el("td", String(result.profile[key]))); });
      table.appendChild(row);
    });
    app.appendChild(table);
    const analysisApi = window.UrlaubsMatchAnalysis;
    if (analysisApi && typeof analysisApi.analyzePair === "function") {
      const analysis = analysisApi.analyzePair(state.quiz, results[0].profile, results[1].profile);
      const names = function (list) {
        return list.length ? list.map(function (item) { return item.category; }).join(", ") : "–";
      };
      app.appendChild(el("p", "Einig: " + names(analysis.locked)));
      app.appendChild(el("p", "Aufs Brett: " + names(analysis.boardRows)));
      app.appendChild(el("p", "Zeit-Limit: " + analysis.modifiers.zeit + ", Budget-Limit: " + analysis.modifiers.budget));
      app.appendChild(el("p", "Beginnt: " + (analysis.starter === "tie" ? "unentschieden" : "Person " + analysis.starter)));
      analysis.warnings.forEach(function (warning) { app.appendChild(el("p", "Warnung: " + warning)); });
    }

    results.forEach(function (result, i) {
      result.warnings.forEach(function (warning) {
        app.appendChild(el("p", "Warnung (" + PLAYERS[i] + "): " + warning));
      });
    });
  }

  async function start() {
    const result = await loadJson("data/quiz.json");
    if (result.error) { showError(result.error); return; }
    if (!result.data || !Array.isArray(result.data.rounds) || result.data.rounds.length === 0) {
      showError("quiz.json enthält keine Runden.");
      return;
    }
    state.quiz = result.data;
    renderRound();
  }

  start();
})();