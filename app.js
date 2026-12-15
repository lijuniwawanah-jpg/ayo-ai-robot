
const app = document.querySelector(".robot-app");
const micButton = document.getElementById("micButton");
const statusText = document.getElementById("status");
const hintText = document.getElementById("hint");
const voiceLabel = document.getElementById("voiceLabel");
const connection = document.getElementById("connection");

let recognition = null;
let listening = false;

function showStatus(status, hint, label) {
  statusText.textContent = status;
  hintText.textContent = hint;
  voiceLabel.textContent = label;
}

function speak(message) {
  if (!("speechSynthesis" in window)) {
    showStatus("Sauti haipatikani", "Browser haitumii sauti", "AYO");
    return;
  }

  window.speechSynthesis.cancel();

  const voice = new SpeechSynthesisUtterance(message);
  voice.lang = "sw-TZ";
  voice.rate = 0.9;
  voice.pitch = 1.1;

  voice.onstart = () => {
    app.classList.add("speaking");
    showStatus("AYO anazungumza...", "Nakujibu kwa sauti", "NINAZUNGUMZA");
  };

  voice.onend = () => {
    app.classList.remove("speaking");
    showStatus("Niko tayari tena", "Zungumza nami", "GUSA KUZUNGUMZA");
  };

  voice.onerror = () => {
    app.classList.remove("speaking");
    showStatus("Tatizo la sauti", "Jaribu tena", "GUSA KUZUNGUMZA");
  };

  window.speechSynthesis.speak(voice);
}

function getReply(message) {
  const text = message.toLowerCase();

  if (text.includes("habari") || text.includes("hujambo")) {
    return "Habari rafiki yangu! Mimi ni AYO. Nafurahi kuzungumza nawe.";
  }

  if (text.includes("jina")) {
    return "Mimi naitwa AYO, roboti wako binafsi.";
  }

  if (text.includes("mambo")) {
    return "Poa sana! Wewe unaendeleaje?";
  }

  if (text.includes("asante")) {
    return "Karibu sana rafiki yangu.";
  }

  if (text.includes("nani")) {
    return "Mimi ni AYO, rafiki yako wa akili bandia.";
  }

  return "Nimekusikia rafiki yangu. Bado tunanijenga ili niweze kuelewa vizuri zaidi.";
}

function startListening() {
  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    showStatus(
      "Browser haitambui sauti",
      "Speech Recognition haipatikani kwenye browser hii.",
      "HAIPATIKANI"
    );
    return;
  }

  recognition = new SpeechRecognition();
  recognition.lang = "sw-TZ";
  recognition.continuous = false;
  recognition.interimResults = false;

  recognition.onstart = () => {
    listening = true;
    app.classList.add("listening");
    showStatus("AYO anakusikiliza...", "Sema unachotaka", "NASIKILIZA");
  };

  recognition.onresult = (event) => {
    const message = event.results[0][0].transcript;
    showStatus("Nimekusikia", message, "NINAJIBU...");
    speak(getReply(message));
  };

  recognition.onerror = (event) => {
    const errors = {
      "not-allowed": "Ruhusu microphone kwenye Chrome.",
      "no-speech": "Sikusikia. Jaribu tena.",
      "network": "Tatizo la mtandao katika kutambua sauti.",
      "audio-capture": "Microphone haipatikani."
    };

    showStatus(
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
    showStatus("Jaribu tena", "Microphone haijaanza.", "GUSA KUZUNGUMZA");
  }
}

micButton.addEventListener("click", () => {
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

showStatus(
  "Niko tayari kuzungumza nawe",
  "Gusa microphone kuanza kuzungumza",
  "GUSA KUZUNGUMZA"
);
