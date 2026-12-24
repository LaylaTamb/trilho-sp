import fs from "node:fs";
let read = (ext) => fs.readFileSync("data/MEOP25_RMSP_CEM." + ext),
  b = read("dbf"),
  s = read("shp");
let rows = [];
for (let i = 0; i < b.readUInt32LE(4); i++) {
  let o = b.readUInt16LE(8) + i * b.readUInt16LE(10) + 1,
    a = [];
  for (let j = 32; b[j] != 13; j += 32) {
    let n = b[j + 16];
    a.push(
      b
        .subarray(o, (o += n))
        .toString()
        .trim(),
    );
  }
  let lng = s.readDoubleLE(112 + i * 28),
    lat = s.readDoubleLE(120 + i * 28);
  rows.push([
    +a[2],
    a[5],
    +lat.toFixed(6),
    +lng.toFixed(6),
    a[8] || a[7],
    +a[6] || null,
    a[11],
  ]);
}
fs.writeFileSync("data/cem.json", JSON.stringify(rows));
console.log(rows.map(([l, n], i) => i + " " + l + " " + n).join("|"), rows[0]);
