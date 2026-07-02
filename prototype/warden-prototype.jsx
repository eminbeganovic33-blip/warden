import React, { useState, useMemo } from "react";

/* ————— WARDEN — earn your scroll —————
   Prototype: gamified todo + app vault.
   Complete tasks → earn XP + scroll minutes.
   Finish all "keystone" tasks → vault opens.  */

const T = {
  bg: "#141B2E",
  card: "#1D2842",
  cardHi: "#253253",
  ink: "#F4EFE6",
  dim: "#8A94B3",
  gold: "#FFC24B",
  goldDeep: "#E09A1F",
  mint: "#4BD6A3",
  red: "#E2574C",
  line: "#2C3A5E",
};

const initialTasks = [
  { id: 1, title: "Ship Mertz Taggart hero section", mins: 25, xp: 60, keystone: true, done: false },
  { id: 2, title: "Write 3 GuessWhat reel scripts", mins: 20, xp: 45, keystone: true, done: false },
  { id: 3, title: "Reply to visa lawyer email", mins: 8, xp: 20, keystone: true, done: false },
  { id: 4, title: "30 min n8n course module", mins: 15, xp: 35, keystone: false, done: false },
  { id: 5, title: "Book Airbnb cleaner for Saturday", mins: 5, xp: 10, keystone: false, done: false },
];

const lockedApps = [
  { name: "Instagram", emoji: "📸" },
  { name: "TikTok", emoji: "🎵" },
  { name: "YouTube", emoji: "▶️" },
  { name: "X", emoji: "𝕏" },
];

