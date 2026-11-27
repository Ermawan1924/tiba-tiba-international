"use client";
import { useEffect, useState } from "react";

const NAMES = ["Afnan","Ammy","Jali","Bocil","Rere","Kris","Farah","Kuncek","Aji","Jodi","??","??"];
const init = () => ({
  budget: 10, slots: 4, first: null, log: [],
  teams: [
    { name: "Raatko", cap: "Ginda", p: [] },
    { name: "ZeoN", cap: "Zeon", p: [] },
    { name: "Science-Faith", cap: "Banyu", p: [] },
  ],
  players: NAMES.map((name, id) => ({ id, name, cost: 2, team: null })),
});
const spent = (s, t) => s.players.filter((p) => p.team === t).reduce((a, p) => a + p.cost, 0);
const turn = (s) => (s.first == null ? null : (s.first + s.log.length) % 3);
const done = (s) => s.log.length >= s.teams.length * s.slots;
const can = (s, p) => {
  const t = turn(s);
  if (t == null || p.team != null || done(s)) return false;
  const rem = s.budget - spent(s, t);
  const left = s.slots - s.teams[t].p.length;
  const others = s.players.filter((x) => x.team == null && x.id !== p.id).map((x) => x.cost);
  const min = others.length ? Math.min(...others) : 0;
  return p.cost <= rem && rem - p.cost >= (left - 1) * min;
};

export default function Page() {
  const [s, setS] = useState(init);
  const [key, setKey] = useState("");
  const [err, setErr] = useState("");
  const admin = !!key;

  useEffect(() => {
    const k = new URLSearchParams(location.search).get("admin") || "";
    setKey(k);
    const load = async () => {
      try {
        const r = await fetch("/api/state", { cache: "no-store" });
        const { state } = await r.json();
        if (state) setS(state);
      } catch {}
    };
    load();
    if (!k) { const t = setInterval(load, 2000); return () => clearInterval(t); }
  }, []);

  const commit = async (n) => {
    setS(n);
    try {
      const r = await fetch("/api/state", {
        method: "POST",
        headers: { "x-admin-key": key, "content-type": "application/json" },
        body: JSON.stringify({ state: n }),
      });
      setErr(r.ok ? "" : "Admin key salah, perubahan tidak tersimpan.");
    } catch { setErr("Gagal menyimpan. Cek koneksi."); }
  };
  const edit = (id, f) => commit({ ...s, players: s.players.map((p) => (p.id === id ? { ...p, ...f } : p)) });
  const pick = (p) => {
    const t = turn(s);
    commit({
      ...s, log: [...s.log, p.id],
      players: s.players.map((x) => (x.id === p.id ? { ...x, team: t } : x)),
      teams: s.teams.map((x, i) => (i === t ? { ...x, p: [...x.p, p.id] } : x)),
    });
  };
  const undo = () => {
    const id = s.log.at(-1);
    if (id == null) return;
    commit({
      ...s, log: s.log.slice(0, -1),
      players: s.players.map((x) => (x.id === id ? { ...x, team: null } : x)),
      teams: s.teams.map((x) => ({ ...x, p: x.p.filter((i) => i !== id) })),
    });
  };
  const toss = () => commit({ ...s, first: Math.floor(Math.random() * s.teams.length) });
  const reset = () => confirm("Reset seluruh draft?") && commit({ ...init(), players: s.players.map((p) => ({ ...p, team: null })) });

  const t = turn(s);
  const last = t != null && s.teams[t].p.at(-1);
  const picker = t == null ? "" : last != null && last !== false ? s.players[last].name : s.teams[t].cap;

  return (
    <main>
      <header>
        <div className="hero">
          <img src="/hero.jpg" alt="Tiba-Tiba The International V.2" width="1600" height="900" />
        </div>
        <h1 className="sr">Tiba-Tiba International V.2</h1>
        <p>Draft Pick Player Mode. Jumat, 27 November 2026, 20.00 WIB</p>
      </header>

      <section className="turn" aria-live="polite">
        {done(s) ? <h2>Draft selesai. Sampai ketemu 4-5 Desember.</h2>
          : t == null ? (
            <>
              <h2>Menunggu coin toss</h2>
              {admin && <button onClick={toss}>Lempar coin toss</button>}
            </>
          ) : (
            <>
              <h2>Giliran {s.teams[t].name}</h2>
              <p>{picker} memilih pemain berikutnya</p>
            </>
          )}
      </section>

      {admin && (
        <div className="bar">
          <button onClick={undo} disabled={!s.log.length}>Batalkan pick terakhir</button>
          {s.first != null && <button onClick={toss}>Ulangi coin toss</button>}
          <button className="danger" onClick={reset}>Reset draft</button>
          {err && <span className="err" role="alert">{err}</span>}
        </div>
      )}

      <section className="teams">
        {s.teams.map((tm, i) => (
          <article key={i} className={i === t ? "team on" : "team"}>
            <h3>{tm.name}</h3>
            <p className="sub">Kapten {tm.cap}. Sisa {s.budget - spent(s, i)} dari {s.budget} poin</p>
            <ol>
              {Array.from({ length: s.slots }, (_, k) => {
                const p = s.players[tm.p[k]];
                return <li key={k} className={p ? "" : "empty"}>{p ? `${p.name} (${p.cost})` : "Kosong"}</li>;
              })}
            </ol>
          </article>
        ))}
      </section>

      <h2 className="pool-h">Player pool</h2>
      <section className="pool">
        {s.players.map((p) => (
          <div key={p.id} className={p.team != null ? "card taken" : "card"}>
            {admin ? (
              <input aria-label="Nama pemain" value={p.name} onChange={(e) => edit(p.id, { name: e.target.value })} />
            ) : <strong>{p.name}</strong>}
            <div className="cost">
              {admin ? (
                <input type="number" min="0" aria-label={`Poin ${p.name}`} value={p.cost} onChange={(e) => edit(p.id, { cost: Number(e.target.value) || 0 })} />
              ) : p.cost}
              <span> poin</span>
            </div>
            {p.team != null ? <em>{s.teams[p.team].name}</em>
              : admin && <button disabled={!can(s, p)} onClick={() => pick(p)}>Pick</button>}
          </div>
        ))}
      </section>
    </main>
  );
}
