
/*
 * AYO AI ROBOT
 * OFFLINE BRAIN v4.0
 * Identity-first English intelligence
 */

(function () {
    "use strict";

    const VERSION = "4.0.0";

    function normalize(value) {
        return String(value || "")
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/[^a-z0-9\s]/g, " ")
            .replace(/\s+/g, " ")
            .trim();
    }

    function getLanguage() {
        return "en";
    }

    function includesAny(text, phrases) {
        return phrases.some(function (phrase) {
            return text.includes(normalize(phrase));
        });
    }

    // Questions about AYO himself.
    const selfQuestions = [
        "who are you",
        "what are you",
        "tell me about yourself",
        "describe yourself",
        "introduce yourself",
        "tell me who you are",
        "what is your purpose",
        "why were you created",
        "what is your mission",
        "what is your goal",
        "what can you do",
        "what are your abilities",
        "what are your features",
        "how can you help me",
        "what services do you provide",
        "are you human",
        "are you a real person",
        "are you alive",
        "what makes you different",
        "why should i use you",
        "what is special about you",
        "can you work offline",
        "do you work without internet"
    ];

    // Questions about Wawanah and the creator.
    const creatorQuestions = [
        "who created you",
        "who made you",
        "who developed you",
        "who is your developer",
        "who is your creator",
        "do you know wawanah",
        "do you know who wawanah is",
        "tell me about wawanah",
        "who exactly is wawanah",
        "have you heard of wawanah",
        "who is ashraf",
        "tell me about ashraf",
        "what is your creators name",
        "what is your creator name"
    ];

    function getIntroduction() {
        const profile = window.AYO_CREATOR;

        if (profile && profile.introduction) {
            if (typeof profile.introduction === "string") {
                return profile.introduction;
            }

            return profile.introduction.en ||
                "I am AYO AI Robot, a personal digital assistant.";
        }

        return "I am AYO AI Robot, a personal digital assistant created to help people.";
    }

    function findProfileAnswer(question) {
        const profile = window.AYO_CREATOR;

        if (!profile || !Array.isArray(profile.facts)) {
            return null;
        }

        for (const fact of profile.facts) {
            const questions = (fact.question || []).map(normalize);

            if (questions.some(function (phrase) {
                return question === phrase || question.includes(phrase);
            })) {
                return fact.answerEnglish || fact.answer || null;
            }
        }

        return null;
    }

    function answerSelfQuestion(question) {
        if (includesAny(question, [
            "who are you",
            "what are you",
            "tell me about yourself",
            "describe yourself",
            "introduce yourself",
            "tell me who you are"
        ])) {
            return getIntroduction();
        }

        return findProfileAnswer(question);
    }

    function answerCreatorQuestion(question) {
        const profile = window.AYO_CREATOR;

        if (!profile) {
            return "I am AYO AI Robot. My creator information is not currently available.";
        }

        const name = profile.fullName ||
            "my developer";

        const nickname = profile.workName || "Wawanah";

        return "Yes! " + nickname + " is " + name +
            ", my creator and developer. He created me to become a useful personal digital assistant.";
    }

    function answerCapabilities(question) {
        const profile = window.AYO_CREATOR;

        if (includesAny(question, [
            "what can you do",
            "what are your abilities",
            "what are your features",
            "how can you help me",
            "what services do you provide"
        ])) {
            const abilities = profile && profile.abilities;

            if (Array.isArray(abilities) && abilities.length) {
                return "My current capabilities include: " +
                    abilities.join("; ") +
                    ". My abilities depend on the features installed and the device I am using.";
            }

            return "I can communicate through supported voice features, answer programmed questions, retrieve online information and manage personal tasks.";
        }

        if (includesAny(question, [
            "can you work offline",
            "do you work without internet",
            "can you work without internet"
        ])) {
            return "Yes. I have limited offline capabilities through my programmed knowledge and locally stored information. Online searches require an internet connection.";
        }

        if (includesAny(question, [
            "are you human",
            "are you a real person",
            "are you alive"
        ])) {
            return "I am a digital assistant software system, not a human being. I do not have human consciousness or feelings.";
        }

        return null;
    }

    function think(message) {
        const question = normalize(message);

        if (!question) return null;

        // Identity and creator questions must never go to web search.
        if (includesAny(question, creatorQuestions)) {
            return answerCreatorQuestion(question);
        }

        if (includesAny(question, selfQuestions)) {
            const answer = answerSelfQuestion(question);
            if (answer) return answer;

            return "I am AYO AI Robot, a personal digital assistant created by Wawanah. I help with conversations, information retrieval and digital tasks.";
        }

        const capabilityAnswer = answerCapabilities(question);
        if (capabilityAnswer) return capabilityAnswer;

        // Match the creator's other programmed facts.
        const profileAnswer = findProfileAnswer(question);
        if (profileAnswer) return profileAnswer;

        // General knowledge can be handled by other modules.
        return null;
    }

    window.AYOBrain = {
        version: VERSION,
        think: think
    };

})();
