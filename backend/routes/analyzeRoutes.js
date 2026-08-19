const express = require("express");
const path = require("path");
const fs = require("fs");
const pdfParse = require("pdf-parse");
const { GoogleGenerativeAI } = require("@google/generative-ai");
const Pdf = require("../models/Pdf");

const router = express.Router();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// The prompt is the key part: we ask Gemini to FIRST detect what kind of
// document it is, THEN tailor the review to that type. This is what makes
// a result PDF get percentage/marks feedback, while a resume gets different feedback.
const buildPrompt = (text) => `
You are a smart document reviewer. Below is text extracted from a PDF.

Step 1: Identify what type of document this is (e.g. academic result/marksheet,
resume, invoice, report, certificate, question paper, or general document).

Step 2: Based on the type, give a tailored review:
- If it's a RESULT/MARKSHEET: calculate or extract overall percentage/CGPA if present,
  list subjects/areas where marks are strong, list subjects/areas where marks are weak,
  and give 1-2 suggestions for improvement.
- If it's a RESUME: comment on clarity, missing sections, strengths, and 2-3 concrete improvements.
- If it's ANY OTHER document type: give a concise summary of key points and any notable
  issues or highlights.

Respond ONLY in this exact JSON format, no extra text, no markdown fences:
{
  "documentType": "string",
  "summary": "2-3 sentence overview",
  "strengths": ["point1", "point2"],
  "weaknesses": ["point1", "point2"],
  "suggestions": ["point1", "point2"]
}

Document text:
"""
${text.slice(0, 15000)}
"""
`;

// --- POST /api/pdfs/:id/analyze : run AI analysis on an uploaded PDF ---
router.post("/:id/analyze", async (req, res) => {
  try {
    const pdfDoc = await Pdf.findById(req.params.id);
    if (!pdfDoc) return res.status(404).json({ error: "PDF not found" });

    // Read the actual file from disk and extract raw text
    const filePath = path.join(__dirname, "../uploads", pdfDoc.fileName);
    const fileBuffer = fs.readFileSync(filePath);
    const parsed = await pdfParse(fileBuffer);
    const extractedText = parsed.text.trim();

    if (!extractedText) {
      return res.status(400).json({
        error: "Could not extract text from this PDF (it may be a scanned image).",
      });
    }

    // Send to Gemini for analysis
    const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });
    const result = await model.generateContent(buildPrompt(extractedText));
    const rawResponse = result.response.text().trim();

    // Gemini sometimes wraps JSON in ```json fences despite instructions - strip them
    const cleaned = rawResponse.replace(/^```json\s*|```$/g, "").trim();

    let analysis;
    try {
      analysis = JSON.parse(cleaned);
    } catch {
      return res.status(500).json({ error: "AI response could not be parsed", raw: rawResponse });
    }

    // Save the analysis onto the PDF document so we don't have to re-analyze every time
    pdfDoc.analysis = analysis;
    await pdfDoc.save();

    res.json(analysis);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
