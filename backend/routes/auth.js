const express = require("express");
const router  = express.Router();
const jwt     = require("jsonwebtoken");
const User    = require("../models/User");
const { protect } = require("../middleware/auth");

const genToken     = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "30d" });
const isValidEmail = (e)  => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

router.post("/signup", async (req, res) => {
  try {
    const { username, email, password, pfp } = req.body;
    if (!username || !username.trim()) return res.status(400).json({ message: "Username is required" });
    if (!email    || !email.trim())    return res.status(400).json({ message: "Email is required" });
    if (!password)                     return res.status(400).json({ message: "Password is required" });
    if (username.trim().length < 3)    return res.status(400).json({ message: "Username must be at least 3 characters" });
    if (!isValidEmail(email))          return res.status(400).json({ message: "Enter a valid email with @" });
    if (password.length < 6)           return res.status(400).json({ message: "Password must be at least 6 characters" });
    if (await User.findOne({ username: username.trim() })) return res.status(400).json({ message: "Username already taken" });
    if (await User.findOne({ email: email.toLowerCase() })) return res.status(400).json({ message: "Email already registered" });

    const user = await User.create({
      username: username.trim(),
      email:    email.toLowerCase(),
      password,
      pfp: pfp || ("https://i.pravatar.cc/150?u=" + username),
    });

    res.status(201).json({
      _id: user._id, username: user.username, email: user.email,
      pfp: user.pfp, theme: user.theme, bgMode: user.bgMode,
      customBg: user.customBg, followers: [], following: [],
      token: genToken(user._id),
    });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.post("/login", async (req, res) => {
  try {
    const { identifier, password } = req.body;
    if (!identifier || !identifier.trim()) return res.status(400).json({ message: "Username or email is required" });
    if (!password)                          return res.status(400).json({ message: "Password is required" });

    const user = await User.findOne(
      isValidEmail(identifier)
        ? { email: identifier.toLowerCase() }
        : { username: identifier.trim() }
    );

    if (!user)                              return res.status(404).json({ message: "Account not found" });
    if (!await user.matchPassword(password)) return res.status(401).json({ message: "Wrong password" });

    res.json({
      _id: user._id, username: user.username, email: user.email,
      pfp: user.pfp, theme: user.theme, bgMode: user.bgMode,
      customBg: user.customBg, followers: user.followers, following: user.following,
      token: genToken(user._id),
    });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.get("/me", protect, async (req, res) => {
  try {
    const u = await User.findById(req.user._id).select("-password");
    res.json(u);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.put("/profile", protect, async (req, res) => {
  try {
    const u = await User.findById(req.user._id);
    ["username","pfp","bio","theme","bgMode","customBg"].forEach(function(f) {
      if (req.body[f] !== undefined) u[f] = req.body[f];
    });
    await u.save();
    res.json({ _id: u._id, username: u.username, email: u.email, pfp: u.pfp, bio: u.bio, theme: u.theme, bgMode: u.bgMode, customBg: u.customBg });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.get("/users", protect, async (req, res) => {
  try {
    const users = await User.find({ _id: { $ne: req.user._id } }).select("-password").limit(30);
    res.json(users);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.put("/follow/:id", protect, async (req, res) => {
  try {
    if (req.params.id === req.user._id.toString()) return res.status(400).json({ message: "Cannot follow yourself" });
    const target = await User.findById(req.params.id);
    const me     = await User.findById(req.user._id);
    if (!target) return res.status(404).json({ message: "User not found" });
    const already = me.following.map(function(id) { return id.toString(); }).includes(target._id.toString());
    if (already) {
      me.following     = me.following.filter(function(id) { return id.toString() !== target._id.toString(); });
      target.followers = target.followers.filter(function(id) { return id.toString() !== me._id.toString(); });
    } else {
      me.following.push(target._id);
      target.followers.push(me._id);
    }
    await me.save();
    await target.save();
    res.json({ following: !already, followingCount: me.following.length });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;