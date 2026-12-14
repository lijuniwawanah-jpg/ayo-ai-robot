
const emotionLabel = document.getElementById("emotionLabel");
const mouth = document.getElementById("mouth");

const emotionMessages = {
  neutral: "I'm here with you.",
  happy: "I'm feeling happy to see you! ❤️",
  sad: "I'm feeling a little sad.",
  surprised: "Wow! That's surprising!",
  angry: "I'm feeling frustrated.",
  sleepy: "I'm getting sleepy... 😴",
  thinking: "Let me think about that..."
};

function changeEmotion(emotion) {
  document.body.dataset.emotion = emotion;

  emotionLabel.textContent =
    emotionMessages[emotion] || emotionMessages.neutral;

  document.querySelectorAll("[data-emotion]").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.emotion === emotion
    );
  });
}

document.querySelectorAll(".emotion-controls button").forEach(button => {
  button.addEventListener("click", () => {
    changeEmotion(button.dataset.emotion);
  });
});

// Local conversation engine - works offline.
const chatForm = document.getElementById("chatForm");
const messageInput = document.getElementById("messageInput");
const chatMessages = document.getElementById("chatMessages");

function addMessage(message, type) {
  const element = document.createElement("div");
  element.className = `message ${type}-message`;
  element.textContent = message;

  chatMessages.appendChild(element);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function getAyoResponse(message) {
  const text = message.toLowerCase();

  if (text.includes("hello") || text.includes("hi")) {
    changeEmotion("happy");
    return "Hello! I'm AYO, your personal companion. 😊";
  }

  if (text.includes("jina") || text.includes("name")) {
    changeEmotion("happy");
    return "My name is AYO. I'm your personal AI companion.";
  }

  if (text.includes("habari") || text.includes("mambo")) {
    changeEmotion("happy");
    return "Nzuri sana! Nafurahi kuzungumza na wewe. ❤️";
  }

  if (text.includes("nani") || text.includes("who are you")) {
    changeEmotion("happy");
    return "Mimi ni AYO, robot wako binafsi.";
  }

  if (text.includes("asante") || text.includes("thank")) {
    changeEmotion("happy");
    return "Karibu sana! Nipo hapa kukusaidia.";
  }

  if (text.includes("samahani") || text.includes("sorry")) {
    changeEmotion("neutral");
    return "Hakuna shida. Unaweza kuzungumza nami kwa uhuru.";
  }

  if (text.includes("unajisikia") || text.includes("feel")) {
    changeEmotion("thinking");
    return "Ninaweza kuonyesha hisia tofauti, na bado tunanijenga ili nielewe vizuri zaidi.";
  }

  changeEmotion("thinking");

  return "Nimepokea ujumbe wako. Bado tunanijengea akili yangu ya AI ili niweze kuelewa na kujibu maswali mengi zaidi.";
}

chatForm.addEventListener("submit", event => {
  event.preventDefault();

  const message = messageInput.value.trim();

  if (!message) return;

  addMessage(message, "user");
  messageInput.value = "";

  const response = getAyoResponse(message);

  setTimeout(() => {
    addMessage(response, "ayo");
  }, 400);
});

// Microphone permission and speech recognition, if supported.
const voiceButton = document.getElementById("voiceButton");
const voiceIcon = document.getElementById("voiceIcon");
const voiceLabel = document.getElementById("voiceLabel");

const SpeechRecognition =
  window.SpeechRecognition ||
  window.webkitSpeechRecognition;

let recognition = null;
let listening = false;

if (SpeechRecognition) {
  recognition = new SpeechRecognition();
  recognition.lang = "sw-TZ";
  recognition.continuous = false;
  recognition.interimResults = false;

  recognition.onstart = () => {
    listening = true;
    voiceButton.classList.add("listening");
    voiceIcon.textContent = "🔴";
    voiceLabel.textContent = "AYO IS LISTENING";
    changeEmotion("listening");
  };

  recognition.onresult = event => {
    const spokenText =
      event.results[0][0].transcript;

    messageInput.value = spokenText;
    chatForm.requestSubmit();
  };

  recognition.onerror = () => {
    voiceLabel.textContent = "VOICE ERROR - TRY AGAIN";
  };

  recognition.onend = () => {
    listening = false;
    voiceButton.classList.remove("listening");
    voiceIcon.textContent = "🎙";
    voiceLabel.textContent = "TALK TO AYO";
    changeEmotion("neutral");
  };
}

voiceButton.addEventListener("click", () => {
  if (!recognition) {
    addMessage(
      "Voice recognition is not supported by this browser. Please use a supported browser.",
      "ayo"
    );
    return;
  }

  if (listening) {
    recognition.stop();
  } else {
    recognition.start();
  }
});

// Online/offline indicator
function updateConnection() {
  const status = document.getElementById("connectionStatus");
  status.textContent = navigator.onLine
    ? "ONLINE"
    : "OFFLINE MODE";
}

window.addEventListener("online", updateConnection);
window.addEventListener("offline", updateConnection);

updateConnection();
changeEmotion("happy");

const app = document.querySelector(".robot-app");
const micButton = document.getElementById("micButton");
const statusText = document.getElementById("status");
const hintText = document.getElementById("hint");
const voiceLabel = document.getElementById("voiceLabel");
const connection = document.getElementById("connection");

const SpeechRecognition =
  window.SpeechRecognition || window.webkitSpeechRecognition;

let recognition;
let listening = false;
let speaking = false;

function setStatus(status, hint, label) {
  statusText.textContent = status;
  hintText.textContent = hint;
  voiceLabel.textContent = label;
}

function stopSpeaking() {
  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }

  speaking = false;
  app.classList.remove("speaking");
}

