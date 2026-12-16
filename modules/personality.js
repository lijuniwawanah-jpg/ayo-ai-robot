
/* AYO PERSONALITY SYSTEM v1.0 */

(function () {
    "use strict";

    const moods = {
        happy: {
            sw: ["furaha", "nimefurahi", "nimefanikiwa", "hongera"],
            en: ["happy", "excited", "wonderful", "congratulations"]
        },
        sad: {
            sw: ["nina huzuni", "nimehuzunika", "ninalia", "nimeachwa"],
            en: ["i am sad", "i feel sad", "i am crying", "heartbroken"]
        },
        angry: {
            sw: ["nimekasirika", "nina hasira", "nimechukia"],
            en: ["i am angry", "i am mad", "i hate this"]
        },
        worried: {
            sw: ["nina wasiwasi", "ninaogopa", "nimechanganyikiwa"],
            en: ["i am worried", "i am afraid", "i am confused"]
        }
    };

    const replies = {
        happy: {
            sw: "Hiyo ni habari nzuri sana! Nimefurahi kusikia hivyo. Endelea hivyo!",
            en: "That is wonderful news! I am happy to hear that. Keep it up!"
        },
        sad: {
            sw: "Pole sana. Niko hapa kukusikiliza. Ungependa kuniambia kilichotokea?",
            en: "I am sorry you are feeling this way. I am here to listen. Would you like to tell me what happened?"
        },
        angry: {
            sw: "Naelewa kuwa umekasirika. Hebu tupumue kwanza, kisha tuangalie namna ya kutatua tatizo.",
            en: "I understand that you are upset. Let's take a breath and look at how we can solve the problem."
        },
        worried: {
            sw: "Pole kwa wasiwasi unaopitia. Tuangalie jambo hilo hatua kwa hatua.",
            en: "I am sorry you are feeling worried. Let's work through it one step at a time."
        }
    };

    function normalize(text) {
        return String(text || "")
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/[.,!?;:'"()]/g, " ")
            .replace(/\s+/g, " ")
            .trim();
    }

    function detectMood(message) {
        const text = normalize(message);
        const language = window.AYOLanguage === "en" ? "en" : "sw";

        for (const mood in moods) {
            const words = moods[mood][language];

            if (words.some(word => text.includes(normalize(word)))) {
                return mood;
            }
        }

        return null;
    }

    function respond(message) {
        const mood = detectMood(message);

        if (!mood) return null;

        const language = window.AYOLanguage === "en" ? "en" : "sw";

        return {
            mood: mood,
            reply: replies[mood][language]
        };
    }

    window.AYOPersonality = {
        version: "1.0.0",
        detectMood: detectMood,
        respond: respond
    };

})();
