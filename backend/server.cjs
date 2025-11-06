require("dotenv").config();
const express = require("express");
const cors = require("cors");
const app = express();
app.use(cors());
app.use(express.json());

app.post("/checkin", (req, res) => {
  const { wallet } = req.body || {};
  console.log("출석 요청:", wallet);
  res.json({ status: "ok", reward: "GOD +1", wallet });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`✅ Server running on http://localhost:${PORT}`));
