require("dotenv").config();

const fs = require("fs");
const express = require("express");
const cors = require("cors");
const path = require("path");

const app = express();
const port = Number(process.env.PORT || 3000);
const apiKeySecretFile =
  process.env.NATIONAL_RAIL_API_KEY_FILE || "/run/secrets/national_rail_api_key";
const apiKey = fs.existsSync(apiKeySecretFile)
  ? fs.readFileSync(apiKeySecretFile, "utf8").trim()
  : process.env.NATIONAL_RAIL_API_KEY;
const upstreamBaseUrl =
  process.env.NATIONAL_RAIL_API_BASE_URL ||
  "https://api1.raildata.org.uk/1010-nationalrail-knowledgebase-stations-feed-_json_---production5_0";
const allowedOrigins = (process.env.CORS_ORIGINS || "http://localhost:4200")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(new Error("Origin not allowed"));
    },
  }),
);
app.use(express.json());

const uiDirectory = process.env.UI_DIRECTORY ||
  path.join(__dirname, "..", "TrainStationsInfo", "dist", "TrainStationsInfo");

async function proxyToNationalRail(req, res, path) {
  if (!apiKey) {
    res.status(500).json({
      error: "National Rail API key secret is not configured for the back-end.",
    });
    return;
  }

  try {
    const upstreamUrl = new URL(`${upstreamBaseUrl}${path}`);
    const upstreamResponse = await fetch(upstreamUrl, {
      headers: {
        "Content-Type": "application/json",
        "x-apikey": apiKey,
      },
    });
    const responseBody = await upstreamResponse.text();

    res.status(upstreamResponse.status);
    const contentType = upstreamResponse.headers.get("content-type");
    if (contentType) {
      res.set("Content-Type", contentType);
    }
    res.send(responseBody);
  } catch (error) {
    console.error("National Rail request failed:", error);
    res.status(502).json({ error: "Unable to reach National Rail API." });
  }
}

app.get("/api/stations", (req, res) =>
  proxyToNationalRail(req, res, "/stations"),
);

app.get("/api/stations/tocs/:toc", (req, res) => {
  const toc = req.params.toc;
  if (!/^[A-Za-z0-9]{1,10}$/.test(toc)) {
    res.status(400).json({ error: "Invalid train operator code." });
    return;
  }
  proxyToNationalRail(req, res, `/stations/tocs/${encodeURIComponent(toc)}`);
});

app.get("/api/stations/:crs", (req, res) => {
  const crs = req.params.crs;
  if (!/^[A-Za-z0-9]{1,10}$/.test(crs)) {
    res.status(400).json({ error: "Invalid station code." });
    return;
  }
  proxyToNationalRail(req, res, `/stations/${encodeURIComponent(crs)}`);
});

app.get("/health", (req, res) => res.json({ status: "ok" }));

app.use(express.static(uiDirectory));
app.get("*", (req, res, next) => {
  if (req.path.startsWith("/api/")) {
    next();
    return;
  }
  res.sendFile(path.join(uiDirectory, "index.html"), (error) => {
    if (error) {
      next(error);
    }
  });
});

app.listen(port, () => {
  console.log(`TrainStations BFF listening on http://localhost:${port}`);
});