export default function Warden() {
  const [tasks, setTasks] = useState(initialTasks);
  const [tab, setTab] = useState("today");
  const [flash, setFlash] = useState(null);

  const doneTasks = tasks.filter((t) => t.done);
  const keystones = tasks.filter((t) => t.keystone);
  const keystonesDone = keystones.filter((t) => t.done).length;
  const vaultOpen = keystonesDone === keystones.length;
  const earnedMins = doneTasks.reduce((s, t) => s + t.mins, 0);
  const xp = doneTasks.reduce((s, t) => s + t.xp, 0);
  const level = 7;
  const xpToNext = 200;
  const xpPct = Math.min(100, (xp / xpToNext) * 100);

  const toggle = (id) => {
    setTasks((ts) =>
      ts.map((t) => {
        if (t.id !== id) return t;
        const nowDone = !t.done;
        if (nowDone) {
          setFlash({ mins: t.mins, xp: t.xp, key: Date.now() });
          setTimeout(() => setFlash(null), 1400);
        }
        return { ...t, done: nowDone };
      })
    );
  };

  return (
    <div style={{ minHeight: "100vh", background: "#0C1120", display: "flex", alignItems: "center", justifyContent: "center", padding: 24, fontFamily: "'Space Grotesk','Segoe UI',system-ui,sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;700&display=swap');
        @keyframes rise { 0%{opacity:0; transform:translateY(8px) scale(.9)} 15%{opacity:1; transform:translateY(0) scale(1)} 80%{opacity:1} 100%{opacity:0; transform:translateY(-18px)} }
        @keyframes pulseGold { 0%,100%{box-shadow:0 0 0 0 rgba(255,194,75,0)} 50%{box-shadow:0 0 24px 2px rgba(255,194,75,.35)} }
        @keyframes barsUp { from{transform:translateY(0)} to{transform:translateY(-46px)} }
        .task-row:hover { background:${T.cardHi}; }
        .task-row { transition: background .15s ease; cursor: pointer; }
        button { font-family: inherit; }
      `}</style>

      {/* phone frame */}
      <div style={{ width: 375, height: 760, background: T.bg, borderRadius: 40, border: `1px solid ${T.line}`, boxShadow: "0 30px 80px rgba(0,0,0,.6)", overflow: "hidden", display: "flex", flexDirection: "column", position: "relative" }}>

        {/* header */}
        <div style={{ padding: "26px 22px 14px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <div style={{ fontSize: 12, letterSpacing: "0.18em", color: T.dim, fontWeight: 500 }}>WARDEN</div>
              <div style={{ fontSize: 24, fontWeight: 700, color: T.ink, marginTop: 2 }}>Friday, Jul 3</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 22, fontWeight: 700, color: T.gold }}>🔥 14</div>
              <div style={{ fontSize: 11, color: T.dim }}>day streak</div>
            </div>
          </div>

          {/* level bar */}
          <div style={{ marginTop: 16 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: T.dim, marginBottom: 5 }}>
              <span>LEVEL {level} · WARDEN OF FOCUS</span>
              <span style={{ color: T.gold, fontWeight: 700 }}>{xp} / {xpToNext} XP</span>
            </div>
            <div style={{ height: 8, background: T.card, borderRadius: 99 }}>
              <div style={{ height: "100%", width: `${xpPct}%`, borderRadius: 99, background: `linear-gradient(90deg, ${T.goldDeep}, ${T.gold})`, transition: "width .5s cubic-bezier(.2,.9,.3,1)" }} />
            </div>
          </div>
        </div>

        {/* scroll budget strip */}
        <div style={{ margin: "4px 22px 0", padding: "12px 16px", background: vaultOpen ? "rgba(75,214,163,.1)" : T.card, border: `1px solid ${vaultOpen ? T.mint : T.line}`, borderRadius: 16, display: "flex", justifyContent: "space-between", alignItems: "center", animation: flash ? "pulseGold 1.2s ease" : "none" }}>
          <div>
            <div style={{ fontSize: 11, color: T.dim, letterSpacing: ".08em" }}>SCROLL BUDGET EARNED</div>
            <div style={{ fontSize: 26, fontWeight: 700, color: earnedMins ? T.gold : T.dim }}>{earnedMins} min</div>
          </div>
          <div style={{ fontSize: 12, color: vaultOpen ? T.mint : T.red, fontWeight: 700, textAlign: "right" }}>
            {vaultOpen ? "VAULT OPEN ✓" : `VAULT LOCKED · ${keystones.length - keystonesDone} keystone${keystones.length - keystonesDone > 1 ? "s" : ""} left`}
          </div>
        </div>

        {/* flash reward */}
        {flash && (
          <div key={flash.key} style={{ position: "absolute", top: 190, left: 0, right: 0, textAlign: "center", pointerEvents: "none", animation: "rise 1.4s ease forwards", zIndex: 5 }}>
            <span style={{ background: T.gold, color: "#20180A", fontWeight: 700, fontSize: 14, padding: "6px 14px", borderRadius: 99 }}>
              +{flash.xp} XP · +{flash.mins} min scroll
            </span>
          </div>
        )}

        {/* content */}
        <div style={{ flex: 1, overflowY: "auto", padding: "16px 22px 90px" }}>
          {tab === "today" && (
            <>
              <SectionLabel text={`KEYSTONE TASKS · ${keystonesDone}/${keystones.length}`} sub="These open the vault" />
              {tasks.filter((t) => t.keystone).map((t) => <TaskRow key={t.id} t={t} onToggle={toggle} />)}
              <SectionLabel text="BONUS TASKS" sub="Extra scroll minutes" style={{ marginTop: 18 }} />
              {tasks.filter((t) => !t.keystone).map((t) => <TaskRow key={t.id} t={t} onToggle={toggle} />)}
            </>
          )}

          {tab === "vault" && (
            <>
              <SectionLabel text="THE VAULT" sub={vaultOpen ? "All keystones done — spend your minutes" : "Locked until keystone tasks are complete"} />
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 10 }}>
                {lockedApps.map((a) => (
                  <div key={a.name} style={{ position: "relative", background: T.card, border: `1px solid ${vaultOpen ? T.mint : T.line}`, borderRadius: 18, padding: "18px 14px", textAlign: "center", overflow: "hidden" }}>
                    <div style={{ fontSize: 34, filter: vaultOpen ? "none" : "grayscale(1) opacity(.45)", transition: "filter .4s" }}>{a.emoji}</div>
                    <div style={{ marginTop: 8, fontSize: 13, fontWeight: 700, color: vaultOpen ? T.ink : T.dim }}>{a.name}</div>
                    <div style={{ marginTop: 4, fontSize: 11, fontWeight: 700, color: vaultOpen ? T.mint : T.red }}>
                      {vaultOpen ? `${earnedMins} min available` : "LOCKED"}
                    </div>
                    {/* bars overlay */}
                    {!vaultOpen && (
                      <div style={{ position: "absolute", inset: 0, display: "flex", justifyContent: "space-evenly", pointerEvents: "none" }}>
                        {[0, 1, 2, 3, 4].map((i) => (
                          <div key={i} style={{ width: 5, height: "120%", background: "rgba(20,27,46,.85)", borderLeft: `1px solid ${T.line}` }} />
                        ))}
                        <div style={{ position: "absolute", top: 8, right: 8, fontSize: 14 }}>🔒</div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
              <div style={{ marginTop: 16, padding: 14, background: T.card, borderRadius: 14, fontSize: 12.5, lineHeight: 1.55, color: T.dim, border: `1px solid ${T.line}` }}>
                {vaultOpen
                  ? "When your budget runs out, apps re-lock automatically. Unfinished bonus tasks can top you up."
                  : "Emergency unlock available once per week — costs your streak. That's the deal."}
              </div>
            </>
          )}

          {tab === "stats" && (
            <>
              <SectionLabel text="THIS WEEK" sub="Focus earned vs. scroll spent" />
              <div style={{ display: "flex", alignItems: "flex-end", gap: 10, height: 130, marginTop: 14, padding: "0 6px" }}>
                {[62, 45, 80, 30, 71, 55, earnedMins].map((v, i) => (
                  <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
                    <div style={{ width: "100%", height: Math.max(6, v), background: i === 6 ? T.gold : T.cardHi, borderRadius: 6, transition: "height .4s" }} />
                    <span style={{ fontSize: 10, color: i === 6 ? T.gold : T.dim, fontWeight: i === 6 ? 700 : 400 }}>{["S", "M", "T", "W", "T", "F", "TODAY"][i]}</span>
                  </div>
                ))}
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 20 }}>
                <Stat label="Longest streak" value="23 days" />
                <Stat label="Tasks this month" value="87" />
                <Stat label="Scroll time saved" value="14.2 hrs" />
                <Stat label="Emergency unlocks" value="1" />
              </div>
            </>
          )}
        </div>

        {/* tab bar */}
        <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, display: "flex", background: "rgba(12,17,32,.92)", backdropFilter: "blur(8px)", borderTop: `1px solid ${T.line}`, padding: "10px 0 18px" }}>
          {[
            { id: "today", label: "Today", icon: "☑" },
            { id: "vault", label: "Vault", icon: vaultOpen ? "🔓" : "🔒" },
            { id: "stats", label: "Stats", icon: "📊" },
          ].map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{ flex: 1, background: "none", border: "none", cursor: "pointer", color: tab === t.id ? T.gold : T.dim, fontSize: 12, fontWeight: tab === t.id ? 700 : 500 }}>
              <div style={{ fontSize: 18 }}>{t.icon}</div>
              {t.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function SectionLabel({ text, sub, style }) {
  return (
    <div style={{ marginBottom: 8, ...style }}>
      <div style={{ fontSize: 11, letterSpacing: ".14em", color: "#8A94B3", fontWeight: 700 }}>{text}</div>
      {sub && <div style={{ fontSize: 12, color: "#5E6885", marginTop: 2 }}>{sub}</div>}
    </div>
  );
}

function TaskRow({ t, onToggle }) {
  return (
    <div className="task-row" onClick={() => onToggle(t.id)} style={{ display: "flex", alignItems: "center", gap: 12, background: "#1D2842", border: `1px solid ${t.done ? "#4BD6A3" : "#2C3A5E"}`, borderRadius: 14, padding: "13px 14px", marginBottom: 8 }}>
      <div style={{ width: 24, height: 24, borderRadius: 8, flexShrink: 0, border: `2px solid ${t.done ? "#4BD6A3" : t.keystone ? "#FFC24B" : "#8A94B3"}`, background: t.done ? "#4BD6A3" : "transparent", display: "flex", alignItems: "center", justifyContent: "center", color: "#141B2E", fontWeight: 800, fontSize: 15, transition: "all .2s" }}>
        {t.done ? "✓" : ""}
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 14.5, fontWeight: 500, color: t.done ? "#5E6885" : "#F4EFE6", textDecoration: t.done ? "line-through" : "none" }}>{t.title}</div>
        <div style={{ fontSize: 11.5, color: "#8A94B3", marginTop: 2 }}>
          {t.keystone && <span style={{ color: "#FFC24B", fontWeight: 700 }}>KEYSTONE · </span>}
          +{t.xp} XP · +{t.mins} min scroll
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div style={{ background: "#1D2842", border: "1px solid #2C3A5E", borderRadius: 14, padding: "14px 16px" }}>
      <div style={{ fontSize: 20, fontWeight: 700, color: "#F4EFE6" }}>{value}</div>
      <div style={{ fontSize: 11, color: "#8A94B3", marginTop: 2 }}>{label}</div>
    </div>
  );
}
