import { url } from "../../config";
export async function POST(req: Request) {
  if (!req.headers.get("content-type")?.startsWith("application/json"))
    return new Response(null, { status: 400 });
  const result = await fetch(url + "/functions/v1/cadastro", {
    method: "POST",
    headers: {
      Authorization:
        "Bearer " +
        (process.env.SUPABASE_ANON_KEY ||
          "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV2YnFqdGdubnVrbXh1cXlyaWRsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTgxNDM5NTAsImV4cCI6MjExMzcxOTk1MH0.gS0kHzUAryPtO0HFKzPepii6QQpom25TvR82w5q798Q"),
      "Content-Type": "application/json",
    },
    body: JSON.stringify(await req.json()),
  });
  return Response.json({ ok: result.ok }, { status: result.ok ? 200 : 400 });
}
