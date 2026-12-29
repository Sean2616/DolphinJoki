// Notif Order Baru ke Sean Bot (penerima port 8792 lewat Cloudflare Tunnel).
// Env Vercel: NOTIF_URL=https://notif.se-an.id  NOTIF_KEY=<isi notif-kunci.txt>
// Gagal notif tidak menggagalkan order.
const LAYANAN = "Sean Joki";
module.exports = async (req, res) => {
  res.setHeader("Content-Type", "application/json");
  if (req.method !== "POST") { res.statusCode = 405; return res.end(JSON.stringify({ ok: false })); }
  try {
    let b = req.body;
    if (typeof b === "string") { try { b = JSON.parse(b); } catch { b = {}; } }
    b = b || {};
    const orderId = String(b.orderId || "").slice(0, 60);
    if (process.env.NOTIF_URL && process.env.NOTIF_KEY) {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 5000);
      try {
        await fetch(process.env.NOTIF_URL.replace(/\/$/, "") + "/notif", {
          method: "POST", signal: ctrl.signal,
          headers: { "Content-Type": "application/json", "x-notif-key": process.env.NOTIF_KEY },
          body: JSON.stringify({
            id: LAYANAN + "-order-" + orderId,
            layanan: LAYANAN, jenis: "order",
            nominal: Number(b.nominal) || 0,
            ringkasan: String(b.ringkasan || "").slice(0, 300),
            orderId
          })
        });
      } finally { clearTimeout(t); }
    }
  } catch (e) {}
  res.statusCode = 200; res.end(JSON.stringify({ ok: true }));
};
