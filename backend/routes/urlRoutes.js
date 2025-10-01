import express from "express";
import shortid from "shortid";
import Url from "../models/Url.js";

const router = express.Router();

// Create short URL
router.post("/shorten", async (req, res) => {
  try {
    const { originalUrl } = req.body;
    
    // Validate URL
    if (!originalUrl) {
      return res.status(400).json({ error: "URL is required" });
    }

    // Check if URL is valid
    try {
      new URL(originalUrl);
    } catch (err) {
      return res.status(400).json({ error: "Invalid URL format" });
    }

    // Check if URL already exists
    const existingUrl = await Url.findOne({ originalUrl });
    if (existingUrl) {
      return res.json({
        shortUrl: `http://localhost:${process.env.PORT || 5000}/api/${existingUrl.shortId}`,
        message: "URL already shortened"
      });
    }

    // Create new short URL
    const shortId = shortid.generate();
    const newUrl = new Url({ shortId, originalUrl });
    await newUrl.save();

    res.status(201).json({
      shortUrl: `http://localhost:${process.env.PORT || 5000}/api/${shortId}`,
      originalUrl,
      shortId
    });
  } catch (err) {
    console.error("Error creating short URL:", err);
    res.status(500).json({ error: "Failed to create short URL" });
  }
});

// Get URL statistics
router.get("/stats/:shortId", async (req, res) => {
  try {
    const url = await Url.findOne({ shortId: req.params.shortId });
    if (!url) {
      return res.status(404).json({ error: "URL not found" });
    }

    res.json({
      shortId: url.shortId,
      originalUrl: url.originalUrl,
      clicks: url.clicks,
      createdAt: url.createdAt
    });
  } catch (err) {
    console.error("Error getting URL stats:", err);
    res.status(500).json({ error: "Failed to get URL statistics" });
  }
});

// Redirect to original URL
router.get("/:shortId", async (req, res) => {
  try {
    const url = await Url.findOne({ shortId: req.params.shortId });
    if (!url) {
      return res.status(404).json({ error: "Short URL not found" });
    }

    // Increment clicks
    url.clicks++;
    await url.save();

    res.redirect(url.originalUrl);
  } catch (err) {
    console.error("Error redirecting to URL:", err);
    res.status(500).json({ error: "Failed to redirect to original URL" });
  }
});

export default router;
