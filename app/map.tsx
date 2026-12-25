import L from "leaflet";
import { useEffect, useRef, useState } from "react";
import { LocateFixed, Maximize, Plus, Minus } from "lucide-react";
import { Network, Station } from "./data";

export default function RailMap({
  net,
  visited,
  select,
  filter,
}: {
  net: Network;
  visited: Set<string>;
  select: (s: Station) => void;
  filter: number;
}) {
  const root = useRef<HTMLDivElement>(null),
    map = useRef<L.Map | null>(null),
    selection = useRef(select);
  selection.current = select;
  const [error, setError] = useState("");
  useEffect(() => {
    const m = (map.current = L.map(root.current!, {
      zoomControl: false,
      maxBounds: [
        [-25, -49],
        [-22, -44],
      ],
      maxBoundsViscosity: 1,
      preferCanvas: true,
      minZoom: 9,
      maxZoom: 18,
      zoomSnap: 0.25,
      zoomDelta: 0.75,
      attributionControl: false,
    }).setView(
      [-23.555, innerWidth > 760 ? -46.682 : -46.64],
      innerWidth > 760 ? 12.25 : 11.75,
    ));
    L.control.attribution({ prefix: false }).addTo(m);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      noWrap: true,
      updateWhenIdle: true,
      keepBuffer: 1,
      attribution:
        '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(m);
    m.on("locationfound", (e) => {
      L.circleMarker(e.latlng, {
        color: "#bafa56",
        fillOpacity: 1,
        radius: 7,
      }).addTo(m);
      setError("");
    });
    m.on("locationerror", () => setError("Localização indisponível"));
    const resize = new ResizeObserver(() => m.invalidateSize());
    resize.observe(root.current!);
    return () => {
      resize.disconnect();
      m.remove();
      map.current = null;
    };
  }, []);
  useEffect(() => {
    const m = map.current!,
      layer = L.layerGroup().addTo(m);
    const list = net.links.filter((x) => !filter || x.line_id === filter);
    const stations = net.stations.filter((s) =>
      list.some((l) => l.station_id === s.id),
    );
    const coords = (s: Station): L.LatLngTuple => [s.lat, s.lng];
    const byId = new Map(stations.map((s) => [s.id, s]));
    const colors = new Map<string, string>();
    // Draw active routes last so shared segments stay visible.
    const activeIds = new Set(
      list
        .filter((x) => !x.planned && visited.has(x.station_id))
        .map((x) => x.line_id),
    );
    for (const line of [...net.lines].sort(
      (a, b) => Number(activeIds.has(a.id)) - Number(activeIds.has(b.id)),
    )) {
      const route = list
        .filter((l) => l.line_id === line.id)
        .sort((a, b) => a.order_on_line - b.order_on_line);
      const active = activeIds.has(line.id);
      route.forEach((r, i) => {
        if (!r.planned && visited.has(r.station_id))
          colors.set(r.station_id, line.color);
        if (!i) return;
        const a = route[i - 1];
        const points = [a, r].map((x) => coords(byId.get(x.station_id)!));
        L.polyline(points, {
          color: "#090e14",
          weight: 8,
          interactive: false,
        }).addTo(layer);
        L.polyline(points, {
          color: active ? line.color : "#808996",
          weight: active ? 5 : 4,
          interactive: false,
          dashArray:
            r.planned ||
            a.planned ||
            byId.get(r.station_id)?.planned ||
            byId.get(a.station_id)?.planned
              ? "5 7"
              : undefined,
        }).addTo(layer);
      });
    }
    const pins = stations
      .map((s) => {
        const links = list.filter((l) => l.station_id === s.id);
        const hub = links.filter((x) => !x.planned).length > 1;
        const planned = s.planned || links.every((link) => link.planned);
        const label = document.createElement("span");
        label.textContent = s.name;
        const pin = L.marker(coords(s), {
          interactive: !planned,
          keyboard: !planned,
          icon: L.divIcon({
            className:
              "stop " +
              (hub ? "hub " : "") +
              (planned ? "future " : "") +
              (!planned && visited.has(s.id) ? "done" : ""),
            iconSize: [22, 22],
          }),
          title: s.name,
          alt: s.name,
        }).addTo(layer);
        pin
          .getElement()!
          .style.setProperty("--line", colors.get(s.id) || "#939ba7");
        if (!planned) {
          pin.on("click", () => selection.current(s));
          pin.bindTooltip(label, {
            direction: "right",
            offset: [-2, 0],
            opacity: 1,
          });
        }
        return {
          pin,
          s,
          priority:
            (!planned && visited.has(s.id) ? 8 : 0) +
            ([
              "sp140",
              "sp136",
              "sp71",
              "sp53",
              "sp164",
              "sp93",
              "sp162",
              "sp22",
              "sp61",
              "sp159",
              "sp86",
              "sp176",
              "sp11",
              "sp43",
              "sp119",
              "sp118",
              "sp99",
              "sp95",
            ].includes(s.id)
              ? 5
              : hub
                ? 3
                : 1),
        };
      })
      .sort((a, b) => b.priority - a.priority);
    const labels = L.layerGroup().addTo(layer);
    function draw() {
      labels.clearLayers();
      const used: number[][] = [];
      const points = stations.map((s) => m.latLngToContainerPoint(coords(s)));
      const z = m.getZoom();
      root.current?.classList.toggle("far", z < 11.5);
      for (const { s, priority } of pins) {
        if ((z < 13 && priority < 3) || (z < 11 && priority < 5)) continue;
        const point = m.latLngToContainerPoint(coords(s));
        const w = 7 * s.name.length + 9;
        const spot = [
          [12, 0],
          [-w - 10, 0],
          [-w / 2, -21],
          [-w / 2, 21],
        ].find(([dx, dy]) => {
          const x = point.x + dx,
            y = point.y + dy;
          return (
            x > 2 &&
            y > 12 &&
            x + w < m.getSize().x &&
            y < m.getSize().y - 12 &&
            !used.some(
              ([a, b, c]) => Math.abs(y - b) < 25 && x < a + c && x + w > a,
            ) &&
            !points.some(
              (p) => Math.abs(y - p.y) < 17 && p.x > x - 7 && p.x < x + w + 5,
            )
          );
        });
        if (!spot) continue;
        const [dx, dy] = spot;
        used.push([point.x + dx, point.y + dy, w]);
        let label = document.createElement("span");
        label.textContent = s.name;
        L.marker(coords(s), {
          interactive: false,
          keyboard: false,
          zIndexOffset: 1000,
          icon: L.divIcon({
            className: "caption",
            html: label,
            iconSize: [w, 20],
            iconAnchor: [-dx, 10 - dy],
          }),
        }).addTo(labels);
      }
    }
    draw();
    m.on("moveend", draw);
    return () => {
      m.off("moveend", draw);
      layer.remove();
    };
  }, [net, visited, filter]);
  useEffect(() => {
    if (filter)
      map.current?.fitBounds(
        net.stations
          .filter((s) =>
            net.links.some(
              (x) => x.line_id === filter && x.station_id === s.id,
            ),
          )
          .map((s) => [s.lat, s.lng] as L.LatLngTuple),
        {
          paddingTopLeft: innerWidth > 760 ? [380, 75] : [36, 145],
          paddingBottomRight: [55, 75],
        },
      );
  }, [filter, net]);
  return (
    <>
      <div id="map" ref={root} />
      <div className="controls">
        {error && <button onClick={() => setError("")}>{error} ×</button>}
        <button
          title="Minha localização"
          onClick={() => map.current?.locate({ setView: true, maxZoom: 15 })}
        >
          <LocateFixed />
        </button>
        <button
          title="Ver toda a rede"
          onClick={() =>
            map.current?.fitBounds(
              net.stations.map((s) => [s.lat, s.lng]),
              { padding: [42, 65] },
            )
          }
        >
          <Maximize />
        </button>
        <button title="Aproximar" onClick={() => map.current?.zoomIn()}>
          <Plus />
        </button>
        <button title="Afastar" onClick={() => map.current?.zoomOut()}>
          <Minus />
        </button>
      </div>
    </>
  );
}
