import { stationStats } from "../../station-stats";
import { poster } from "./poster";
import { ImageResponse } from "next/og";
import { createClient } from "@supabase/supabase-js";
import { url, key } from "../../config";
export async function GET(req: Request) {
  const token = req.headers.get("authorization")?.match(/^Bearer (.+)$/)?.[1];
  if (!token) return new Response(null, { status: 401 });
  const db = createClient(url, key, { auth: { persistSession: false } });
  const {
    data: { user },
  } = await db.auth.getUser(token);
  if (!user) return new Response(null, { status: 401 });
  const [p, v, t, b, f] = await Promise.all([
    db
      .from("profiles")
      .select("username,favorite_line_id,favorite_station_id")
      .eq("id", user.id)
      .single(),
    db
      .from("user_station_status")
      .select("station_id,visited,rating")
      .eq("user_id", user.id),
    db.from("stations").select("id,name").eq("planned", false),
    db
      .from("user_achievements")
      .select("*", { head: true, count: "exact" })
      .eq("user_id", user.id),
    db.from("lines").select("id,name,color"),
  ]);
  if (!p.data || !v.data || !t.data || b.count == null || !f.data)
    return new Response(null, { status: 503 });
  const svg = poster({
    ...stationStats(t.data, v.data),
    username: p.data.username,
    badges: b.count,
    line: f.data.find((l) => l.id === p.data.favorite_line_id),
    station: t.data.find((s) => s.id === p.data.favorite_station_id)?.name,
  });
  return new ImageResponse(
    <img
      width={1080}
      height={1920}
      alt=""
      src={"data:image/svg+xml;base64," + Buffer.from(svg).toString("base64")}
    />,
    {
      width: 1080,
      height: 1920,
      headers: { "Cache-Control": "private, no-store" },
    },
  );
}
