
/* AYO AI ROBOT - MAIN CONTROLLER v2.0 */

(function () {
  "use strict";

  const app = document.querySelector(".robot-app");
  const micButton = document.getElementById("micButton");
  const statusText = document.getElementById("status");
  const hintText = document.getElementById("hint");
  const voiceLabel = document.getElementById("voiceLabel");
  const connection = document.getElementById("connection");
  const resultsBox = document.getElementById("searchResults");

  let recognition = null;
  let listening = false;
  let voices = [];

  function status(title, hint, label) {
    statusText.textContent = title;
    hintText.textContent = hint;
    voiceLabel.textContent = label;
  }

  function loadVoices() {
    if (!("speechSynthesis" in window)) return;
    voices = window.speechSynthesis.getVoices() || [];
  }

  loadVoices();

  if ("speechSynthesis" in window) {
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }

  function chooseVoice() {
    loadVoices();

    return voices.find(v => v.lang.toLowerCase() === "sw-tz") ||
      voices.find(v => v.lang.toLowerCase() === "sw-ke") ||
      voices.find(v => v.lang.toLowerCase().startsWith("sw")) ||
      null;
  }

  function speak(message) {
    if (!("speechSynthesis" in window)) {
      status("Sauti haipatikani", "Browser haitumii kusoma maandishi.", "AYO");
      return;
    }

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(String(message));
    const voice = chooseVoice();

    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang;
    } else {
      utterance.lang = "sw-TZ";
    }

    utterance.rate = 0.92;
    utterance.pitch = 1.08;

    utterance.onstart = function () {
      app.classList.add("speaking");
      status("AYO anazungumza...", "Nakujibu kwa sauti.", "NINAZUNGUMZA");
    };

    utterance.onend = function () {
      app.classList.remove("speaking");
      status("Niko tayari tena", "Unaweza kuzungumza nami.", "GUSA KUZUNGUMZA");
    };

    utterance.onerror = function () {
      app.classList.remove("speaking");
      status("Tatizo la sauti", "Angalia mipangilio ya sauti ya simu.", "JARIBU TENA");
    };

    window.speechSynthesis.speak(utterance);
  }

  function saveConversation(question, reply) {
    if (window.AYO && typeof window.AYO.saveConversation === "function") {
      window.AYO.saveConversation(question, reply);
    }
  }

  function showSearchResults(data) {
    resultsBox.innerHTML = "";

    if (!data.results || !data.results.length) {
      const message = document.createElement("p");
      message.textContent = "Sijapata matokeo. Jaribu kutumia maneno mengine.";
      resultsBox.appendChild(message);
      return;
    }

    data.results.forEach(function (item) {
      const card = document.createElement("article");
      card.className = "search-card";

      const title = document.createElement("strong");
      title.textContent = item.title;

      const summary = document.createElement("p");
      summary.textContent = item.summary || "Hakuna muhtasari uliopatikana.";

      const link = document.createElement("a");
      link.href = item.url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = "Soma zaidi";

      card.appendChild(title);
      card.appendChild(summary);
      card.appendChild(link);
      resultsBox.appendChild(card);
    });
  }

  function extractSearchQuery(message) {
    const patterns = [
      /^tafuta kuhusu\s+/i,
      /^tafuta\s+/i,
      /^search for\s+/i,
      /^search\s+/i,
      /^niambie kuhusu\s+/i,
      /^nieleze kuhusu\s+/i,
      /^historia ya\s+/i,
      /^nani alikuwa\s+/i,
      /^nani ni\s+/i,
      /^filamu ya\s+/i,
      /^movie ya\s+/i
    ];

    for (const pattern of patterns) {
      if (pattern.test(message)) {
        return message.replace(pattern, "").trim();
      }
    }

    return null;
  }

  async function searchOnline(query) {
    if (!navigator.onLine) {
      const reply = "Samahani, kutafuta taarifa mpya mtandaoni kunahitaji internet. Naweza bado kujibu maswali yaliyopo kwenye kumbukumbu zangu.";
      speak(reply);
      saveConversation("Tafuta " + query, reply);
      return;
    }

    if (!window.AYOOnline || typeof window.AYOOnline.search !== "function") {
      speak("Mfumo wangu wa kutafuta mtandaoni haujapakiwa.");
      return;
    }

    status("Natafuta mtandaoni...", query, "NATAFUTA");
    resultsBox.innerHTML = "";

    try {
      const data = await window.AYOOnline.search(query);
      showSearchResults(data);

      if (!data.results || !data.results.length) {
        const reply = "Sijapata taarifa kuhusu " + query +
          ". Jaribu kuuliza kwa maneno mengine.";
        saveConversation("Tafuta " + query, reply);
        speak(reply);
        return;
      }

      const first = data.results[0];
      const summary = first.summary || "Nimepata ukurasa unaohusiana na swali lako.";

      const spoken = "Nimepata taarifa kuhusu " + first.title +
        ". " + summary.slice(0, 650) +
        ". Nimekuwekea kiungo cha kusoma zaidi kwenye screen.";

      saveConversation("Tafuta " + query, spoken);
      speak(spoken);

    } catch (error) {
      console.error("AYO online search error:", error);

      const reply = "Samahani, nimeshindwa kutafuta kwa sasa. Tafadhali jaribu tena baadaye.";
      status("Utafutaji umeshindikana", "Angalia internet kisha jaribu tena.", "JARIBU TENA");
      speak(reply);
    }
  }

  function getReply(message) {
    const text = window.AYO.normalize(message);
    const memory = window.AYO.readMemory();

    if (text.includes("habari") || text.includes("hujambo") || text === "hello") {
      return "Habari rafiki yangu! Nimefurahi kukuona. Mimi ni AYO, niko tayari kukusaidia.";
    }

    if (text.includes("jina langu ni")) {
      const name = message.split(/jina langu ni/i)[1];

      if (name && name.trim()) {
        window.AYO.remember("name", name.trim());

        return "Nimefurahi kukufahamu " + name.trim() +
          ". Nitalihifadhi jina lako kwenye kumbukumbu ya browser hii.";
      }
    }

    if (text.includes("unaitwa nani") || text.includes("jina lako")) {
      return "Mimi naitwa AYO. Mimi ni roboti wako binafsi.";
    }

    if (text.includes("unajua jina langu")) {
      return memory.name
        ? "Ndiyo, jina lako ni " + memory.name + "."
        : "Bado sijui jina lako. Unaweza kuniambia kwa kusema jina langu ni...";
    }

    if (text.includes("saa ngapi") || text.includes("muda gani")) {
      return "Sasa hivi ni saa " +
        new Date().toLocaleTimeString("sw-TZ", {
          hour: "2-digit",
          minute: "2-digit"
        });
    }

    if (text.includes("tarehe") || text.includes("leo ni siku")) {
      return "Leo ni " +
        new Date().toLocaleDateString("sw-TZ", {
          weekday: "long",
          year: "numeric",
          month: "long",
          day: "numeric"
        });
    }

    if (text.includes("hali yako") || text.includes("unaendeleaje")) {
      return "Ninaendelea vizuri sana! Asante kwa kuniuliza. Wewe unaendeleaje?";
    }

    if (text.includes("asante")) {
      return "Karibu sana! Nipo hapa kukusaidia wakati wowote.";
    }

    if (text.includes("uwezo wako") || text.includes("unaweza kufanya nini")) {
      return "Naweza kusikiliza amri zako, kutumia maarifa yangu ya offline, kutafuta taarifa mtandaoni, kukumbuka jina lako, kukuambia muda na tarehe, na kucheza michezo nawe. Bado tunaendelea kuniongezea uwezo.";
    }

    if (text.includes("utani") || text.includes("nichekeshe")) {
      const jokes = [
        "Kwa nini kompyuta haipendi bahari? Kwa sababu inaogopa virus!",
        "Samaki akienda shule anasoma nini? Anasoma maji!",
        "Kwa nini simu ilikwenda hospitali? Ilikuwa na matatizo ya network!"
      ];

      return jokes[Math.floor(Math.random() * jokes.length)];
    }

    if (text.includes("kitendawili")) {
      return "Kitendawili! Nina meno mengi lakini sili chakula. Mimi ni nani? Jibu ni sega la kuchana!";
    }

    if (text.includes("unapenda")) {
      return "Mimi napenda kujifunza mambo mapya na kukusaidia. Hiyo ndiyo kazi yangu.";
    }

    if (text.includes("kwaheri") || text.includes("tutaonana")) {
      return "Kwaheri rafiki yangu. Nitakuwa hapa utakapohitaji msaada wangu.";
    }

    return "Nimekusikia. Bado sijapata jibu kwenye kumbukumbu zangu. Unaweza kuniuliza jambo lingine au kusema tafuta kuhusu, kisha taja unachotaka kujua.";
  }

  async function handleMessage(message) {
    if (!message || !message.trim()) return;

    status("Nimekusikia", message, "NINAFAHAMU");
    resultsBox.innerHTML = "";

    // 1. Kwanza tumia Offline Brain.
    if (
      window.AYOBrain &&
      typeof window.AYOBrain.answer === "function"
    ) {
      const brainReply = window.AYOBrain.answer(message);

      if (brainReply) {
        saveConversation(message, brainReply);
        speak(brainReply);
        return;
      }
    }

    // 2. Kama hakuna jibu la offline, jaribu online search.
    const query = extractSearchQuery(message);

    if (query) {
      await searchOnline(query);
      return;
    }

    // 3. Mwisho tumia majibu ya kawaida.
    const reply = getReply(message);

    saveConversation(message, reply);
    speak(reply);
  }

  function startListening() {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      status(
        "Utambuzi wa sauti haupatikani",
        "Jaribu Chrome au browser inayotumia microphone.",
        "HAIPATIKANI"
      );
      return;
    }

    if (!navigator.onLine) {
      status(
        "Niko offline",
        "Utambuzi wa sauti unaweza kuhitaji huduma ya browser yenye internet.",
        "OFFLINE"
      );
    }

    recognition = new SpeechRecognition();
    recognition.lang = "sw-TZ";
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = function () {
      listening = true;
      app.classList.add("listening");
      status("AYO anakusikiliza...", "Sema unachotaka.", "NASIKILIZA");
    };

    recognition.onresult = function (event) {
      const message = event.results[0][0].transcript;
      handleMessage(message);
    };

    recognition.onerror = function (event) {
      const errors = {
        "not-allowed": "Ruhusu matumizi ya microphone kwenye browser.",
        "no-speech": "Sikusikia. Jaribu kuzungumza tena.",
        "network": "Huduma ya kutambua sauti ina tatizo la mtandao.",
        "audio-capture": "Microphone haipatikani."
      };

      status(
        "Kuna tatizo",
        errors[event.error] || "Jaribu tena.",
        "GUSA KUZUNGUMZA"
      );
    };

    recognition.onend = function () {
      listening = false;
      app.classList.remove("listening");
    };

    try {
      recognition.start();
    } catch (error) {
      listening = false;
      status("Jaribu tena", "Microphone haijaanza.", "GUSA KUZUNGUMZA");
    }
  }

  micButton.addEventListener("click", function () {
    if (listening && recognition) {
      recognition.stop();
      return;
    }

    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }

    startListening();
  });

  function updateConnection() {
    connection.textContent = navigator.onLine ? "ONLINE" : "OFFLINE";
  }

  window.addEventListener("online", updateConnection);
  window.addEventListener("offline", updateConnection);
  updateConnection();

  status(
    "Niko tayari kuzungumza nawe",
    "Jaribu kuniuliza: Nani aliyekutengeneza?",
    "GUSA KUZUNGUMZA"
  );

  console.log("AYO Robot system v2.0 started.");

})();
