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
document.getElementById("copyBtn").addEventListener("click", () => {
    const textToCopy = document.getElementById("outputText").innerText;
    navigator.clipboard.writeText(textToCopy).then(() => {
        const btn = document.getElementById("copyBtn");
        btn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#27c93f" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>';
        setTimeout(() => {
            btn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>';
        }, 2000);
    });
});