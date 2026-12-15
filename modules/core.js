
/* AYO CORE SYSTEM v1.0 */
(function () {
  "use strict";

  const KEY = "ayo_memory_v1";

  function normalize(value) {
    return String(value || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[.,!?;:]/g, "")
      .trim();
  }

  function readMemory() {
    try {
      return JSON.parse(localStorage.getItem(KEY)) || {
        name: "",
        preferences: {},
        conversations: []
      };
    } catch (error) {
      return {
        name: "",
        preferences: {},
        conversations: []
      };
    }
  }

  function saveMemory(data) {
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
      return true;
    } catch (error) {
      return false;
    }
  }

  function remember(key, value) {
    const data = readMemory();
    data[key] = value;
    return saveMemory(data);
  }

  function recall(key) {
    return readMemory()[key] ?? null;
  }

  function saveConversation(user, reply) {
    const data = readMemory();

    data.conversations.push({
      user: String(user),
      reply: String(reply),
      date: new Date().toISOString()
    });

    data.conversations = data.conversations.slice(-100);
    return saveMemory(data);
  }

  window.AYO = {
    version: "1.0.0",
    normalize,
    readMemory,
    remember,
    recall,
    saveConversation
  };

  console.log("AYO Core is ready.");
})();
