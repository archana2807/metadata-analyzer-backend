const express = require("express");
const multer = require("multer");
const cors = require("cors");
const analyzeFile = require("./analyzer");

const app = express();
app.use(cors());

const upload = multer({ storage: multer.memoryStorage() });

app.post("/analyze", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    const result = await analyzeFile(req.file);
    res.json(result);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});