require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");
const pdfRoutes = require("./routes/pdfRoutes");
const analyzeRoutes = require("./routes/analyzeRoutes");

const app = express();

app.use(cors());               // allows frontend (different domain) to call this API
app.use(express.json());       // parses incoming JSON request bodies

// Serve uploaded PDFs as static files so the frontend can fetch/view them directly
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// All PDF + comment routes live under /api/pdfs
app.use("/api/pdfs", pdfRoutes);
app.use("/api/pdfs", analyzeRoutes); // same base path, adds /:id/analyze

app.get("/", (req, res) => res.send("PDF Review Dashboard API is running"));

const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => console.error("MongoDB connection error:", err));
