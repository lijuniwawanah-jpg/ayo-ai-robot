
/*
 * AYO AI ROBOT
 * OFFLINE BRAIN v1.0
 * Works without AI or internet.
 */

(function () {
    "use strict";

    const normalize = (text) => {
        return String(text || "")
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/[.,!?;:'"()]/g, " ")
            .replace(/\s+/g, " ")
            .trim();
    };

    const profile = () => window.AYO_CREATOR || {};

    const knowledge = [
        {
            keywords: [
                "nani alikutengeneza",
                "nani alikuumba",
                "nani creator wako",
                "nani aliyekutengeneza",
                "nani alibuni ayo"
            ],
            answer: () =>
                "Mimi nimetengenezwa na Ashraf Hamis Athumani Lijuni, anayejulikana kwa jina la kazi Wawanah."
        },
        {
            keywords: [
                "jina langu nani",
                "mimi naitwa nani",
                "unajua jina langu",
                "niite nani"
            ],
            answer: () =>
                "Jina lako kamili ni Ashraf Hamis Athumani Lijuni. Jina lako la kazi ni Wawanah."
        },
        {
            keywords: [
                "wawanah ni nani",
                "ashraf ni nani",
                "niambie kuhusu wawanah"
            ],
            answer: () =>
                "Wawanah ni jina la kazi la Ashraf Hamis Athumani Lijuni, creator na developer wangu."
        },
        {
            keywords: [
                "ayo ni nani",
                "wewe ni nani",
                "unajitambulisha vipi"
            ],
            answer: () =>
                "Mimi ni AYO, robot assistant binafsi. Nilitengenezwa na Wawanah, kwa jina kamili Ashraf Hamis Athumani Lijuni."
        },
        {
            keywords: [
                "skin sight ai ni nini",
                "skinsightai ni nini",
                "mradi wa skinsightai"
            ],
            answer: () =>
                "SkinSightAI ni mradi wa teknolojia unaolenga kusaidia watu kuelewa na kuchambua hali ya ngozi kwa kutumia teknolojia."
        },
        {
            keywords: [
                "wafute ni nini",
                "wafute technologies ni nini",
                "mradi wa wafute"
            ],
            answer: () =>
                "WAFUTE Technologies ni wazo la kampuni ya teknolojia linalohusishwa na Wawanah, likilenga huduma za AI, mobile app development, software, web development na IT."
        },
        {
            keywords: [
                "tuinuke wote ni nini",
                "mradi wa tuinuke wote",
                "kilimo chako"
            ],
            answer: () =>
                "Tuinuke Wote ni mradi wa kilimo unaohusisha shughuli za agribusiness, ikiwemo kilimo cha vitunguu na korosho."
        },
        {
            keywords: [
                "unaweza kufanya kazi offline",
                "unafanya kazi bila internet",
                "una internet"
            ],
            answer: () =>
                "Ndiyo. Ninaweza kutumia maarifa yaliyohifadhiwa ndani ya kifaa bila internet. Lakini kutafuta taarifa mpya mtandaoni kunahitaji internet."
        },
        {
            keywords: [
                "una akili bandia",
                "wewe ni ai",
                "una ai"
            ],
            answer: () =>
                "Kwa sasa nina mfumo wa majibu ya offline na uwezo wa kutumia huduma za mtandaoni. Mfumo wa AI ya mazungumzo unaweza kuunganishwa baadaye."
        },
        {
            keywords: [
                "historia yako ni ipi",
                "historia ya ayo"
            ],
            answer: () =>
                "Mimi ni AYO AI Robot, mradi wa robot assistant binafsi uliotengenezwa na Wawanah. Mfumo wangu unaendelezwa hatua kwa hatua."
        }
    ];

    function answer(question) {
        const q = normalize(question);

        if (!q) return null;

        // Tumia taarifa za creator zilizopo kwenye faili tofauti.
        const creator = profile();

        // Tafuta majibu yaliyowekwa kwenye creator-profile.js.
        if (Array.isArray(creator.facts)) {
            for (const fact of creator.facts) {
                if (!Array.isArray(fact.question)) continue;

                for (const keyword of fact.question) {
                    const key = normalize(keyword);

                    if (key && q.includes(key)) {
                        return fact.answer;
                    }
                }
            }
        }

        // Tafuta kwenye maarifa ya offline brain.
        for (const item of knowledge) {
            for (const keyword of item.keywords) {
                const key = normalize(keyword);

                if (key && q.includes(key)) {
                    return item.answer();
                }
            }
        }

        // Maswali ya moja kwa moja kuhusu creator.
        if (
            q.includes("creator") ||
            q.includes("aliyekutengeneza") ||
            q.includes("aliyekuumba")
        ) {
            return creator.introduction ||
                "Creator wangu ni Ashraf Hamis Athumani Lijuni, anayejulikana kama Wawanah.";
        }

        // Taarifa za jina kutoka kwenye profile.
        if (
            q.includes("jina la kazi") ||
            q.includes("jina la utani")
        ) {
            return "Jina lako la kazi ni " +
                (creator.workName || "Wawanah") + ".";
        }

        // Jaribu kumbukumbu za ndani kama zipo.
        if (
            window.AYO &&
            typeof window.AYO.recall === "function"
        ) {
            const memory = window.AYO.recall(question);

            if (memory) return memory;
        }

        // null ina maana kuwa AYO hajapata jibu.
        return null;
    }

    window.AYOBrain = {
        version: "1.0.0",
        answer: answer,

        knowsCreator: function () {
            return Boolean(window.AYO_CREATOR);
        }
    };

})();
