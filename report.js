const express = require("express");
const router = express.Router();
const multer = require("multer");
const fs = require("fs");
const path = require("path");
const Report = require("../models/report");
const protect = require("../middleware/auth");

// Dummy AI summary function (replace with real AI API call)
const generateSummary = async (fileContent) => {
  // Just return first 200 chars for now
  return fileContent.slice(0, 200) + "...";
};

// File storage setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname),
});
const upload = multer({ storage });

// Upload report
router.post("/", protect, upload.single("file"), async (req, res) => {
  try {
    const report = new Report({
      user: req.user._id,
      title: req.body.title,
      date: req.body.date || new Date(),
      fileUrl: req.file.path,
    });
    await report.save();
    res.status(201).json(report);
  } catch (err) {
    console.error("Upload error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// Get all reports for user
router.get("/", protect, async (req, res) => {
  const reports = await Report.find({ user: req.user._id });
  res.json(reports);
});

// Get single report by ID
router.get("/:id", protect, async (req, res) => {
  try {
    const report = await Report.findById(req.params.id);
    if (!report) return res.status(404).json({ message: "Report not found" });
    res.json(report);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// Generate summary from file
router.post("/summary/:id", protect, async (req, res) => {
  try {
    const report = await Report.findById(req.params.id);
    if (!report) return res.status(404).json({ message: "Report not found" });

    // Check if file exists
    const filePath = path.join(__dirname, "../", report.fileUrl);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: "File not found" });
    }

    let content = "";
    if (filePath.endsWith(".pdf") || filePath.endsWith(".PDF")) {
      // Optional: Use a PDF parser library (pdf-parse) here
      content = "PDF content cannot be read in this demo.";
    } else {
      content = fs.readFileSync(filePath, "utf-8");
    }

    const summary = await generateSummary(content);
    res.json({ summary });
  } catch (err) {
    console.error("Summary error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
