const mongoose = require("mongoose");

const commentSchema = new mongoose.Schema({
  user:     { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  username: String,
  pfp:      String,
  text:     { type: String, required: true },
}, { timestamps: true });

const postSchema = new mongoose.Schema({
  owner:    { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  url:      { type: String, required: true },
  type:     { type: String, enum: ["post","reel"], default: "post" },
  caption:  { type: String, default: "" },
  likes:    [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  comments: [commentSchema],
}, { timestamps: true });

module.exports = mongoose.model("Post", postSchema);