const fs = require("fs");
const express = require("express");
const multer = require("multer");
const path = require("path");
const Pdf = require("../models/Pdf");
const Comment = require("../models/Comment");

const router = express.Router();

// --- Multer setup: where + how uploaded files get saved on disk ---
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, "../uploads")),
  filename: (req, file, cb) => {
    // Prefix with timestamp so two files with the same name don't overwrite each other
    const uniqueName = Date.now() + "-" + file.originalname.replace(/\s+/g, "_");
    cb(null, uniqueName);
  },
});

// Only accept PDF files, and cap size at 10MB
const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype === "application/pdf") cb(null, true);
    else cb(new Error("Only PDF files are allowed"));
  },
  limits: { fileSize: 10 * 1024 * 1024 },
});

// --- POST /api/pdfs/upload : upload a new PDF ---
router.post("/upload", upload.single("pdf"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "No file uploaded" });

    const newPdf = await Pdf.create({
      originalName: req.file.originalname,
      fileName: req.file.filename,
      fileUrl: `/uploads/${req.file.filename}`,
      uploadedBy: req.body.uploadedBy || "Anonymous",
    });

    res.status(201).json(newPdf);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- GET /api/pdfs : list all uploaded PDFs (for the dashboard) ---
router.get("/", async (req, res) => {
  try {
    const pdfs = await Pdf.find().sort({ createdAt: -1 });
    res.json(pdfs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- GET /api/pdfs/:id/comments : get comments for one PDF ---
router.get("/:id/comments", async (req, res) => {
  try {
    const comments = await Comment.find({ pdfId: req.params.id }).sort({ createdAt: 1 });
    res.json(comments);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- POST /api/pdfs/:id/comments : add a comment to a PDF ---
// --- DELETE /api/pdfs/:id : remove a PDF, its file on disk, and its comments ---
router.delete("/:id", async (req, res) => {
  try {
    const pdf = await Pdf.findById(req.params.id);
    if (!pdf) return res.status(404).json({ error: "PDF not found" });

    const filePath = path.join(__dirname, "../uploads", pdf.fileName);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    await Comment.deleteMany({ pdfId: pdf._id });
    await Pdf.findByIdAndDelete(req.params.id);

    res.json({ message: "PDF deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
router.post("/:id/comments", async (req, res) => {
  try {
    const { text, author } = req.body;
    if (!text) return res.status(400).json({ error: "Comment text is required" });

    const comment = await Comment.create({
      pdfId: req.params.id,
      author: author || "Anonymous",
      text,
    });

    res.status(201).json(comment);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
