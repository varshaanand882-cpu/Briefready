const requestBox = document.getElementById("request");
const makeBtn = document.getElementById("makeBtn");
const sampleBtn = document.getElementById("sampleBtn");
const copyBtn = document.getElementById("copyBtn");
const clearBtn = document.getElementById("clearBtn");
const charCount = document.getElementById("charCount");

// Generate Brief - Backend API Connection
makeBtn.addEventListener("click", async function () {
    const userInput = requestBox.value.trim();

    if (userInput === "") {
        alert("Please enter a client request first.");
        return;
    }

    try {
        makeBtn.disabled = true;
        makeBtn.textContent = "Generating...";

        const response = await fetch("/api/generate-brief", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                clientRequest: userInput
            })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Failed to generate brief.");
        }

        const brief = result.brief;

        document.getElementById("confirmed").value =
            brief.confirmedInformation.join("\n");

        document.getElementById("unclear").value =
            brief.unclearInformation.join("\n");

        document.getElementById("missing").value =
            brief.missingInformation.join("\n");

        document.getElementById("checklist").value =
            brief.projectChecklist.join("\n");

        document.getElementById("questions").value =
            brief.questionsForClient.join("\n");

        alert("Brief generated successfully!");

    } catch (error) {
        alert("Unable to generate brief: " + error.message);

    } finally {
        makeBtn.disabled = false;
        makeBtn.textContent = "Generate Brief";
    }
});

// Try Sample
sampleBtn.addEventListener("click", function () {
    requestBox.value =
        "I need a website for my bakery with online orders and a contact page.";

    requestBox.dispatchEvent(new Event("input"));
});

// Copy Brief
copyBtn.addEventListener("click", async function () {
    const brief = [
        "CONFIRMED REQUIREMENTS",
        document.getElementById("confirmed").value,
        "UNCLEAR REQUIREMENTS",
        document.getElementById("unclear").value,
        "MISSING DECISIONS",
        document.getElementById("missing").value,
        "DELIVERABLES",
        document.getElementById("checklist").value,
        "CLIENT QUESTIONS",
        document.getElementById("questions").value
    ].join("\n\n");

    try {
        await navigator.clipboard.writeText(brief);
        alert("Brief copied!");
    } catch (error) {
        alert("Copy failed. Please try again.");
    }
});

// Clear Request
clearBtn.addEventListener("click", function () {
    requestBox.value = "";
    charCount.textContent = "0";

    document.getElementById("confirmed").value = "";
    document.getElementById("unclear").value = "";
    document.getElementById("missing").value = "";
    document.getElementById("checklist").value = "";
    document.getElementById("questions").value = "";

    alert("Request cleared!");
});


   
   
