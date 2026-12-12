// دالة خادم (Vercel Serverless Function)
// تستقبل الطلب من الواجهة وتمرّره لـ Claude، والمفتاح يبقى آمنًا في الخادم.
// نمرّر فقط الحقول المسموحة ونحدّ من حجم الطلب حتى لا يُستغل المفتاح من خارج الموقع.

const ALLOWED_MODEL = "claude-sonnet-4-6";
const MAX_TOKENS_CAP = 1500;
const MAX_MESSAGES = 30;

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "API key not configured" });
  }

  const { system, messages, max_tokens } = req.body || {};
  if (!Array.isArray(messages) || messages.length === 0 || messages.length > MAX_MESSAGES) {
    return res.status(400).json({ error: "Invalid messages" });
  }

  const payload = {
    model: ALLOWED_MODEL,
    max_tokens: Math.min(Number(max_tokens) || 1000, MAX_TOKENS_CAP),
    messages,
  };
  if (typeof system === "string") payload.system = system;

  try {
    const upstream = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify(payload),
    });

    const data = await upstream.json();
    return res.status(upstream.status).json(data);
  } catch (err) {
    return res.status(500).json({ error: "Upstream request failed" });
  }
}
