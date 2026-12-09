(function () {
  "use strict";

  const PLAYERS = ["Person A", "Person B"];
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

  function renderRound() {
    const round = (state.quiz.rounds || [])[state.round];
    if (!round) { finishPlayer(); return; }
    const max = round.pick || 1;
    state.selection = [];

    const app = root();
    if (!app) { return; }
    app.appendChild(el("h2", PLAYERS[state.player]));
    app.appendChild(el("p", round.question + (max > 1 ? " (bis zu " + max + ")" : "")));

    const next = el("button", "Weiter");
    next.disabled = true;
    const buttons = [];

    (round.options || []).forEach(function (option) {
      const button = el("button", option.label);
      button.setAttribute("aria-pressed", "false");
      button.addEventListener("click", function () {
        toggleSelection(option.id, max);
        buttons.forEach(function (entry) {
          entry.node.setAttribute("aria-pressed", String(state.selection.indexOf(entry.id) >= 0));
        });
        next.disabled = state.selection.length === 0;
      });
      buttons.push({ id: option.id, node: button });
      app.appendChild(button);
    });

    next.addEventListener("click", function () {
      state.answers[state.player][round.id] = state.selection.slice();
      state.round += 1;
      renderRound();
    });
    app.appendChild(el("p"));
    app.appendChild(next);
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
    const results = state.answers.map(function (answers) {
      return scoring.scorePerson(state.quiz, answers);
    });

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