const mongoose = require("mongoose");

const storySchema = new mongoose.Schema({
  owner:  { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  images: [{ type: String }],
  expiresAt: { type: Date, default: () => new Date(Date.now() + 24*60*60*1000) },
}, { timestamps: true });

storySchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
module.exports = mongoose.model("Story", storySchema);