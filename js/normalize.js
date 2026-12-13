(function () {
    "use strict";

    function normalizeProfile(quiz, profile) {
        return {};
    }

    const target = typeof window !== "undefined" ? window : globalThis;
    target.UrlaubsMatchNormalize = { normalizeProfile: normalizeProfile };
})();

