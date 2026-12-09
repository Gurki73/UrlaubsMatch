(function (global) {
    "use strict";

    const RULES = { high: 2, gap: 2, maxBoardRows: 3 };

    function num(value) {
        return typeof value === "number" && isFinite(value) ? value : 0;
    }

    function analyzePair(quiz, profileA, profileB) {
        const result = {
            locked: [], conflicts: [], boardRows: [], ignored: [],
            modifiers: {}, starter: "tie", warnings: []
        };
        try {
            if (!quiz || !Array.isArray(quiz.categories)) {
                result.warnings.push("Quiz ohne Kategorien.");
                return result;
            }
            if (!profileA || !profileB) {
                result.warnings.push("Profil fehlt.");
                return result;
            }

            let sumA = 0;
            let sumB = 0;
            quiz.categories.forEach(function (key) {
                const a = num(profileA[key]);
                const b = num(profileB[key]);
                sumA += Math.abs(a);
                sumB += Math.abs(b);
                const gap = Math.abs(a - b);
                if (a >= RULES.high && b >= RULES.high) {
                    result.locked.push({ category: key, a: a, b: b });
                } else if (Math.max(a, b) >= RULES.high && gap >= RULES.gap) {
                    result.conflicts.push({ category: key, a: a, b: b, gap: gap });
                } else {
                    result.ignored.push({ category: key, a: a, b: b });
                }
            });

            result.conflicts.sort(function (x, y) { return y.gap - x.gap; });
            result.boardRows = result.conflicts.slice(0, RULES.maxBoardRows);

            (quiz.modifiers || []).forEach(function (key) {
                result.modifiers[key] = Math.min(num(profileA[key]), num(profileB[key]));
            });

            if (sumA < sumB) { result.starter = "A"; }
            else if (sumB < sumA) { result.starter = "B"; }
        } catch (err) {
            result.warnings.push("Fehler in der Analyse: " + err.message);
        }
        return result;
    }

    const api = { analyzePair: analyzePair, RULES: RULES };
    const target = typeof window !== "undefined" ? window : globalThis;
    target.UrlaubsMatchAnalysis = api;
})();
