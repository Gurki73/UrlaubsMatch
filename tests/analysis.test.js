const assert = require("assert");
require("../js/analysis.js");
const { analyzePair } = globalThis.UrlaubsMatchAnalysis;

const quiz = {
    categories: ["entdecken", "genuss", "entspannung", "aktiv", "party", "kultur"],
    modifiers: ["budget", "zeit"]
};

// Fall 1: dein Durchlauf
const a = { entdecken: 3, genuss: 1, entspannung: 2, aktiv: 2, party: 0, kultur: 1, budget: 0, zeit: -2 };
const b = { entdecken: 2, genuss: 3, entspannung: -1, aktiv: 2, party: -1, kultur: 0, budget: 0, zeit: 0 };
const r = analyzePair(quiz, a, b);

assert.deepStrictEqual(r.locked.map(x => x.category), ["entdecken", "aktiv"]);
assert.deepStrictEqual(r.boardRows.map(x => x.category), ["entspannung", "genuss"]);
assert.strictEqual(r.modifiers.zeit, -2);
assert.strictEqual(r.starter, "tie");
assert.deepStrictEqual(r.warnings, []);

console.log("Alle Tests bestanden.");
