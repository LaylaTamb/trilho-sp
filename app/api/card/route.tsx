import { stationStats } from "../../station-stats";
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
      .select("station_id,visited,rating")
      .eq("user_id", user.id),
    db.from("stations").select("id").eq("planned", false),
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
  if (!p.data || !v.data || !t.data || b.count == null || f.error)
    return new Response(null, { status: 503 });
  const favorite = f.data as unknown as {
    line_id: number;
    lines: { name: string };
  } | null;
  const { visits, total, count, bins, mean } = stationStats(t.data, v.data);
  const peak = Math.max(1, ...bins);
  const lime = "#bafa56",
    muted = "#b4bfc9",
    paper = "#f5f7f4",
    bg = "#10161c";
  const row = {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  } as const;
  const column = { display: "flex", flexDirection: "column" } as const;
  const label = { fontSize: 28, letterSpacing: 2, color: muted };
  return new ImageResponse(
    <div
      style={{
        ...column,
        justifyContent: "space-between",
        width: "100%",
        height: "100%",
        padding: "60px 64px",
        color: paper,
        background: bg,
        fontSize: 36,
      }}
    >
      <div style={row}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            color: lime,
            fontWeight: 700,
            letterSpacing: 2,
          }}
        >
          <svg width="80" height="50" viewBox="0 0 80 50">
            <path
              d="M0 37 H22 L46 13 H68"
              stroke={lime}
              strokeWidth="8"
              fill="none"
            />
            <circle
              cx="22"
              cy="37"
              r="9"
              fill={bg}
              stroke={lime}
              strokeWidth="5"
            />
            <circle
              cx="62"
              cy="13"
              r="9"
              fill={bg}
              stroke={lime}
              strokeWidth="5"
            />
          </svg>
          TRILHO SP
        </div>
        <span style={{ fontSize: p.data.username.length > 19 ? 32 : 38 }}>
          @{p.data.username}
        </span>
      </div>
      <div style={{ ...column }}>
        <span style={label}>MINHA JORNADA NA REDE</span>
        <div
          style={{
            display: "flex",
            fontSize: 184,
            lineHeight: 1.15,
            letterSpacing: -8,
            color: lime,
            fontWeight: 700,
          }}
        >
          {pct(visits, total)}%
        </div>
        <div style={{ display: "flex", fontSize: 46 }}>
          {visits} de {total} estações visitadas
        </div>
        <div
          style={{
            display: "flex",
            background: "#33404a",
            height: 14,
            borderRadius: 7,
            marginTop: 32,
          }}
        >
          <div
            style={{
              display: "flex",
              background: lime,
              width: total ? (visits / total) * 952 : 0,
              borderRadius: 7,
            }}
          />
        </div>
      </div>
      <div
        style={{
          ...column,
          background: "#1c252e",
          padding: "36px 30px",
          borderRadius: 32,
        }}
      >
        <div style={{ ...row, padding: "0 12px" }}>
          <div style={column}>
            <b style={{ fontSize: 43 }}>Estações por nota</b>
            <span style={{ fontSize: 31, color: muted, marginTop: 6 }}>
              {count === 1 ? "1 avaliação" : count + " avaliações"}
            </span>
          </div>
          <div style={{ ...column, alignItems: "flex-end" }}>
            <span style={label}>MINHA MÉDIA</span>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                color: lime,
                fontSize: 64,
                fontWeight: 700,
              }}
            >
              <svg width="58" height="54" viewBox="0 0 58 54">
                <path
                  d="M25 1 L32 18 L51 20 L37 32 L41 51 L25 41 L9 51 L13 32 L0 20 L18 18 Z"
                  fill={lime}
                />
              </svg>
              {mean}
            </div>
          </div>
        </div>
        <div style={{ ...row, marginTop: 24, alignItems: "flex-end" }}>
          {bins.map((n, i) => (
            <div
              key={i}
              style={{
                ...column,
                alignItems: "center",
                justifyContent: "flex-end",
                width: 80,
                height: 308,
              }}
            >
              <span
                style={{
                  fontSize: 32,
                  color: n ? paper : "#94a3b0",
                  fontWeight: 700,
                }}
              >
                {n}
              </span>
              <div
                style={{
                  display: "flex",
                  height: Math.max(6, (196 * n) / peak),
                  width: 50,
                  borderRadius: 9,
                  marginTop: 10,
                  background: n ? lime : "#485562",
                }}
              />
              <span style={{ marginTop: 14, fontSize: 32 }}>
                {String(i / 2).replace(".", ",")}
              </span>
            </div>
          ))}
        </div>
      </div>
      <div style={{ ...row, borderTop: "2px dashed #52616f", paddingTop: 30 }}>
        <div style={column}>
          <span style={label}>SELOS</span>
          <b style={{ fontSize: 44, marginTop: 6 }}>{b.count}</b>
        </div>
        <div style={{ ...column, alignItems: "flex-end" }}>
          <span style={label}>LINHA FAVORITA</span>
          <b style={{ fontSize: 44, marginTop: 6 }}>
            {favorite ? favorite.line_id + " – " + favorite.lines.name : "—"}
          </b>
        </div>
      </div>
    </div>,
    {
      width: 1080,
      height: 1350,
      headers: { "Cache-Control": "private, no-store" },
    },
  );
}
