import { pct } from "../../percent";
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
    db.from("profiles").select("username").eq("id", user.id).single(),
    db
      .from("user_station_status")
      .select("*", { head: true, count: "exact" })
      .eq("user_id", user.id)
      .eq("visited", true),
    db.from("stations").select("*", { head: true, count: "exact" }),
    db
      .from("user_achievements")
      .select("*", { head: true, count: "exact" })
      .eq("user_id", user.id),
    db
      .from("user_line_review")
      .select("line_id,lines(name)")
      .eq("user_id", user.id)
      .order("rating", { ascending: false })
      .order("updated_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);
  if (!p.data || v.count == null || !t.count || b.count == null || f.error)
    return new Response(null, { status: 503 });
  const favorite = f.data as unknown as {
    line_id: number;
    lines: { name: string };
  } | null;
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        width: "100%",
        height: "100%",
        background: "#11171c",
        color: "#f7faf9",
        padding: 72,
        fontSize: 42,
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          color: "#bafa56",
        }}
      >
        <b>TRILHO / SP</b>
        <span>Minha jornada</span>
      </div>
      <svg width="936" height="260" viewBox="0 0 936 260">
        <path
          d="M0 200 H240 L400 40 H620 L780 200 H936 M0 236 H256 L416 76 H604 L764 236 H936"
          stroke="#bafa56"
          strokeWidth="12"
          fill="none"
        />
        {[90, 210, 450, 560, 800, 910].map((x) => (
          <circle
            key={x}
            cx={x}
            cy={x > 400 && x < 600 ? 58 : 218}
            r="22"
            stroke="#bafa56"
            fill="#11171c"
            strokeWidth="10"
          />
        ))}
      </svg>
      <div style={{ display: "flex", fontSize: 50 }}>@{p.data.username}</div>
      <div
        style={{
          display: "flex",
          fontSize: 240,
          color: "#bafa56",
          fontWeight: 700,
        }}
      >
        {pct(v.count, t.count)}%
      </div>
      <div style={{ display: "flex", fontSize: 55 }}>
        {v.count} de {t.count} estações
      </div>
      <div
        style={{
          display: "flex",
          borderTop: "2px solid #586069",
          paddingTop: 45,
          justifyContent: "space-between",
        }}
      >
        <span>
          {b.count} {b.count === 1 ? "selo" : "selos"}
        </span>
        <span>
          {favorite
            ? "Favorita • " + favorite.line_id + " " + favorite.lines.name
            : "São Paulo"}
        </span>
      </div>
    </div>,
    {
      width: 1080,
      height: 1350,
      headers: { "Cache-Control": "private, no-store" },
    },
  );
}
