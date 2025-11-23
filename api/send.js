import fetch from "node-fetch";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const API_URL = "https://smmel7ot.com/api/v2";
  // ضَع مفتاحك في متغير بيئة في Vercel باسم SMMEL7OT_API_KEY للأمان.
  const API_KEY = process.env.SMMEL7OT_API_KEY || "63a42f8467cacb9a399e0f1b81926de0";

  try {
    // قبول JSON أو body مفهرس من العميل
    const incoming = req.body || {};
    // مطابق لكود PHP: نضيف key إلى الحقول
    const post = { ...incoming, key: API_KEY };

    const params = new URLSearchParams();
    Object.keys(post).forEach(k => {
      const v = post[k];
      if (Array.isArray(v)) params.append(k, v.join(","));
      else params.append(k, String(v));
    });

    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        "User-Agent": "Node/Vercel"
      },
      body: params.toString()
    });

    const text = await response.text();
    // حاول تحليل JSON، وإذا لم يكن JSON أعد النص كما هو
    try {
      const data = JSON.parse(text);
      return res.status(response.status).json(data);
    } catch (e) {
      return res.status(response.status).send(text);
    }
  } catch (err) {
    console.error("Proxy error:", err);
    return res.status(500).json({ error: err.message || "Server error" });
  }
}
