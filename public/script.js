
const requestBox = document.getElementById("request");
const makeBtn = document.getElementById("makeBtn");
const sampleBtn = document.getElementById("sampleBtn");
const copyBtn = document.getElementById("copyBtn");

makeBtn.addEventListener("click", function () {
    const request = requestBox.value.trim();

    if (request === "") {
        alert("Please enter a client request first.");
        return;
    }

    document.getElementById("confirmed").value =
        "The client wants a website.";

    document.getElementById("unclear").value =
        "The website design and features are not fully specified.";

    document.getElementById("missing").value =
        "Budget, deadline and preferred design.";

    document.getElementById("checklist").value =
        "1. Create website\n2. Add required pages\n3. Confirm design";

    document.getElementById("questions").value =
        "1. What is your budget?\n2. What is your deadline?\n3. Which pages do you need?";

    alert("Sample brief generated!");
});

sampleBtn.addEventListener("click", function () {
    requestBox.value =
        "I need a website for my bakery with online orders and a contact page.";

    requestBox.dispatchEvent(new Event("input"));
});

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

// Clear button functionality
const clearBtn = document.getElementById("clearBtn");
const charCount = document.getElementById("charCount");

clearBtn.addEventListener("click", function () {
    requestBox.value = "";
    charCount.textContent = "0";
    alert("Request cleared!");
});

