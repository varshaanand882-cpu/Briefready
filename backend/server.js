import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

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

// Start server
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`BriefReady server running on port ${PORT}`);
});
