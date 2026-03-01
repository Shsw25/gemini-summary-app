app.post("/api/summarize", async (req, res) => {

  try {

    const { prompt } = req.body;

    if (!prompt) {
      return res.status(400).json({
        success: false,
        error: "Prompt required"
      });
    }

    const API_KEY = process.env.GEMINI_API_KEY;

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=" + API_KEY,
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

    console.log("Gemini response:", JSON.stringify(data, null, 2));

    let summary = "";

    if (data.candidates?.length > 0) {

      summary = data.candidates[0].content.parts
        .map(p => p.text)
        .join("");

    }

    if (!summary) {

      return res.status(500).json({
        success: false,
        error: "No summary returned"
      });

    }

    res.json({
      success: true,
      summary
    });

  } catch (error) {

    console.error(error);

    res.status(500).json({
      success: false,
      error: error.message
    });

  }

});