const express = require("express");
const cors = require("cors");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());

// 메모리 저장
const invitedBy = new Map();     // invitee -> inviter
const inviterCounts = new Map(); // inviter -> success count

const isValidWallet = (w) => typeof w === "string" && w.trim().length >= 8;

app.get("/me", (req, res) => {
  const wallet = String(req.query.wallet || "");
  if (!isValidWallet(wallet)) return res.status(400).json({ error: "invalid wallet" });
  const inviter = invitedBy.get(wallet) || null;
  const myInviteCount = inviterCounts.get(wallet) || 0;
  const multiplier = myInviteCount > 0 ? 1.3 : 1.0; // 1명 초대 성공 시 1.3×
  res.json({ wallet, inviter, multiplier });
});

app.post("/invite", (req, res) => {
  const { inviter, invitee } = req.body || {};
  if (!isValidWallet(inviter) || !isValidWallet(invitee))
    return res.status(400).json({ error: "invalid wallet" });
  if (inviter === invitee)
    return res.status(400).json({ error: "self invite not allowed" });
  if (invitedBy.has(invitee)) {
    return res.status(409).json({ ok:false, reason:"already_invited", inviter: invitedBy.get(invitee) });
  }
  invitedBy.set(invitee, inviter);
  inviterCounts.set(inviter, (inviterCounts.get(inviter) || 0) + 1);
  res.json({ ok:true, inviter, invitee, inviterMultiplier: 1.3 });
});

// 배포 모드에서 dist 서빙 (npm start)
if (process.env.SERVE_DIST) {
  const distPath = path.join(__dirname, "..", "dist");
  app.use(express.static(distPath));
  app.get("*", (_req, res) => res.sendFile(path.join(distPath, "index.html")));
}

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`✅ API on http://localhost:${PORT}`));
