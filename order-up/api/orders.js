const env = (s) => process.env[Object.keys(process.env).find((k) => k.endsWith(s))];
const URL_ = env("KV_REST_API_URL") || env("UPSTASH_REDIS_REST_URL");
const TOKEN = env("KV_REST_API_TOKEN") || env("UPSTASH_REDIS_REST_TOKEN");
const KEY = "orders";
  
async function redis(...cmd) {
  const r = await fetch(URL_, {
    method: "POST",
    headers: { Authorization: `Bearer ${TOKEN}` },
    body: JSON.stringify(cmd),
  });
  const data = await r.json();
  if (data.error) throw new Error(data.error);
  return data.result;
}

const clean = (v, max) => String(v ?? "").trim().slice(0, max);

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (!URL_ || !TOKEN)
    return res.status(500).json({ error: "Database not connected. See README step 3, then redeploy." });
  try {
    if (req.method === "GET") {
      const flat = (await redis("HGETALL", KEY)) || [];
      const orders = flat.filter((_, i) => i % 2).map((s) => JSON.parse(s));
      return res.json(orders.sort((a, b) => a.at - b.at));
    }
    if (req.method === "POST") {
      const name = clean(req.body?.name, 40);
      const item = clean(req.body?.item, 200);
      if (!name || !item) return res.status(400).json({ error: "Add your name and order." });
      const order = { id: crypto.randomUUID(), name, item, at: Date.now(), done: false };
      await redis("HSET", KEY, order.id, JSON.stringify(order));
      await redis("EXPIRE", KEY, 604800); // cleared after 7 days without orders
      return res.status(201).json(order);
    }
    if (req.method === "PATCH") {
      const raw = await redis("HGET", KEY, clean(req.body?.id, 50));
      if (!raw) return res.status(404).json({ error: "Order not found." });
      const order = { ...JSON.parse(raw), done: !!req.body.done };
      await redis("HSET", KEY, order.id, JSON.stringify(order));
      return res.json(order);
    }
    res.status(405).end();
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Couldn’t reach the database. Try again." });
  }
}
