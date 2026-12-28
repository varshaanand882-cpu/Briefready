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

    document.getElementById("confirmed").textContent =
        "The client wants a website.";

    document.getElementById("unclear").textContent =
        "The website design and features are not fully specified.";

    document.getElementById("missing").textContent =
        "Budget, deadline and preferred design.";

    document.getElementById("checklist").textContent =
        "1. Create website\n2. Add required pages\n3. Confirm design";

    document.getElementById("questions").textContent =
        "1. What is your budget?\n2. What is your deadline?\n3. Which pages do you need?";

    alert("Sample brief generated!");
});

sampleBtn.addEventListener("click", function () {
    requestBox.value =
        "I need a website for my bakery with online orders and a contact page.";
});

copyBtn.addEventListener("click", async function () {
    const brief = [
        "CONFIRMED REQUIREMENTS",
        document.getElementById("confirmed").textContent,
        "UNCLEAR REQUIREMENTS",
        document.getElementById("unclear").textContent,
        "MISSING DECISIONS",
        document.getElementById("missing").textContent,
        "DELIVERABLES",
        document.getElementById("checklist").textContent,
        "CLIENT QUESTIONS",
        document.getElementById("questions").textContent
    ].join("\n\n");

    try {
        await navigator.clipboard.writeText(brief);
        alert("Brief copied!");
    } catch (error) {
        alert("Copy failed. Please try again.");
    }
});
