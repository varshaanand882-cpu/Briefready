import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

// Home route
app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "BriefReady Backend is running!"
    });
});

// Health check API
app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        status: "Server is healthy",
        project: "BriefReady"
    });
});

// Generate Brief API
app.post("/api/generate-brief", (req, res) => {
    const { clientRequest } = req.body;

    if (!clientRequest || typeof clientRequest !== "string" || !clientRequest.trim()) {
        return res.status(400).json({
            success: false,
            message: "Please enter a valid client request."
        });
    }

    const brief = {
        confirmedInformation: [
            `Client request: ${clientRequest.trim()}`
        ],

        unclearInformation: [
            "The design and specific features need further clarification."
        ],

        missingInformation: [
            "Project budget",
            "Project deadline",
            "Target audience"
        ],

        projectChecklist: [
            "Understand client requirements",
            "Confirm project scope",
            "Finalize design and features",
            "Confirm project timeline",
            "Begin development"
        ],

        questionsForClient: [
            "What is your expected budget?",
            "What is your preferred deadline?",
            "Who is your target audience?",
            "Do you have any design references?"
        ]
    };

    res.json({
        success: true,
        message: "Brief generated successfully",
        brief
    });
});

// Start server
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`BriefReady server running on port ${PORT}`);
});
