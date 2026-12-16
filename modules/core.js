
/* AYO CORE SYSTEM v2.0
   Long-Term Local Memory
   Conversation History
   Personal Preferences
   No AI APIs
*/

(function () {
  "use strict";

  const KEY = "ayo_memory_v1";
  const MAX_CONVERSATIONS = 200;

  const DEFAULT_MEMORY = {
    version: "2.0.0",
    name: "",
    preferences: {},
    facts: {},
    conversations: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  // NORMALIZE TEXT
  function normalize(value) {
    return String(value || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[.,!?;:]/g, "")
      .trim();
  }

  // CREATE SAFE MEMORY STRUCTURE
  function prepareMemory(data) {
    const memory = {
      ...DEFAULT_MEMORY,
      ...(data && typeof data === "object" ? data : {})
    };

    memory.preferences =
      memory.preferences &&
      typeof memory.preferences === "object"
        ? memory.preferences
        : {};

    memory.facts =
      memory.facts &&
      typeof memory.facts === "object"
        ? memory.facts
        : {};

    memory.conversations =
      Array.isArray(memory.conversations)
        ? memory.conversations
        : [];

    memory.conversations = memory.conversations
      .filter(item => item && typeof item === "object")
      .slice(-MAX_CONVERSATIONS);

    return memory;
  }

  // READ MEMORY
  function readMemory() {
    try {
      const stored = localStorage.getItem(KEY);

      if (!stored) {
        return prepareMemory(DEFAULT_MEMORY);
      }

      return prepareMemory(JSON.parse(stored));

    } catch (error) {
      console.error("AYO memory read error:", error);
      return prepareMemory(DEFAULT_MEMORY);
    }
  }

  // SAVE MEMORY
  function saveMemory(data) {
    try {
      const memory = prepareMemory(data);

      memory.updatedAt = new Date().toISOString();

      localStorage.setItem(KEY, JSON.stringify(memory));

      return true;

    } catch (error) {
      console.error("AYO memory save error:", error);
      return false;
    }
  }

  // REMEMBER INFORMATION
  function remember(key, value) {
    if (!key || typeof key !== "string") return false;

    const data = readMemory();

    data[key] = value;

    return saveMemory(data);
  }

  // REMEMBER PERSONAL PREFERENCE
  function rememberPreference(key, value) {
    if (!key) return false;

    const data = readMemory();

    data.preferences[key] = value;

    return saveMemory(data);
  }

  // REMEMBER FACT
  function rememberFact(key, value) {
    if (!key) return false;

    const data = readMemory();

    data.facts[key] = {
      value: String(value),
      savedAt: new Date().toISOString()
    };

    return saveMemory(data);
  }

  // RECALL INFORMATION
  function recall(key) {
    const data = readMemory();

    return data[key] ?? null;
  }

  // RECALL PREFERENCE
  function recallPreference(key) {
    const data = readMemory();

    return data.preferences[key] ?? null;
  }

  // RECALL FACT
  function recallFact(key) {
    const data = readMemory();

    const fact = data.facts[key];

    return fact ? fact.value : null;
  }

  // SAVE CONVERSATION
  function saveConversation(user, reply) {
    const data = readMemory();

    data.conversations.push({
      user: String(user || ""),
      reply: String(reply || ""),
      date: new Date().toISOString()
    });

    data.conversations =
      data.conversations.slice(-MAX_CONVERSATIONS);

    return saveMemory(data);
  }

  // GET RECENT CONVERSATIONS
  function getRecentConversations(limit) {
    const data = readMemory();

    const amount = Math.max(
      1,
      Math.min(Number(limit) || 10, MAX_CONVERSATIONS)
    );

    return data.conversations.slice(-amount).reverse();
  }

  // SEARCH OLD CONVERSATIONS
  function searchConversations(query) {
    const data = readMemory();
    const search = normalize(query);

    if (!search) return [];

    return data.conversations.filter(item => {
      return (
        normalize(item.user).includes(search) ||
        normalize(item.reply).includes(search)
      );
    }).reverse();
  }

  // CLEAR ALL MEMORY
  function clearMemory() {
    try {
      localStorage.removeItem(KEY);
      return true;
    } catch (error) {
      console.error("AYO memory clear error:", error);
      return false;
    }
  }

  // MEMORY INFORMATION
  function memoryInfo() {
    const data = readMemory();

    return {
      version: data.version,
      name: data.name,
      conversationCount: data.conversations.length,
      preferenceCount: Object.keys(data.preferences).length,
      factCount: Object.keys(data.facts).length,
      createdAt: data.createdAt,
      updatedAt: data.updatedAt
    };
  }

  // PUBLIC CORE API
  window.AYO = {
    version: "2.0.0",

    normalize,
    readMemory,
    saveMemory,

    remember,
    recall,

    rememberPreference,
    recallPreference,

    rememberFact,
    recallFact,

    saveConversation,
    getRecentConversations,
    searchConversations,

    memoryInfo,
    clearMemory
  };

  console.log("AYO Core System v2.0 is ready.");

})();
