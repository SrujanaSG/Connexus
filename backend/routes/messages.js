const express = require("express");
const router  = express.Router();
const Message = require("../models/Message");
const { protect } = require("../middleware/auth");

router.get("/:userId", protect, async (req, res) => {
  try {
    const msgs = await Message.find({
      $or: [
        { from: req.user._id, to: req.params.userId },
        { from: req.params.userId, to: req.user._id },
      ]
    }).sort({ createdAt: 1 });
    res.json(msgs);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.post("/", protect, async (req, res) => {
  try {
    const { to, type, text, postUrl } = req.body;
    if (!to) return res.status(400).json({ message: "Recipient required" });
    const msg = await Message.create({
      from: req.user._id,
      to,
      type:    type    || "text",
      text:    text    || "",
      postUrl: postUrl || "",
    });
    res.status(201).json(msg);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;