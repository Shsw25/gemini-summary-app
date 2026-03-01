export default async function handler(req, res) {
  // 1. Vercel functions handle all methods by default, so we restrict it to POST only
  if (req.method !== "POST") {
    return res.status(405).json({
      success: false,
      error: "Method not allowed. Please use POST."
    });
  }

  try {
    // 2. Extract the prompt from the incoming request
    const { prompt } = req.body;

    if (!prompt) {
      return res.status(400).json({
        success: false,
        error: "Prompt required"
      });
    }

    // 3. Grab the API key from Vercel's Environment Variables
    const API_KEY = process.env.GEMINI_API_KEY;

    if (!API_KEY) {
      return res.status(500).json({
        success: false,
        error: "API key is missing in the server environment"
      });
    }

    // 4. Call the Gemini API using the stable gemini-2.5-flash model
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${API_KEY}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [
                {
                  text: `Summarize this text in one paragraph:\n\n${prompt}`
                }
              ]
            }
          ]
        })
      }
    );

    const data = await response.json();

    // 5. Catch any errors returned directly by the Gemini API
    if (data.error) {
      throw new Error(data.error.message);
    }

    // 6. Parse the response to get the summary text
    let summary = "";
    if (data.candidates && data.candidates.length > 0) {
      summary = data.candidates[0].content.parts
        .map(p => p.text)
        .join("");
    }

    if (!summary) {
      return res.status(500).json({
        success: false,
        error: "No summary returned from Gemini"
      });
    }

    // 7. Send the successful summary back to the frontend
    res.status(200).json({
      success: true,
      summary
    });

  } catch (error) {
    console.error("Vercel API Error:", error);
    res.status(500).json({
      success: false,
      error: error.message || "An internal server error occurred"
    });
  }
}