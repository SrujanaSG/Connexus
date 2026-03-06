const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema({
  from:    { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  to:      { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  type:    { type: String, enum: ["text","post"], default: "text" },
  text:    { type: String, default: "" },
  postUrl: { type: String, default: "" },
}, { timestamps: true });

module.exports = mongoose.model("Message", messageSchema);