const express = require("express");
const router  = express.Router();
const Post    = require("../models/Post");
const { protect } = require("../middleware/auth");

router.get("/reels", protect, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 4;
    const reels = await Post.find({ type:"reel" }).populate("owner","username pfp").sort({ createdAt:-1 }).skip((page-1)*limit).limit(limit);
    res.json(reels);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.get("/my", protect, async (req, res) => {
  try {
    const posts = await Post.find({ owner: req.user._id }).populate("owner","username pfp").sort({ createdAt:-1 });
    res.json(posts);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.get("/", protect, async (req, res) => {
  try {
    const page  = parseInt(req.query.page)  || 1;
    const limit = parseInt(req.query.limit) || 8;
    const posts = await Post.find({ type:"post" }).populate("owner","username pfp").sort({ createdAt:-1 }).skip((page-1)*limit).limit(limit);
    res.json(posts);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.post("/", protect, async (req, res) => {
  try {
    const { url, type, caption } = req.body;
    if (!url) return res.status(400).json({ message: "No media" });
    const post = await Post.create({ owner: req.user._id, url, type: type||"post", caption: caption||"" });
    await post.populate("owner","username pfp");
    res.status(201).json(post);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.delete("/:id", protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Not found" });
    if (post.owner.toString() !== req.user._id.toString()) return res.status(403).json({ message: "Not your post" });
    await post.deleteOne();
    res.json({ message: "Deleted" });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.put("/:id/like", protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Not found" });
    const idx = post.likes.findIndex(id => id.toString() === req.user._id.toString());
    if (idx === -1) post.likes.push(req.user._id);
    else post.likes.splice(idx, 1);
    await post.save();
    res.json({ likes: post.likes.length, liked: idx === -1 });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.post("/:id/comment", protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Not found" });
    if (!req.body.text || !req.body.text.trim()) return res.status(400).json({ message: "Comment cannot be empty" });
    post.comments.push({ user: req.user._id, username: req.user.username, pfp: req.user.pfp, text: req.body.text.trim() });
    await post.save();
    res.status(201).json(post.comments[post.comments.length - 1]);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;