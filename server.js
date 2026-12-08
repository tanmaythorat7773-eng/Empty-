
const http = require("http");

const PORT = process.env.PORT || 3000;

function sendJSON(res, status, data) {
  res.writeHead(status, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Cache-Control": "no-store"
  });
  res.end(JSON.stringify(data, null, 2));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    let size = 0;

    req.on("data", chunk => {
      size += chunk.length;

      if (size > 2 * 1024 * 1024) {
        reject(new Error("Request is too large. Maximum size is 2 MB."));
        req.destroy();
        return;
      }

      body += chunk;
    });

    req.on("end", () => {
      try {
        resolve(JSON.parse(body || "{}"));
      } catch {
        reject(new Error("Invalid JSON request."));
      }
    });

    req.on("error", reject);
  });
}

function createScenes(script) {
  const sentences = script
    .replace(/\s+/g, " ")
    .match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [];

  const clean = sentences
    .map(sentence => sentence.trim())
    .filter(Boolean);

  return clean.map((text, index) => ({
    sceneNumber: index + 1,
    narration: text,
    visualPrompt:
      "Create a cinematic documentary visual illustrating: " + text,
    visualType: "footage_or_image_search",
    cameraMovement: "slow cinematic push-in",
    depthStyle: "2.5D foreground, midground and background",
    transition: "cinematic dissolve",
    status: "planned"
  }));
}

const server = http.createServer(async (req, res) => {
  res.setHeader(
    "Access-Control-Allow-Methods",
    "GET, POST, OPTIONS"
  );
  res.setHeader(
    "Access-Control-Allow-Headers",
    "Content-Type"
  );

  if (req.method === "OPTIONS") {
    res.writeHead(204);
    return res.end();
  }

  const pathname = new URL(
    req.url,
    "http://localhost"
  ).pathname;

  if (pathname === "/api/health" && req.method === "GET") {
    return sendJSON(res, 200, {
      success: true,
      name: "AI Documentary Studio",
      backend: "online",
      version: "2.0.0"
    });
  }

  if (pathname === "/api/generate" && req.method === "POST") {
    try {
      const project = await readBody(req);

      const title = String(project.title || "").trim();
      const script = String(project.script || "").trim();
      const duration = Number(project.duration);

      if (!title || !script) {
        return sendJSON(res, 400, {
          success: false,
          message: "Project title and script are required."
        });
      }

      if (script.length > 100000) {
        return sendJSON(res, 400, {
          success: false,
          message: "Script is too long. Maximum 100,000 characters."
        });
      }

      if (
        !Number.isInteger(duration) ||
        duration < 1 ||
        duration > 180
      ) {
        return sendJSON(res, 400, {
          success: false,
          message: "Duration must be between 1 and 180 minutes."
        });
      }

      const scenes = createScenes(script);

      const result = {
        success: true,
        projectId: "DOC-" + Date.now(),
        message: "Documentary scene plan created successfully.",
        project: {
          title,
          duration,
          ratio: project.ratio || "16:9",
          language: project.language || "English (US)",
          voice: project.voice || "Natural male narrator",
          visualStyle: project.visualStyle || "Cinematic 2.5D Documentary",
          quality: project.quality || "1080p"
        },
        statistics: {
          totalCharacters: script.length,
          totalScenes: scenes.length
        },
        productionStatus: {
          scriptAnalysis: "completed",
          scenePlanning: "completed",
          footageSearch: "not_connected",
          aiNarration: "not_connected",
          videoGeneration: "not_connected",
          finalRendering: "not_connected"
        },
        scenes
      };

      return sendJSON(res, 200, result);

    } catch (error) {
      return sendJSON(res, 400, {
        success: false,
        message: error.message || "Could not process project."
      });
    }
  }

  return sendJSON(res, 404, {
    success: false,
    message: "API route not found."
  });
});

server.listen(PORT, "0.0.0.0", () => {
  console.log("AI Documentary Studio API running on port " + PORT);
});
