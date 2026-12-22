import { handler } from "../netlify/functions/api.js";

export default async function api(req: any, res: any) {
  try {
    const body = typeof req.body === "string"
      ? req.body
      : req.body == null
        ? ""
        : JSON.stringify(req.body);
    const result = (await handler({
      path: req.url || "/api",
      httpMethod: req.method || "GET",
      headers: req.headers || {},
      body,
    } as any, {} as any)) || { statusCode: 200, headers: {}, body: "" };
    for (const [key, value] of Object.entries(result.headers || {})) {
      if (value != null) res.setHeader(key, String(value));
    }
    res.status(result.statusCode || 200).send(result.body || "");
  } catch (error) {
    console.error("Vercel API adapter error", error);
    res.status(500).json({ error: "Internal server error" });
  }
}
