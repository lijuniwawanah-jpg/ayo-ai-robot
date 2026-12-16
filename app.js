
/* AYO AI ROBOT - APP v5.0
   Bilingual Voice Assistant: Swahili + English
*/

(function () {
    "use strict";

    const app = document.querySelector(".robot-app");
    const micButton = document.getElementById("micButton");
    const statusText = document.getElementById("status");
    const hintText = document.getElementById("hint");
    const voiceLabel = document.getElementById("voiceLabel");
    const connection = document.getElementById("connection");

    const SpeechRecognition =
        window.SpeechRecognition || window.webkitSpeechRecognition;

   let currentLanguage = "en";
window.AYOLanguage = "en";

    let recognition = null;
    let recognitionActive = false;
    let autoListening = true;
    let processing = false;
    let isSpeaking = false;
    let permissionDenied = false;
    let restartTimer = null;

    function setStatus(status, hint) {
        if (statusText) statusText.textContent = status;
        if (hintText) hintText.textContent = hint;
    }

    function setRobotState(state) {
        if (!app) return;

        app.classList.remove("listening", "speaking", "dancing");

        if (state) app.classList.add(state);
    }

    function getLanguageCode() {
        return currentLanguage === "en" ? "en-US" : "sw-TZ";
    }

    function getLanguageName() {
        return currentLanguage === "en" ? "English" : "Kiswahili";
    }

    function findVoice(language) {
        const voices = window.speechSynthesis.getVoices();

        if (language === "en") {
            return (
                voices.find(v => v.lang.toLowerCase() === "en-us") ||
                voices.find(v => v.lang.toLowerCase().startsWith("en")) ||
                null
            );
        }

        return (
            voices.find(v => v.lang.toLowerCase() === "sw-tz") ||
            voices.find(v => v.lang.toLowerCase() === "sw-ke") ||
            voices.find(v => v.lang.toLowerCase().startsWith("sw")) ||
            null
        );
    }

    function speak(message, callback) {
        if (!message || !("speechSynthesis" in window)) {
            if (callback) callback();
            return;
        }

        window.speechSynthesis.cancel();

        const utterance = new SpeechSynthesisUtterance(message);
        utterance.lang = getLanguageCode();
        utterance.rate = 0.9;
        utterance.pitch = 1.1;

        const voice = findVoice(currentLanguage);
        if (voice) utterance.voice = voice;

        isSpeaking = true;
        setRobotState("speaking");

        setStatus(
            currentLanguage === "en" ? "Speaking..." : "Nazungumza...",
            getLanguageName()
        );

        utterance.onend = function () {
            isSpeaking = false;
            setRobotState("");

            if (callback) callback();
            else scheduleListening();
        };

        utterance.onerror = function () {
            isSpeaking = false;
            setRobotState("");

            if (callback) callback();
            else scheduleListening();
        };

        window.speechSynthesis.speak(utterance);
    }

    function stopListening() {
        clearTimeout(restartTimer);

        if (recognition) {
            try {
                recognition.stop();
            } catch (error) {
                console.log("Recognition already stopped.");
            }
        }

        recognitionActive = false;
    }

    function scheduleListening() {
        clearTimeout(restartTimer);

        if (
            !autoListening ||
            permissionDenied ||
            processing ||
            isSpeaking
        ) return;

        restartTimer = setTimeout(function () {
            startListening();
        }, 1200);
    }

    function switchLanguage(language) {
        currentLanguage = language;
        window.AYOLanguage = language;

        stopListening();

        const confirmation = language === "en"
            ? "Okay. I will speak English from now on."
            : "Sawa. Kuanzia sasa nitazungumza Kiswahili.";

        speak(confirmation, function () {
            scheduleListening();
        });
    }

    function checkLanguageCommand(message) {
        const text = String(message || "").toLowerCase();

        const englishCommands = [
            "speak english",
            "switch to english",
            "zungumza kiingereza",
            "ongea kiingereza",
            "tumia kiingereza"
        ];

        const swahiliCommands = [
            "speak swahili",
            "switch to swahili",
            "zungumza kiswahili",
            "ongea kiswahili",
            "tumia kiswahili"
        ];

        if (englishCommands.some(x => text.includes(x))) {
            switchLanguage("en");
            return true;
        }

        if (swahiliCommands.some(x => text.includes(x))) {
            switchLanguage("sw");
            return true;
        }

        return false;
    }

   
async function getReply(message) {
    // AYO AI - Main intelligence
    try {
        const response = await fetch(
            "https://ayo-ai-robot-production-737e0329.up.railway.app/chat",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ message })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "AI request failed");
        }

        if (data.answer && data.answer.trim()) {
            return data.answer;
        }
    } catch (error) {
        console.warn("AYO AI unavailable:", error);
    }

    // Fallback: Personal Assistant
    if (
        window.AYOAssistant &&
        typeof window.AYOAssistant.respond === "function"
    ) {
        const reply = window.AYOAssistant.respond(message);
        if (reply) return reply;
    }

    // Fallback: Personality
    if (
        window.AYOPersonality &&
        typeof window.AYOPersonality.respond === "function"
    ) {
        const result = window.AYOPersonality.respond(message);

        if (result) {
            if (app) app.dataset.mood = result.mood;
            return result.reply;
        }
    }

    if (app) delete app.dataset.mood;

    // Fallback: Offline Brain
    if (window.AYOBrain && typeof window.AYOBrain.think === "function") {
        const answer = window.AYOBrain.think(message);
        if (answer) return answer;
    }

    // Fallback: Online Search
    if (window.AYOOnline && typeof window.AYOOnline.search === "function") {
        try {
            const result = await window.AYOOnline.search(message);

            if (typeof result === "string" && result.trim()) {
                return result;
            }

            if (result && typeof result === "object") {
                return result.answer ||
                    result.summary ||
                    result.extract ||
                    null;
            }
        } catch (error) {
            console.warn("Online search failed:", error);
        }
    }

    return "I'm having trouble connecting to my AI brain. Please try again.";
}
    async function handleMessage(message) {
        if (!message || processing) return;

        processing = true;
        stopListening();

      

        setRobotState("");
        setStatus(
            currentLanguage === "en" ? "Thinking..." : "Nafikiri...",
            ""
        );

        let reply;

        try {
            reply = await getReply(message);
        } catch (error) {
            console.error("AYO reply error:", error);
        }

        if (!reply) {
            reply = currentLanguage === "en"
                ? "Sorry, I could not find an answer."
                : "Samahani, sijapata jibu.";
        }

        if (window.AYO && typeof window.AYO.saveConversation === "function") {
            try {
                window.AYO.saveConversation(message, reply);
            } catch (error) {
                console.warn("Could not save conversation:", error);
            }
        }

        processing = false;
        speak(reply);
    }

    function startListening() {
        if (
            !SpeechRecognition ||
            !autoListening ||
            permissionDenied ||
            processing ||
            isSpeaking ||
            recognitionActive
        ) return;

        const newRecognition = new SpeechRecognition();

        recognition = newRecognition;
        newRecognition.lang = getLanguageCode();
        newRecognition.continuous = false;
        newRecognition.interimResults = false;
        newRecognition.maxAlternatives = 1;

        newRecognition.onstart = function () {
            recognitionActive = true;

            setRobotState("listening");

            setStatus(
                currentLanguage === "en" ? "Listening..." : "Ninasikiliza...",
                getLanguageName()
            );
        };

        newRecognition.onresult = function (event) {
            const message = event.results[0][0].transcript;

            console.log("AYO heard:", message);

            handleMessage(message);
        };

        newRecognition.onerror = function (event) {
            console.warn("Microphone error:", event.error);

            recognitionActive = false;

            if (event.error === "not-allowed" ||
                event.error === "service-not-allowed") {
                permissionDenied = true;
                autoListening = false;

                setStatus(
                    currentLanguage === "en"
                        ? "Microphone permission required"
                        : "Ruhusa ya kipaza sauti inahitajika",
                    ""
                );
                return;
            }

            if (event.error === "audio-capture") {
                setStatus(
                    currentLanguage === "en"
                        ? "Microphone not found"
                        : "Kipaza sauti hakijapatikana",
                    ""
                );
            }
        };

        newRecognition.onend = function () {
            recognitionActive = false;
            setRobotState("");

            if (!processing && !isSpeaking) {
                scheduleListening();
            }
        };

        try {
            newRecognition.start();
        } catch (error) {
            recognitionActive = false;
            console.warn("Could not start listening:", error);
            scheduleListening();
        }
    }

    if (micButton) {
        micButton.addEventListener("click", function () {
            if (recognitionActive) {
                autoListening = false;
                stopListening();
                setRobotState("");
                return;
            }

            permissionDenied = false;
            autoListening = true;
            startListening();
        });
    }

    if (connection) {
        connection.textContent = navigator.onLine
            ? "Online"
            : "Offline";
    }

    window.addEventListener("online", function () {
        if (connection) connection.textContent = "Online";
    });

    window.addEventListener("offline", function () {
        if (connection) connection.textContent = "Offline";
    });

    if (!SpeechRecognition) {
        setStatus(
            "Speech recognition unavailable",
            "Use a supported browser"
        );
        return;
    }

    if ("speechSynthesis" in window) {
        window.speechSynthesis.onvoiceschanged = function () {
            window.speechSynthesis.getVoices();
        };
    }

    setStatus(
        currentLanguage === "en" ? "AYO is ready" : "AYO yuko tayari",
        getLanguageName()
    );

    // Start listening after the page loads.
    window.addEventListener("load", function () {
        setTimeout(startListening, 1000);
    });

})();
