const express = require("express");
const router  = express.Router();
const Story   = require("../models/Story");
const { protect } = require("../middleware/auth");

router.get("/", protect, async (req, res) => {
  try {
    const stories = await Story.find({ expiresAt: { $gt: new Date() } }).populate("owner","username pfp").sort({ createdAt:-1 });
    res.json(stories);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.post("/", protect, async (req, res) => {
  try {
    const { image } = req.body;
    if (!image) return res.status(400).json({ message: "No image" });
    let story = await Story.findOne({ owner: req.user._id, expiresAt: { $gt: new Date() } });
    if (story) { story.images.push(image); await story.save(); }
    else story = await Story.create({ owner: req.user._id, images: [image] });
    await story.populate("owner","username pfp");
    res.status(201).json(story);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.delete("/:id/image/:index", protect, async (req, res) => {
  try {
    const story = await Story.findById(req.params.id);
    if (!story) return res.status(404).json({ message: "Not found" });
    if (story.owner.toString() !== req.user._id.toString()) return res.status(403).json({ message: "Not yours" });
    story.images.splice(parseInt(req.params.index), 1);
    if (story.images.length === 0) await story.deleteOne();
    else await story.save();
    res.json({ message: "Deleted" });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.delete("/:id", protect, async (req, res) => {
  try {
    const story = await Story.findById(req.params.id);
    if (!story) return res.status(404).json({ message: "Not found" });
    if (story.owner.toString() !== req.user._id.toString()) return res.status(403).json({ message: "Not yours" });
    await story.deleteOne();
    res.json({ message: "Deleted" });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;