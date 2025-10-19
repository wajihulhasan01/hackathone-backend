const express = require("express");
const router = express.Router();
const Vitals = require("../models/vitals");
const protect = require("../middleware/auth");

// Add vitals
router.post("/", protect, async (req, res) => {
  try {
    const vitals = new Vitals({ ...req.body, user: req.user._id });
    await vitals.save();
    res.status(201).json(vitals);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// Get vitals
router.get("/", protect, async (req, res) => {
  const vitals = await Vitals.find({ user: req.user._id });
  res.json(vitals);
});

module.exports = router;
