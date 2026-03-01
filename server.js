import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();

const app = express();

// Fix ES module directory
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Middleware
app.use(cors());
app.use(express.json());

// Serve static files from the 'public' folder
app.use(express.static(path.join(__dirname, "public")));

// Gemini API route
app.post("/api/summarize", async (req, res) => {
  try {
    const { prompt } = req.body;

    if (!prompt) {
      return res.status(400).json({ success: false, error: "Prompt required" });
    }

    const API_KEY = process.env.GEMINI_API_KEY;

    // Call Gemini API
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{
            role: "user",
            parts: [{ text: `Summarize this text in one paragraph:\n\n${prompt}` }]
          }]
        })
      }
    );

    const data = await response.json();

    // Check for errors from the API
    if (data.error) {
       throw new Error(data.error.message);
    }

    let summary = "";
    if (data.candidates && data.candidates.length > 0) {
      summary = data.candidates[0].content.parts.map(p => p.text).join("");
    } else {
      throw new Error("No summary returned from Gemini");
    }

    res.json({ success: true, summary });

  } catch (error) {
    console.error("Backend Error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Start server (Local)
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

export default app;