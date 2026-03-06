require("dotenv").config();
const express  = require("express");
const cors     = require("cors");
const connectDB = require("./config/db");

connectDB();

const app = express();
app.use(cors({ origin: "http://localhost:3000", credentials: true }));
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

app.use("/api/auth",     require("./routes/auth"));
app.use("/api/posts",    require("./routes/posts"));
app.use("/api/stories",  require("./routes/stories"));
app.use("/api/messages", require("./routes/messages"));

app.get("/", (req, res) => res.json({ message: "Connexus API running ✅" }));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server on http://localhost:${PORT}`));