
/* AYO OFFLINE BRAIN v3.0 - SWAHILI & ENGLISH */

(function () {
    "use strict";

    const knowledge = [
        {
            sw: ["habari", "hujambo", "mambo"],
            en: ["hello", "hi", "hey", "how are you"],
            answer: "Habari! Nimefurahi kuzungumza nawe. Unaendeleaje?",
            answerEnglish: "Hello! I am happy to talk with you. How are you?"
        },
        {
            sw: ["unaendeleaje", "ukoje"],
            en: ["how are you doing", "are you okay"],
            answer: "Niko vizuri, asante kwa kuniuliza.",
            answerEnglish: "I am doing well, thank you for asking."
        },
        {
            sw: ["asante", "ahsante"],
            en: ["thank you", "thanks"],
            answer: "Karibu sana!",
            answerEnglish: "You are very welcome!"
        },
        {
            sw: ["kwaheri", "tutaonana"],
            en: ["goodbye", "bye", "see you"],
            answer: "Kwaheri! Tutazungumza tena.",
            answerEnglish: "Goodbye! Talk to you again."
        },
        {
            sw: ["unaweza kufanya nini", "uwezo wako ni upi"],
            en: ["what can you do", "what are your abilities"],
            answer: "Naweza kuzungumza nawe, kujibu maswali ninayoyajua, kukumbuka baadhi ya mazungumzo na kutafuta taarifa mtandaoni.",
            answerEnglish: "I can talk with you, answer questions I know, remember some conversations, and search for information online."
        },
        {
            sw: ["wewe ni nani", "jieleze"],
            en: ["what are you", "introduce yourself"],
            answer: "Mimi ni AYO AI Robot, msaidizi wako wa kidijitali.",
            answerEnglish: "I am AYO AI Robot, your digital assistant."
        }
    ];

    function normalize(value) {
        return String(value || "")
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/[.,!?;:'"()]/g, " ")
            .replace(/\s+/g, " ")
            .trim();
    }

    function containsPhrase(text, phrases) {
        return phrases.some(function (phrase) {
            const p = normalize(phrase);
            return text === p || text.includes(p);
        });
    }

    function getLanguage() {
        return window.AYOLanguage || "sw";
    }

    function findProfileAnswer(question, language) {
        const profile = window.AYO_CREATOR;

        if (!profile || !Array.isArray(profile.facts)) return null;

        for (const fact of profile.facts) {
            if (containsPhrase(question, fact.question || [])) {
                return language === "en"
                    ? (fact.answerEnglish || fact.answer)
                    : fact.answer;
            }
        }

        return null;
    }

    function findKnowledgeAnswer(question, language) {
        for (const item of knowledge) {
            const phrases = language === "en" ? item.en : item.sw;

            if (containsPhrase(question, phrases)) {
                return language === "en"
                    ? item.answerEnglish
                    : item.answer;
            }
        }

        return null;
    }

    function findMemoryAnswer(question, language) {
        if (!window.AYO) return null;

        try {
            if (typeof window.AYO.searchConversations === "function") {
                const results = window.AYO.searchConversations(question);

                if (Array.isArray(results) && results.length > 0) {
                    const last = results[results.length - 1];
                    return last.reply || last.response || null;
                }
            }
        } catch (error) {
            console.warn("AYO memory search:", error);
        }

        return null;
    }

    function think(message) {
        const question = normalize(message);
        if (!question) return null;

        const language = getLanguage();

        return (
            findProfileAnswer(question, language) ||
            findKnowledgeAnswer(question, language) ||
            findMemoryAnswer(question, language) ||
            null
        );
    }

    window.AYOBrain = {
        version: "3.0.0",
        think: think
    };

})();
