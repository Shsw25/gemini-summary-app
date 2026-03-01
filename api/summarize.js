app.post("/api/summarize", async (req, res) => {

  try {

    //////////////////////////////////////
    // 1. Get prompt from request
    //////////////////////////////////////

    const { prompt } = req.body;

    if (!prompt || prompt.trim() === "") {
      return res.status(400).json({
        error: "Prompt is required"
      });
    }

    //////////////////////////////////////
    // 2. Call Gemini API
    //////////////////////////////////////

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash-latest:generateContent?key=${process.env.GEMINI_API_KEY}`,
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
                  text: `Summarize the following text in one clear paragraph:\n\n${prompt}`
                }
              ]
            }
          ],
          generationConfig: {
            temperature: 0.5,
            maxOutputTokens: 200
          }
        })
      }
    );

    //////////////////////////////////////
    // 3. Parse response safely
    //////////////////////////////////////

    const data = await response.json();

    console.log("Gemini API response:", JSON.stringify(data, null, 2));

    //////////////////////////////////////
    // 4. Extract summary safely
    //////////////////////////////////////

    let summary = null;

    if (
      data &&
      data.candidates &&
      data.candidates.length > 0 &&
      data.candidates[0].content &&
      data.candidates[0].content.parts
    ) {
      summary = data.candidates[0].content.parts
        .map(part => part.text)
        .join("");
    }

    //////////////////////////////////////
    // 5. Handle errors from Gemini
    //////////////////////////////////////

    if (!summary) {

      if (data.error) {
        return res.status(500).json({
          error: data.error.message || "Gemini API error"
        });
      }

      return res.status(500).json({
        error: "No summary returned from Gemini"
      });

    }

    //////////////////////////////////////
    // 6. Send success response
    //////////////////////////////////////

    res.json({
      success: true,
      summary: summary
    });

  } catch (error) {

    //////////////////////////////////////
    // 7. Catch unexpected errors
    //////////////////////////////////////

    console.error("Server error:", error);

    res.status(500).json({
      success: false,
      error: "Internal server error"
    });

  }

});