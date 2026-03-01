async function summarize() {

  const promptBox = document.getElementById("prompt");
  const resultBox = document.getElementById("result");

  if (!promptBox) {
    alert("Prompt box not found");
    return;
  }

  const prompt = promptBox.value.trim();

  if (!prompt) {
    alert("Please enter text first");
    return;
  }

  resultBox.innerText = "Generating summary...";

  try {

    const response = await fetch("/api/summarize", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ prompt })
    });

    const data = await response.json();

    if (data.success) {
      resultBox.innerText = data.summary;
    } else {
      resultBox.innerText = data.error || "Failed to generate summary";
    }

  } catch (error) {

    console.error(error);
    resultBox.innerText = "Server error";

  }

}