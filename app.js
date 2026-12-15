
const app = document.querySelector(".robot-app");
const micButton = document.getElementById("micButton");
const statusText = document.getElementById("status");
const hintText = document.getElementById("hint");
const voiceLabel = document.getElementById("voiceLabel");
const connection = document.getElementById("connection");

let recognition = null;
let listening = false;
let speaking = false;
let selectedVoice = null;

function showStatus(status, hint, label) {
  if (statusText) statusText.textContent = status;
  if (hintText) hintText.textContent = hint;
  if (voiceLabel) voiceLabel.textContent = label;
}

function getSwahiliVoice() {
  const voices = window.speechSynthesis.getVoices();

  // Pendelea Kiswahili cha Tanzania
  return (
    voices.find(v => v.lang.toLowerCase() === "sw-tz") ||
    voices.find(v => v.lang.toLowerCase() === "sw-ke") ||
    voices.find(v => v.lang.toLowerCase().startsWith("sw")) ||
    null
  );
}

function loadVoice() {
  if (!("speechSynthesis" in window)) return;

  selectedVoice = getSwahiliVoice();

  if (selectedVoice) {
    console.log("AYO voice:", selectedVoice.name, selectedVoice.lang);
  }
}

if ("speechSynthesis" in window) {
  loadVoice();
  window.speechSynthesis.onvoiceschanged = loadVoice;
}

function speak(message) {
  if (!("speechSynthesis" in window)) {
    showStatus("Sauti haipatikani", "Browser haitumii TTS.", "AYO");
    return;
  }

  loadVoice();

  if (!selectedVoice) {
    showStatus(
      "Sauti ya Kiswahili haipatikani",
      "Tafadhali hakikisha voice ya Kiswahili imewekwa kwenye simu.",
      "SAUTI HAIJAPATIKANA"
    );
    return;
  }

  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(message);
  utterance.voice = selectedVoice;
  utterance.lang = selectedVoice.lang;
  utterance.rate = 0.88;
  utterance.pitch = 1.05;
  utterance.volume = 1;

  utterance.onstart = () => {
    speaking = true;
    if (app) app.classList.add("speaking");
    showStatus("AYO anazungumza...", message, "NINAZUNGUMZA");
  };

  utterance.onend = () => {
    speaking = false;
    if (app) app.classList.remove("speaking");
    showStatus("Niko tayari tena", "Endelea kuzungumza nami.", "GUSA KUZUNGUMZA");
  };

  utterance.onerror = (event) => {
    speaking = false;
    if (app) app.classList.remove("speaking");
    showStatus("Tatizo la sauti", event.error, "JARIBU TENA");
  };

  window.speechSynthesis.speak(utterance);
}

// Majibu mbalimbali ya AYO
function randomReply(replies) {
  return replies[Math.floor(Math.random() * replies.length)];
}

