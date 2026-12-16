
/* AYO ONLINE INTELLIGENCE v2.0
   Public information retrieval - No paid AI API
*/

(function () {
    "use strict";

    const API = {
        sw: "https://sw.wikipedia.org/w/api.php",
        en: "https://en.wikipedia.org/w/api.php"
    };

    function getLanguage() {
        return window.AYOLanguage === "en" ? "en" : "sw";
    }

    function cleanText(text) {
        const element = document.createElement("div");
        element.innerHTML = text || "";

        return (element.textContent || "")
            .replace(/\s+/g, " ")
            .trim();
    }

    async function search(query) {
        const question = String(query || "").trim();

        if (!question) return null;

        const language = getLanguage();
        const api = API[language];

        try {
            // Search Wikipedia for relevant articles.
            const searchURL = new URL(api);

            searchURL.search = new URLSearchParams({
                action: "query",
                list: "search",
                srsearch: question,
                srlimit: "5",
                format: "json",
                origin: "*"
            });

            const searchResponse = await fetch(searchURL.toString());

            if (!searchResponse.ok) {
                throw new Error("Search service unavailable");
            }

            const searchData = await searchResponse.json();
            const results = searchData.query?.search || [];

            if (results.length === 0) {
                return {
                    answer: language === "en"
                        ? "I could not find relevant information on Wikipedia."
                        : "Sijapata taarifa zinazohusiana na swali lako kwenye Wikipedia.",
                    source: "Wikipedia"
                };
            }

            // Open the most relevant article summary.
            const article = results[0];

            const summaryURL =
                "https://" +
                (language === "en" ? "en" : "sw") +
                ".wikipedia.org/api/rest_v1/page/summary/" +
                encodeURIComponent(article.title);

            const summaryResponse = await fetch(summaryURL);

            if (summaryResponse.ok) {
                const summaryData = await summaryResponse.json();

                if (summaryData.extract) {
                    return {
                        answer: summaryData.extract,
                        title: summaryData.title || article.title,
                        url: summaryData.content_urls?.desktop?.page ||
                            "https://" +
                            (language === "en" ? "en" : "sw") +
                            ".wikipedia.org/wiki/" +
                            encodeURIComponent(article.title),
                        source: "Wikipedia"
                    };
                }
            }

            // Fallback to the search result snippet.
            return {
                answer: cleanText(article.snippet),
                title: article.title,
                url: "https://" +
                    (language === "en" ? "en" : "sw") +
                    ".wikipedia.org/wiki/" +
                    encodeURIComponent(article.title),
                source: "Wikipedia"
            };

        } catch (error) {
            console.error("AYO online search:", error);

            return {
                answer: language === "en"
                    ? "I cannot access online information right now. Please check your internet connection and try again."
                    : "Siwezi kupata taarifa mtandaoni kwa sasa. Tafadhali hakikisha intaneti inafanya kazi kisha jaribu tena.",
                source: "AYO"
            };
        }
    }

    window.AYOOnline = {
        version: "2.0.0",
        search: search
    };

})();
