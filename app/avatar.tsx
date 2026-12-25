import { useState } from "react";
import { Pencil, Check } from "lucide-react";
import { db, type Person } from "./data";
const animals = {
  cat: "Gatinho",
  rabbit: "Coelhinho",
  dog: "Cachorrinho",
  bear: "Ursinho",
  fox: "Raposinha",
  panda: "Panda",
};
export type Animal = keyof typeof animals;
type Look = Pick<Person, "avatar_animal" | "avatar_fur" | "avatar_bg">;
const palette = [
  "#363844",
  "#fff1da",
  "#cd9267",
  "#ffad54",
  "#ff98ad",
  "#c5a2ff",
  "#80c7ff",
  "#78ddd1",
  "#bafa56",
];
export function Avatar({ p, size = 44 }: { p: Look; size?: number }) {
  const {
    avatar_animal: a = "cat",
    avatar_fur: f = "#363844",
    avatar_bg: bg = "#bafa56",
  } = p;
  const ink = "#161c26",
    dark =
      [0.299, 0.587, 0.114].reduce(
        (n, v, i) => n + v * parseInt(f.slice(i * 2 + 1, i * 2 + 3), 16),
        0,
      ) < 120;
  const eye = dark ? "#fff6e3" : ink,
    fox = a === "fox",
    panda = a === "panda";
  return (
    <svg
      className="pet"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      aria-hidden="true"
    >
      <circle cx="32" cy="32" r="32" fill={bg} />
      <g stroke={ink} strokeWidth="2" strokeLinejoin="round" fill={f}>
        {a === "rabbit" ? (
          <>
            {[19, 36].map((x) => (
              <g key={x}>
                <rect x={x} y="5" width="10" height="29" rx="6" />
                <path
                  d={`M${x + 5} 11v12`}
                  stroke="#fc94a8"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              </g>
            ))}
          </>
        ) : a === "bear" || panda ? (
          <>
            {[16, 48].map((x) => (
              <g key={x}>
                <circle cx={x} cy="22" r="9" fill={panda ? ink : f} />
                <circle cx={x} cy="22" r="4.5" fill="#efa08c" stroke="none" />
              </g>
            ))}
          </>
        ) : a === "dog" ? null : (
          <>
            <path d="M12 34L13 12L29 23H35L51 12L52 34Z" />
            <path
              d="M17 27V19L25 25M47 27V19L39 25"
              stroke="none"
              fill="#ff9d9e"
            />
          </>
        )}
        <path
          d={
            fox
              ? "M10 34Q14 20 32 20Q50 20 54 34L56 39Q43 52 32 55Q21 52 8 39Z"
              : "M10 38Q10 20 32 20Q54 20 54 38Q54 53 32 53Q10 53 10 38Z"
          }
        />
        {a === "dog" && (
          <>
            {[false, true].map((b) => (
              <path
                key={String(b)}
                transform={b ? "translate(64 0) scale(-1 1)" : undefined}
                fill={dark ? "#986950" : "#734829"}
                d="M22 22Q7 17 5 39Q11 48 17 37Z"
              />
            ))}
          </>
        )}
      </g>
      {fox && (
        <path
          fill="#fff1da"
          d="M10 39Q22 34 32 43Q42 34 54 39Q43 50 32 54Q21 50 10 39"
        />
      )}
      {(a === "dog" || a === "bear") && (
        <ellipse cx="32" cy="43" rx="10" ry="7" fill="#fff0da" />
      )}
      {a === "cat" && (
        <path
          d="M27 22l1 4m4-5v6m5-5-1 4"
          stroke={eye}
          strokeOpacity=".44"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      )}
      {[22, 42].map((x) => (
        <g key={x}>
          {panda && <ellipse cx={x} cy="36" rx="7" ry="8" fill={ink} />}
          <ellipse
            cx={x}
            cy="35.5"
            rx="2.8"
            ry="3.6"
            fill={panda ? "white" : eye}
          />
          <circle
            cx={x + 0.8}
            cy="34"
            r=".85"
            fill={panda || dark ? ink : "white"}
          />
        </g>
      ))}
      <g fill={["bear", "dog", "fox"].includes(a) ? ink : eye}>
        <path d="M28 40Q32 38 36 40L32 44Z" />
        <path
          d="M26 44Q29 47 32 43Q35 47 38 44"
          fill="none"
          stroke={["bear", "dog", "fox"].includes(a) ? ink : eye}
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </g>
      <path
        d="M16 41h4m24 0h4"
        stroke="#fa8889"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}
export function AvatarEditor({
  person,
  refresh,
}: {
  person: Person;
  refresh: () => void;
}) {
  const [draft, set] = useState<Look | null>(null),
    [busy, wait] = useState(false),
    [error, say] = useState("");
  const close = () => {
    if (!busy) set(null);
  };
  async function save() {
    if (!draft) return;
    wait(true);
    try {
      const { error } = await db
        .from("profiles")
        .update(draft)
        .eq("id", person.id)
        .select("id")
        .single();
      if (error) throw error;
      refresh();
      set(null);
    } catch {
      say("Não foi possível salvar. Confira a conexão.");
    } finally {
      wait(false);
    }
  }
  return (
    <>
      <button
        className="pet-edit"
        aria-label="Editar avatar"
        onClick={() => {
          say("");
          set({
            avatar_animal: person.avatar_animal,
            avatar_fur: person.avatar_fur,
            avatar_bg: person.avatar_bg,
          });
        }}
      >
        <Avatar p={person} size={78} />
        <Pencil size={27} />
      </button>
      {draft && (
        <dialog
          ref={(el) => {
            if (el && !el.open) el.showModal();
          }}
          className="club-dialog"
          onCancel={(e) => {
            e.preventDefault();
            close();
          }}
          aria-label="Editar avatar"
        >
          <h2>Seu avatar</h2>
          <div className="pet-preview">
            <Avatar p={draft} size={112} />
          </div>
          <div className="pets">
            {(Object.keys(animals) as Animal[]).map((a) => (
              <button
                key={a}
                title={animals[a]}
                aria-label={animals[a]}
                aria-pressed={draft.avatar_animal === a}
                onClick={() => set({ ...draft, avatar_animal: a })}
              >
                <Avatar p={{ ...draft, avatar_animal: a }} size={48} />
              </button>
            ))}
          </div>
          {(["avatar_fur", "avatar_bg"] as const).map((k) => {
            const label =
              k === "avatar_fur" ? "Cor do bichinho" : "Cor do fundo";
            return (
              <fieldset key={k}>
                <legend>{label}</legend>
                <div className="swatches">
                  {palette.map((c) => (
                    <button
                      key={c}
                      aria-label={label + " " + c}
                      style={{ background: c }}
                      aria-pressed={draft[k] === c}
                      onClick={() => set({ ...draft, [k]: c })}
                    >
                      {draft[k] === c && <Check size={16} />}
                    </button>
                  ))}
                  <input
                    aria-label={label}
                    title="Cor personalizada"
                    type="color"
                    value={draft[k]}
                    onChange={(e) => set({ ...draft, [k]: e.target.value })}
                  />
                </div>
              </fieldset>
            );
          })}
          <p role="alert">{error}</p>
          <div className="flex justify-between mt-6">
            <button onClick={close} disabled={busy}>
              Cancelar
            </button>
            <button className="primary" disabled={busy} onClick={save}>
              Salvar avatar
            </button>
          </div>
        </dialog>
      )}
    </>
  );
}