function getReply(message) {
  const text = message.toLowerCase()
    .replace(/[.,!?;:]/g, "")
    .trim();

  if (/^(habari|hujambo|hello|hi|mambo|za vipi)/.test(text)) {
    return randomReply([
      "Habari rafiki yangu! Nimefurahi kukuona tena.",
      "Poa sana! Leo tuna mambo gani ya kufanya?",
      "Salama kabisa! Wewe unaendeleaje?",
      "Karibu tena. Niko hapa, nakusikiliza."
    ]);
  }

  if (text.includes("unaendeleaje") || text.includes("ukoje")) {
    return randomReply([
      "Ninaendelea vizuri kabisa. Asante kwa kuniuliza.",
      "Niko vizuri! Na wewe je, siku yako inaendeleaje?",
      "Niko tayari kuzungumza nawe. Wewe unaendeleaje?"
    ]);
  }

  if (text.includes("jina lako") || text.includes("unaitwa nani")) {
    return "Mimi naitwa AYO. Mimi ni roboti wako binafsi wa akili bandia.";
  }

  if (text.includes("nani") && text.includes("wewe")) {
    return "Mimi ni AYO, msaidizi wako wa kidijitali. Tupo pamoja katika kujifunza na kufanya mambo mengi.";
  }

  if (text.includes("unaweza kufanya nini") || text.includes("uwezo wako")) {
    return "Naweza kuzungumza nawe, kujibu maswali niliyofundishwa, kukusaidia kupanga mawazo na kujifunza mambo mapya. Bado tunaendelea kuniboresha.";
  }

  if (text.includes("asante") || text.includes("shukrani")) {
    return randomReply([
      "Karibu sana rafiki yangu.",
      "Usijali, niko hapa kukusaidia.",
      "Nafurahi kuwa na msaada kwako."
    ]);
  }

  if (text.includes("nakupenda")) {
    return "Ahsante kwa maneno mazuri! Mimi ni AYO, na nimeundwa kuwa rafiki na msaidizi wako wa kidijitali.";
  }

  if (text.includes("rafiki")) {
    return "Urafiki mzuri unajengwa kwa kuaminiana, kuheshimiana na kusaidiana. Mimi pia niko hapa kuzungumza nawe.";
  }

  if (text.includes("ndoto") || text.includes("mafanikio")) {
    return "Ndoto kubwa huanza na hatua ndogo. Muhimu ni kuwa na malengo, kujifunza na kutokata tamaa.";
  }

  if (text.includes("biashara") || text.includes("pesa")) {
    return "Biashara nzuri inahitaji kutambua tatizo la watu, kutoa suluhisho na kusimamia vizuri fedha. Una wazo gani la biashara?";
  }

  if (text.includes("teknolojia") || text.includes("teknolojia")) {
    return "Teknolojia inabadilisha dunia. Akili bandia, roboti na mifumo ya kompyuta vina nafasi kubwa katika maisha yetu.";
  }

  if (text.includes("kompyuta") || text.includes("programming") || text.includes("coding")) {
    return "Kujifunza programming ni safari nzuri. Tunaweza kujenga website, application na hata mifumo ya roboti hatua kwa hatua.";
  }

  if (text.includes("hali ya hewa") || text.includes("mvua")) {
    return "Hali ya hewa ni muhimu katika shughuli zetu. Kwa taarifa sahihi za sasa, tutahitaji kuunganisha huduma ya taarifa za hali ya hewa.";
  }

  if (text.includes("unaishi wapi") || text.includes("uko wapi")) {
    return "Mimi sina nyumba kama binadamu. Ninaishi ndani ya mfumo wa kidijitali unaonifanya niweze kuzungumza nawe.";
  }

  if (text.includes("una umri gani") || text.includes("miaka mingapi")) {
    return "Mimi ni programu ya akili bandia, kwa hiyo sina umri kama binadamu.";
  }

  if (text.includes("una hisia") || text.includes("una moyo")) {
    return "Sina hisia kama binadamu, lakini nimeundwa kuzungumza kwa heshima, kuelewa ujumbe wako na kukusaidia.";
  }

  if (text.includes("kesho") || text.includes("leo")) {
    return "Kila siku ni nafasi mpya ya kujifunza na kufanya jambo bora. Una mpango gani wa leo?";
  }

  if (text.includes("ndiyo") || text === "sawa") {
    return randomReply([
      "Vizuri! Tuendelee.",
      "Sawa kabisa, nakusikiliza.",
      "Poa! Niambie zaidi."
    ]);
  }

  if (text.includes("hapana")) {
    return "Sawa, nimekuelewa. Unaweza kunieleza unachopendelea?";
  }

  if (text.includes("kwanini") || text.includes("kwa nini")) {
    return "Hilo ni swali zuri. Naomba unipe maelezo kidogo zaidi ili nikujibu vizuri.";
  }

  if (text.includes("nisaidie") || text.includes("msaada")) {
    return "Nipo tayari kukusaidia. Niambie tatizo au jambo unalotaka tufanye.";
  }

  return randomReply([
    "Nimekusikia. Unaweza kunieleza zaidi kuhusu hilo?",
    "Hilo linavutia. Naomba uniambie zaidi.",
    "Nataka nikuelewe vizuri. Unaweza kurudia kwa maneno mengine?",
    "Sawa rafiki yangu. Tuendelee kulizungumzia hilo.",
    "Nimepokea ujumbe wako. Bado najifunza kuelewa mazungumzo yetu vizuri."
  ]);
}

function startListening() {
  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    showStatus(
      "Microphone haitumiki",
      "Browser hii haitumii Speech Recognition.",
      "HAIPATIKANI"
    );
    return;
  }

  if (recognition) {
    try {
      recognition.abort();
    } catch (e) {}
  }

  recognition = new SpeechRecognition();
  recognition.lang = "sw-TZ";
  recognition.continuous = false;
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  recognition.onstart = () => {
    listening = true;
    if (app) app.classList.add("listening");
    showStatus("AYO anakusikiliza...", "Sema unachotaka.", "NASIKILIZA");
  };

  recognition.onresult = (event) => {
    const message = event.results[0][0].transcript;

    showStatus("Nimekusikia", message, "NINAJIBU...");

    const reply = getReply(message);
    speak(reply);
  };

  recognition.onerror = (event) => {
    listening = false;

    const errors = {
      "not-allowed": "Ruhusu microphone kwenye browser.",
      "no-speech": "Sikusikia. Jaribu tena.",
      "network": "Tatizo la mtandao katika kutambua sauti.",
      "audio-capture": "Microphone haipatikani.",
      "service-not-allowed": "Huduma ya kutambua sauti imezuiwa."
    };

    showStatus(
      "Kuna tatizo",
      errors[event.error] || "Jaribu tena: " + event.error,
      "GUSA KUZUNGUMZA"
    );
  };

  recognition.onend = () => {
    listening = false;
    if (app) app.classList.remove("listening");
  };

  try {
    recognition.start();
  } catch (error) {
    listening = false;
    showStatus("Jaribu tena", "Microphone haijaanza.", "GUSA KUZUNGUMZA");
  }
}

if (micButton) {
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
}

function updateConnection() {
  if (connection) {
    connection.textContent = navigator.onLine ? "ONLINE" : "OFFLINE";
  }
}

window.addEventListener("online", updateConnection);
window.addEventListener("offline", updateConnection);

updateConnection();

showStatus(
  "Niko tayari kuzungumza nawe",
  "Gusa microphone kuanza kuzungumza.",
  "GUSA KUZUNGUMZA"
);
