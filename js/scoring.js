(function (global) {
    "use strict";

    function emptyProfile(quiz) {
        const profile = {};
        (quiz.categories || []).concat(quiz.modifiers || []).forEach(function (key) {
            profile[key] = 0;
        });
        return profile;
    }

    function scorePerson(quiz, answers) {
        const profile = emptyProfile(quiz || {});
        const warnings = [];
        try {
            (quiz.rounds || []).forEach(function (round) {
                const factor = (quiz.contextFactor || {})[round.context];
                if (typeof factor !== "number") {
                    warnings.push("Kein Faktor für Kontext: " + round.context);
                    return;
                }
                const given = answers && answers[round.id];
                const picked = Array.isArray(given) ? given : [];
                picked.slice(0, round.pick || 1).forEach(function (optionId) {
                    const option = (round.options || []).find(function (o) { return o.id === optionId; });
                    if (!option) {
                        warnings.push("Unbekannte Option: " + round.id + "/" + optionId);
                        return;
                    }
                    Object.keys(option.scores || {}).forEach(function (key) {
                        if (!(key in profile)) {
                            warnings.push("Unbekannte Achse: " + key);
                            return;
                        }
                        profile[key] += option.scores[key] * factor;
                    });
                });
            });
        } catch (err) {
            warnings.push("Fehler beim Scoring: " + err.message);
        }
        return { profile: profile, warnings: warnings };
    }

    global.UrlaubsMatchScoring = { scorePerson: scorePerson };
})(typeof window !== "undefined" ? window : globalThis);