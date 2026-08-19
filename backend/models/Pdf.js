const mongoose = require("mongoose");

// Schema = the "shape" of data we store for each uploaded PDF
const pdfSchema = new mongoose.Schema({
  originalName: { type: String, required: true },   // e.g. "report.pdf"
  fileName: { type: String, required: true },        // unique name saved on disk
  fileUrl: { type: String, required: true },         // URL frontend uses to fetch/view it
  uploadedBy: { type: String, default: "Anonymous" }, // simple text field, no auth needed
  createdAt: { type: Date, default: Date.now },
  analysis: {
    documentType: String,
    summary: String,
    strengths: [String],
    weaknesses: [String],
    suggestions: [String],
  },
});

module.exports = mongoose.model("Pdf", pdfSchema);