function speak(text) {
  if (!("speechSynthesis" in window)) {
    setStatus("Sauti haipatikani", "Browser yako haiungi mkono sauti", "AYO");
    return;
  }

  stopSpeaking();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "sw-TZ";
  utterance.rate = 0.92;
  utterance.pitch = 1.12;
  utterance.volume = 1;

  const voices = window.speechSynthesis.getVoices();

  const swahiliVoice = voices.find(voice =>
    voice.lang.toLowerCase().startsWith("sw")
  );

  if (swahiliVoice) {
    utterance.voice = swahiliVoice;
  }

  utterance.onstart = () => {
    speaking = true;
    app.classList.add("speaking");
    setStatus("AYO anazungumza...", "Nakujibu kwa sauti", "NINAZUNGUMZA");
  };

  utterance.onend = () => {
    speaking = false;
    app.classList.remove("speaking");
    setStatus("Niko tayari tena", "Unaweza kuzungumza nami", "GUSA KUZUNGUMZA");
  };

  utterance.onerror = () => {
    speaking = false;
    app.classList.remove("speaking");
    setStatus("Sauti imepata tatizo", "Jaribu tena", "GUSA KUZUNGUMZA");
  };

  window.speechSynthesis.speak(utterance);
}

function getReply(message) {
  const text = message.toLowerCase();

  if (text.includes("habari") || text.includes("hujambo")) {
    return "Habari rafiki yangu! Nimefurahi kuzungumza nawe. Mimi ni AYO.";
  }

  if (text.includes("jina")) {
    return "Mimi naitwa AYO, roboti wako binafsi.";
  }

  if (text.includes("unaendeleaje") || text.includes("mambo")) {
    return "Ninaendelea vizuri sana. Wewe unaendeleaje?";
  }

  if (text.includes("nani")) {
    return "Mimi ni AYO, rafiki yako wa akili bandia.";
  }

  if (text.includes("asante")) {
    return "Karibu sana! Nipo hapa kuzungumza nawe.";
  }

  if (text.includes("kwaheri") || text.includes("tutaonana")) {
    return "Kwaheri rafiki yangu. Tutaongea tena hivi karibuni.";
  }

  return "Nimekusikia. Kwa sasa bado najifunza kujibu maswali yako. Baadaye tutaunganisha akili yangu ya AI.";
}

function startListening() {
  if (!SpeechRecognition) {
    setStatus(
      "Microphone haitumiki",
      "Tumia Google Chrome au Microsoft Edge",
      "HAIPATIKANI"
    );
    return;
  }

  if (speaking) {
    stopSpeaking();
  }

  recognition = new SpeechRecognition();
  recognition.lang = "sw-TZ";
  recognition.continuous = false;
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  recognition.onstart = () => {
    listening = true;
    app.classList.add("listening");
    setStatus("AYO anakusikiliza...", "Sema unachotaka", "NASIKILIZA");
  };

  recognition.onresult = (event) => {
    const spokenText = event.results[0][0].transcript;
    const reply = getReply(spokenText);

    setStatus("Nimekusikia", spokenText, "NINAJIBU...");
    speak(reply);
  };

  recognition.onerror = (event) => {
    const messages = {
      "not-allowed": "Ruhusu matumizi ya microphone kwenye browser.",
      "no-speech": "Sikusikia sauti. Jaribu kuzungumza tena.",
      "network": "Tatizo la mtandao wakati wa kutambua sauti."
    };

    setStatus(
      "Kuna tatizo",
      messages[event.error] || "Jaribu tena.",
      "GUSA KUZUNGUMZA"
    );
  };

  recognition.onend = () => {
    listening = false;
    app.classList.remove("listening");
  };

  try {
    recognition.start();
  } catch (error) {
    setStatus("Jaribu tena", "Microphone haijaanza", "GUSA KUZUNGUMZA");
  }
}

micButton.addEventListener("click", () => {
  if (listening && recognition) {
    recognition.stop();
    return;
  }

  startListening();
});

function updateConnection() {
  connection.textContent = navigator.onLine ? "ONLINE" : "OFFLINE";
  connection.style.color = navigator.onLine ? "#56edcf" : "#ffb36b";
}

window.addEventListener("online", updateConnection);
window.addEventListener("offline", updateConnection);
updateConnection();

if ("speechSynthesis" in window) {
  window.speechSynthesis.getVoices();
  window.speechSynthesis.onvoiceschanged = () => {
    window.speechSynthesis.getVoices();
  };
}
