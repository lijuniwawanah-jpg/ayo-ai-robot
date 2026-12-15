
/* AYO ONLINE SEARCH v1.0
   Uses Wikipedia public API. No AI API key required.
*/
(function () {
  "use strict";

  async function searchLanguage(query, language) {
    const endpoint =
      "https://" + language + ".wikipedia.org/w/api.php" +
      "?action=query&list=search&srsearch=" +
      encodeURIComponent(query) +
      "&format=json&origin=*&utf8=1&srlimit=5";

    const response = await fetch(endpoint);

    if (!response.ok) {
      throw new Error("Search service unavailable");
    }

    const data = await response.json();
    return data.query && data.query.search
      ? data.query.search
      : [];
  }

  async function getSummary(title, language) {
    const url =
      "https://" + language +
      ".wikipedia.org/api/rest_v1/page/summary/" +
      encodeURIComponent(title.replace(/ /g, "_"));

    try {
      const response = await fetch(url);
      if (!response.ok) return "";

      const data = await response.json();
      return data.extract || "";
    } catch (error) {
      return "";
    }
  }

  async function search(query) {
    const cleanQuery = String(query || "").trim();

    if (!cleanQuery) {
      throw new Error("Taja unachotaka nitafute.");
    }

    let language = "sw";
    let results = [];

    try {
      results = await searchLanguage(cleanQuery, "sw");
    } catch (error) {
      results = [];
    }

    if (!results.length) {
      language = "en";
      results = await searchLanguage(cleanQuery, "en");
    }

    if (!results.length) {
      return {
        query: cleanQuery,
        language,
        results: []
      };
    }

    const items = await Promise.all(
      results.slice(0, 3).map(async function (item) {
        const summary = await getSummary(item.title, language);

        return {
          title: item.title,
          summary: summary || item.snippet.replace(/<[^>]*>/g, ""),
          url: "https://" + language +
            ".wikipedia.org/wiki/" +
            encodeURIComponent(item.title.replace(/ /g, "_"))
        };
      })
    );

    return {
      query: cleanQuery,
      language,
      results: items
    };
  }

  window.AYOOnline = { search };
})();
