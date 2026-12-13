const { describe, it } = require("node:test");
const assert = require("node:assert");
require("../js/normalize.js");
const { normalizeProfile } = globalThis.UrlaubsMatchNormalize;

const quiz = {
    categories: ["entspannung", "party"],
    modifiers: ["zeit"],
    contextFactor: { wish: 1, nogo: -1 },
    rounds: [
        {
            id: "r1", context: "wish", pick: 1,
            options: [
                { id: "bucht", scores: { entspannung: 3 } },
                { id: "party", scores: { party: 3 } }
            ]
        }
    ]
};

describe("normalizeProfile", () => {
    it("lässt ein leeres Profil bei 0", () => {
        // dein Teil: Profil mit allen Achsen auf 0 normalisieren und prüfen,
        // dass jede Achse 0 ist
    });
});
