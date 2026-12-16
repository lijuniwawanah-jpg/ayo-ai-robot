
import http from "node:http";

const PORT = process.env.PORT || 3000;

const server = http.createServer(async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    res.writeHead(204);
    return res.end();
  }

  if (req.url.split("?")[0].replace(/\/$/, "") === "/health" && req.method === "GET") {
    res.writeHead(200, { "Content-Type": "application/json" });
    return res.end(JSON.stringify({
      status: "healthy",
      app: "AYO AI Robot Backend",
      version: "1.0.0"
    }));
  }

  if (req.url === "/chat" && req.method === "POST") {
    let body = "";

    req.on("data", chunk => {
      body += chunk;
    });

    req.on("end", async () => {
      try {
        const { message } = JSON.parse(body);

        if (!message || typeof message !== "string") {
          throw new Error("A message is required.");
        }

        const apiKey = process.env.OPENAI_API_KEY;

        if (!apiKey) {
          throw new Error("AI service is not configured.");
        }

        const response = await fetch(
          "https://api.openai.com/v1/responses",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Authorization": `Bearer ${apiKey}`
            },
            body: JSON.stringify({
              model: "gpt-4.1-mini",
              instructions: "You are AYO, a helpful personal digital assistant. Understand the user's context, think carefully, and answer naturally. Do not mistake ordinary conversation for song or web-search queries.",
              input: message
            })
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error?.message || "AI request failed.");
        }

        const answer = data.output
          ?.flatMap(item => item.content || [])
          ?.filter(item => item.type === "output_text")
          ?.map(item => item.text)
          ?.join("\n") || "I could not generate a response.";

        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ answer }));

      } catch (error) {
        res.writeHead(500, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: error.message }));
      }
    });

    return;
  }

  res.writeHead(404, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ error: "Not found" }));
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`AYO backend running on port ${PORT}`);
});
