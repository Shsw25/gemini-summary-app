import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import fetch from "node-fetch";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();

const app = express();

////////////////////////////
// Fix ES module directory
////////////////////////////

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

////////////////////////////
// Middleware
////////////////////////////

app.use(cors());
app.use(express.json());

////////////////////////////
// Serve static files (IMPORTANT)
////////////////////////////

// create a public folder and put index.html inside it
app.use(express.static(path.join(__dirname, "public")));

////////////////////////////
// Root route
////////////////////////////

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

////////////////////////////
// Gemini API route
////////////////////////////

const API_KEY = process.env.GEMINI_API_KEY;

app.post("/api/summarize", async (req, res) => {

  try {

    const { prompt } = req.body;

    if (!prompt) {
      return res.status(400).json({
        error: "Prompt required"
      });
    }

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash:generateContent?key=${API_KEY}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `Summarize this in one paragraph:\n${prompt}`
                }
              ]
            }
          ]
        })
      }
    );

    const data = await response.json();

    const summary =
      data?.candidates?.[0]?.content?.parts?.[0]?.text;

    res.json({
      summary: summary || "No summary generated"
    });

  } catch (error) {

    console.error(error);

    res.status(500).json({
      error: "Failed to generate summary"
    });

  }

});

////////////////////////////
// Start server (LOCAL ONLY)
////////////////////////////

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

////////////////////////////
// Export for Vercel
////////////////////////////

export default app;