document.getElementById("summarizeBtn").addEventListener("click", async () => {
    const inputText = document.getElementById("inputText").value;
    const loadingElement = document.getElementById("loading");
    const resultContainer = document.getElementById("resultContainer");
    const outputText = document.getElementById("outputText");

    if (!inputText.trim()) {
        alert("Please enter some text to summarize.");
        return;
    }

    // Show loading, hide previous results
    loadingElement.classList.remove("hidden");
    resultContainer.classList.add("hidden");
    outputText.innerText = "";

    try {
        const response = await fetch("/api/summarize", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ prompt: inputText })
        });

        const data = await response.json();

        if (data.success) {
            outputText.innerText = data.summary;
            resultContainer.classList.remove("hidden");
        } else {
            alert("Error generating summary: " + data.error);
        }
    } catch (error) {
        console.error("Error:", error);
        alert("An error occurred while communicating with the server.");
    } finally {
        // Hide loading indicator
        loadingElement.classList.add("hidden");
    }
});