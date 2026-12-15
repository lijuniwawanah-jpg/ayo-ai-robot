
const app = document.querySelector(".robot-app");
const micButton = document.getElementById("micButton");
const statusText = document.getElementById("status");
const hintText = document.getElementById("hint");
const voiceLabel = document.getElementById("voiceLabel");
const connection = document.getElementById("connection");

const SpeechRecognition =
  window.SpeechRecognition || window.webkitSpeechRecognition;

let recognition = null;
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

function speak(message) {
  if (!("speechSynthesis" in window)) {
    setStatus("Sauti haipatikani", "Browser haiungi mkono sauti", "AYO");
    return;
  }

  stopSpeaking();

  const speech = new SpeechSynthesisUtterance(message);
  speech.lang = "sw-TZ";
  speech.rate = 0.9;
  speech.pitch = 1.12;
  speech.volume = 1;

  speech.onstart = () => {
    speaking = true;
    app.classList.add("speaking");
    setStatus("AYO anazungumza...", "Nakujibu kwa sauti", "NINAZUNGUMZA");
  };

  speech.onend = () => {
    speaking = false;
    app.classList.remove("speaking");
    setStatus("Niko tayari tena", "Unaweza kuzungumza nami", "GUSA KUZUNGUMZA");
  };

  speech.onerror = () => {
    speaking = false;
    app.classList.remove("speaking");
    setStatus("Tatizo la sauti", "Jaribu tena", "GUSA KUZUNGUMZA");
  };

  window.speechSynthesis.speak(speech);
}

function getReply(message) {
  const text = message.toLowerCase();

  if (text.includes("habari") || text.includes("hujambo")) {
    return "Habari rafiki yangu! Nimefurahi kuzungumza nawe. Mimi ni AYO.";
  }

  if (text.includes("jina")) {
    return "Mimi naitwa AYO, roboti wako binafsi.";
  }

  if (text.includes("mambo") || text.includes("unaendeleaje")) {
    return "Ninaendelea vizuri sana. Wewe unaendeleaje?";
  }

  if (text.includes("nani")) {
    return "Mimi ni AYO, rafiki yako wa akili bandia.";
  }

  if (text.includes("asante")) {
    return "Karibu sana! Nipo hapa kuzungumza nawe.";
  }

  if (text.includes("kwaheri")) {
    return "Kwaheri rafiki yangu. Tutaongea tena.";
  }

  return "Nimekusikia. Bado tunanijenga ili niweze kuelewa na kujibu maswali yako vizuri zaidi.";
}

function startListening() {
  if (!SpeechRecognition) {
    setStatus(
      "Microphone haitumiki",
      "Jaribu Chrome iliyosasishwa",
      "HAIPATIKANI"
    );
    return;
  }

  if (speaking) stopSpeaking();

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
    setStatus("Nimekusikia", spokenText, "NINAJIBU...");
    speak(getReply(spokenText));
  };

  recognition.onerror = (event) => {
    const errors = {
      "not-allowed": "Ruhusu matumizi ya microphone.",
      "no-speech": "Sikusikia sauti. Jaribu tena.",
      "network": "Tatizo la mtandao katika kutambua sauti.",
      "audio-capture": "Microphone haipatikani."
    };

    setStatus(
      "Kuna tatizo",
      errors[event.error] || "Jaribu tena.",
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
}

window.addEventListener("online", updateConnection);
window.addEventListener("offline", updateConnection);
updateConnection();
