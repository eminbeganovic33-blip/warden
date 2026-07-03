import React, { useState, useEffect, useRef } from "react";

/* ————— WARDEN v0.2 — earn your scroll —————
   Audit-driven rewrite. What changed vs v0.1:
   - Tasks are CRUD, not hardcoded
   - One deterministic economy formula (see ECONOMY below)
   - Daily scroll cap
   - Emergency unlock implemented (costs streak, 1/week)
   - Budget drains in a simulated scroll session → auto re-lock
   - Level derived from lifetime XP, streak reacts to events
   - Real buttons, focus states, designed empty state
   Persistence is intentionally in-memory here; the RN build
   swaps this layer for AsyncStorage/SQLite.                  */

/* ECONOMY — single source of truth.
   A task's size = honest estimate of focused work minutes.
   XP     = work × 2
   scroll = work × 0.4  (25 min of work buys 10 min of feed)
   Daily scroll cap: 60 min, no matter how many tasks.        */
const SIZES = {
  quick:    { label: "Quick",    work: 10 },
  standard: { label: "Standard", work: 25 },
  deep:     { label: "Deep",     work: 50 },
};
const xpOf = (size) => SIZES[size].work * 2;
const scrollOf = (size) => Math.round(SIZES[size].work * 0.4);
const DAILY_CAP = 60;
const XP_PER_LEVEL = 200;
const LIFETIME_XP_BASE = 1380; // carried over from "previous days" for the demo

const T = {
  bg: "#141B2E", card: "#1D2842", cardHi: "#253253",
  ink: "#F4EFE6", dim: "#8A94B3", faint: "#5E6885",
  gold: "#FFC24B", goldDeep: "#E09A1F",
  mint: "#4BD6A3", red: "#E2574C", line: "#2C3A5E",
};

const seedTasks = [
  { id: 1, title: "Ship Mertz Taggart hero section", size: "standard", keystone: true, done: false },
  { id: 2, title: "Write 3 GuessWhat reel scripts", size: "standard", keystone: true, done: false },
  { id: 3, title: "Reply to visa lawyer email", size: "quick", keystone: true, done: false },
  { id: 4, title: "30 min n8n course module", size: "standard", keystone: false, done: false },
  { id: 5, title: "Book Airbnb cleaner for Saturday", size: "quick", keystone: false, done: false },
];

const lockedApps = [
  { name: "Instagram", emoji: "📸" },
  { name: "TikTok", emoji: "🎵" },
  { name: "YouTube", emoji: "▶️" },
  { name: "X", emoji: "✖️" },
];

export default function Warden() {
  const [tasks, setTasks] = useState(seedTasks);
  const [tab, setTab] = useState("today");
  const [flash, setFlash] = useState(null);
  const [streak, setStreak] = useState(14);
  const [spent, setSpent] = useState(0);
  const [scrolling, setScrolling] = useState(false);
  const [forcedOpen, setForcedOpen] = useState(false);
  const [emergencyUsed, setEmergencyUsed] = useState(false);
  const [confirmEmergency, setConfirmEmergency] = useState(false);
  const [draft, setDraft] = useState({ title: "", size: "standard", keystone: false });
  const nextId = useRef(100);

  /* ——— derived economy ——— */
  const doneTasks = tasks.filter((t) => t.done);
  const rawEarned = doneTasks.reduce((s, t) => s + scrollOf(t.size), 0);
  const earned = Math.min(rawEarned, DAILY_CAP);
  const remaining = Math.max(0, earned - spent);
  const keystones = tasks.filter((t) => t.keystone);
  const keystonesDone = keystones.filter((t) => t.done).length;
  const vaultEarnedOpen = keystones.length > 0 && keystonesDone === keystones.length;
  const access = (vaultEarnedOpen || forcedOpen) && remaining > 0;

  const todayXP = doneTasks.reduce((s, t) => s + xpOf(t.size), 0);
  const totalXP = LIFETIME_XP_BASE + todayXP;
  const level = 1 + Math.floor(totalXP / XP_PER_LEVEL);
  const levelXP = totalXP % XP_PER_LEVEL;

  /* ——— scroll session drain (demo: 1 real second = 1 budget minute) ——— */
  useEffect(() => {
    if (!scrolling) return;
    const iv = setInterval(() => setSpent((s) => s + 1), 1000);
    return () => clearInterval(iv);
  }, [scrolling]);
  useEffect(() => {
    if (scrolling && remaining <= 0) setScrolling(false); // auto re-lock
  }, [remaining, scrolling]);

  /* ——— actions ——— */
  const toggle = (id) => {
    setTasks((ts) =>
      ts.map((t) => {
        if (t.id !== id) return t;
        if (!t.done) {
          setFlash({ mins: scrollOf(t.size), xp: xpOf(t.size), key: Date.now() });
          setTimeout(() => setFlash(null), 1400);
        }
        return { ...t, done: !t.done };
      })
    );
  };
  const removeTask = (id) => setTasks((ts) => ts.filter((t) => t.id !== id));
  const addTask = () => {
    const title = draft.title.trim();
    if (!title) return;
    setTasks((ts) => [...ts, { id: nextId.current++, title, size: draft.size, keystone: draft.keystone, done: false }]);
    setDraft({ title: "", size: "standard", keystone: false });
  };
  const emergencyUnlock = () => {
    setForcedOpen(true);
    setStreak(0);
    setEmergencyUsed(true);
    setConfirmEmergency(false);
  };

  const vaultStatusText = access
    ? "VAULT OPEN ✓"
    : vaultEarnedOpen || forcedOpen
      ? "BUDGET SPENT · RE-LOCKED"
      : `LOCKED · ${keystones.length - keystonesDone} keystone${keystones.length - keystonesDone === 1 ? "" : "s"} left`;

  return (
    <div style={{ minHeight: "100vh", background: "#0C1120", display: "flex", alignItems: "center", justifyContent: "center", padding: 24, fontFamily: "'Space Grotesk','Segoe UI',system-ui,sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;700&display=swap');
        @keyframes rise { 0%{opacity:0; transform:translateY(8px) scale(.9)} 15%{opacity:1; transform:translateY(0) scale(1)} 80%{opacity:1} 100%{opacity:0; transform:translateY(-18px)} }
        @keyframes pulseGold { 0%,100%{box-shadow:0 0 0 0 rgba(255,194,75,0)} 50%{box-shadow:0 0 24px 2px rgba(255,194,75,.35)} }
        button { font-family: inherit; cursor: pointer; }
        button:focus-visible, input:focus-visible { outline: 2px solid ${T.gold}; outline-offset: 2px; border-radius: 8px; }
        .task-row:hover { background: ${T.cardHi} !important; }
        .task-row:hover .del { opacity: 1; }
        @media (prefers-reduced-motion: reduce) { * { animation: none !important; transition: none !important; } }
      `}</style>

      <div style={{ width: 375, height: 760, background: T.bg, borderRadius: 40, border: `1px solid ${T.line}`, boxShadow: "0 30px 80px rgba(0,0,0,.6)", overflow: "hidden", display: "flex", flexDirection: "column", position: "relative" }}>

        {/* header */}
        <div style={{ padding: "26px 22px 12px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <div style={{ fontSize: 12, letterSpacing: "0.18em", color: T.dim, fontWeight: 500 }}>WARDEN</div>
              <div style={{ fontSize: 24, fontWeight: 700, color: T.ink, marginTop: 2 }}>Friday, Jul 3</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 22, fontWeight: 700, color: streak > 0 ? T.gold : T.faint }}>{streak > 0 ? `🔥 ${streak}` : "— 0"}</div>
              <div style={{ fontSize: 11, color: T.dim }}>day streak</div>
            </div>
          </div>

          <div style={{ marginTop: 14 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: T.dim, marginBottom: 5 }}>
              <span>LEVEL {level} · WARDEN OF FOCUS</span>
              <span style={{ color: T.gold, fontWeight: 700 }}>{levelXP} / {XP_PER_LEVEL} XP</span>
            </div>
            <div style={{ height: 8, background: T.card, borderRadius: 99 }}>
              <div style={{ height: "100%", width: `${(levelXP / XP_PER_LEVEL) * 100}%`, borderRadius: 99, background: `linear-gradient(90deg, ${T.goldDeep}, ${T.gold})`, transition: "width .5s cubic-bezier(.2,.9,.3,1)" }} />
            </div>
          </div>
        </div>

        {/* budget strip */}
        <div style={{ margin: "2px 22px 0", padding: "12px 16px", background: access ? "rgba(75,214,163,.1)" : T.card, border: `1px solid ${access ? T.mint : T.line}`, borderRadius: 16, display: "flex", justifyContent: "space-between", alignItems: "center", animation: flash ? "pulseGold 1.2s ease" : "none" }}>
          <div>
            <div style={{ fontSize: 11, color: T.dim, letterSpacing: ".08em" }}>
              SCROLL BUDGET {rawEarned > DAILY_CAP ? `(CAPPED AT ${DAILY_CAP})` : ""}
            </div>
            <div style={{ fontSize: 26, fontWeight: 700, color: remaining ? T.gold : T.dim }}>
              {remaining} min <span style={{ fontSize: 13, color: T.faint, fontWeight: 500 }}>of {earned} earned</span>
            </div>
          </div>
          <div style={{ fontSize: 11.5, color: access ? T.mint : T.red, fontWeight: 700, textAlign: "right", maxWidth: 120 }}>
            {vaultStatusText}
          </div>
        </div>

        {flash && (
          <div key={flash.key} style={{ position: "absolute", top: 188, left: 0, right: 0, textAlign: "center", pointerEvents: "none", animation: "rise 1.4s ease forwards", zIndex: 5 }}>
            <span style={{ background: T.gold, color: "#20180A", fontWeight: 700, fontSize: 14, padding: "6px 14px", borderRadius: 99 }}>
              +{flash.xp} XP · +{flash.mins} min scroll
            </span>
          </div>
        )}

        {/* content */}
        <div style={{ flex: 1, overflowY: "auto", padding: "14px 22px 90px" }}>
          {tab === "today" && (
            <>
              {tasks.length === 0 ? (
                <div style={{ textAlign: "center", padding: "48px 20px", color: T.dim }}>
                  <div style={{ fontSize: 40 }}>🗝️</div>
                  <div style={{ fontWeight: 700, color: T.ink, marginTop: 10, fontSize: 16 }}>No tasks yet</div>
                  <div style={{ fontSize: 13, marginTop: 6, lineHeight: 1.5 }}>Add 2–3 keystone tasks below.<br />They're what opens the vault today.</div>
                </div>
              ) : (
                <>
                  <SectionLabel text={`KEYSTONE TASKS · ${keystonesDone}/${keystones.length}`} sub="These open the vault" />
                  {keystones.map((t) => <TaskRow key={t.id} t={t} onToggle={toggle} onRemove={removeTask} />)}
                  {tasks.some((t) => !t.keystone) && (
                    <>
                      <SectionLabel text="BONUS TASKS" sub="Extra scroll minutes" style={{ marginTop: 18 }} />
                      {tasks.filter((t) => !t.keystone).map((t) => <TaskRow key={t.id} t={t} onToggle={toggle} onRemove={removeTask} />)}
                    </>
                  )}
                </>
              )}

              {/* add task */}
              <div style={{ marginTop: 18, background: T.card, border: `1px dashed ${T.line}`, borderRadius: 16, padding: 14 }}>
                <input
                  value={draft.title}
                  onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                  onKeyDown={(e) => e.key === "Enter" && addTask()}
                  placeholder="New task…"
                  style={{ width: "100%", boxSizing: "border-box", background: T.bg, border: `1px solid ${T.line}`, borderRadius: 10, padding: "10px 12px", color: T.ink, fontSize: 14, fontFamily: "inherit" }}
                />
                <div style={{ display: "flex", gap: 6, marginTop: 10, flexWrap: "wrap" }}>
                  {Object.entries(SIZES).map(([key, s]) => (
                    <Chip key={key} active={draft.size === key} onClick={() => setDraft({ ...draft, size: key })}>
                      {s.label} · +{xpOf(key)}xp +{scrollOf(key)}m
                    </Chip>
                  ))}
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 10 }}>
                  <Chip active={draft.keystone} activeColor={T.gold} onClick={() => setDraft({ ...draft, keystone: !draft.keystone })}>
                    🗝️ Keystone
                  </Chip>
                  <button onClick={addTask} disabled={!draft.title.trim()} style={{ background: draft.title.trim() ? T.gold : T.cardHi, color: draft.title.trim() ? "#20180A" : T.faint, border: "none", borderRadius: 10, padding: "9px 18px", fontWeight: 700, fontSize: 13 }}>
                    Add task
                  </button>
                </div>
              </div>
            </>
          )}

          {tab === "vault" && (
            <>
              <SectionLabel
                text="THE VAULT"
                sub={access ? "Open — your budget is ticking" : vaultEarnedOpen || forcedOpen ? "Budget spent. Finish bonus tasks to top up." : "Locked until keystone tasks are complete"}
              />
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 10 }}>
                {lockedApps.map((a) => (
                  <div key={a.name} style={{ position: "relative", background: T.card, border: `1px solid ${access ? T.mint : T.line}`, borderRadius: 18, padding: "18px 14px", textAlign: "center", overflow: "hidden" }}>
                    <div style={{ fontSize: 34, filter: access ? "none" : "grayscale(1) opacity(.45)", transition: "filter .4s" }}>{a.emoji}</div>
                    <div style={{ marginTop: 8, fontSize: 13, fontWeight: 700, color: access ? T.ink : T.dim }}>{a.name}</div>
                    <div style={{ marginTop: 4, fontSize: 11, fontWeight: 700, color: access ? T.mint : T.red }}>
                      {access ? `${remaining} min left` : "LOCKED"}
                    </div>
                    {!access && (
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

              {/* scroll session */}
              {access && (
                <button onClick={() => setScrolling(!scrolling)} style={{ width: "100%", marginTop: 14, padding: "13px 0", borderRadius: 14, border: "none", fontWeight: 700, fontSize: 14, background: scrolling ? T.red : T.mint, color: "#10251C" }}>
                  {scrolling ? `■ Stop scrolling (${remaining} min left)` : "▶ Start scroll session"}
                </button>
              )}
              {scrolling && (
                <div style={{ marginTop: 8, fontSize: 11, color: T.faint, textAlign: "center" }}>
                  demo speed: 1 second = 1 budget minute · re-locks at zero
                </div>
              )}

              {/* emergency unlock */}
              {!access && !vaultEarnedOpen && !forcedOpen && (
                <div style={{ marginTop: 14 }}>
                  {!confirmEmergency ? (
                    <button onClick={() => !emergencyUsed && setConfirmEmergency(true)} disabled={emergencyUsed} style={{ width: "100%", padding: "12px 0", borderRadius: 14, border: `1px solid ${emergencyUsed ? T.line : T.red}`, background: "transparent", color: emergencyUsed ? T.faint : T.red, fontWeight: 700, fontSize: 13 }}>
                      {emergencyUsed ? "Emergency unlock used this week" : "Emergency unlock"}
                    </button>
                  ) : (
                    <div style={{ background: "rgba(226,87,76,.08)", border: `1px solid ${T.red}`, borderRadius: 14, padding: 14 }}>
                      <div style={{ fontSize: 13, fontWeight: 700, color: T.ink }}>This ends your {streak}-day streak.</div>
                      <div style={{ fontSize: 12, color: T.dim, marginTop: 4, lineHeight: 1.5 }}>You get one of these per week. The vault opens with whatever budget you've earned so far.</div>
                      <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
                        <button onClick={emergencyUnlock} style={{ flex: 1, padding: "10px 0", borderRadius: 10, border: "none", background: T.red, color: "#fff", fontWeight: 700, fontSize: 13 }}>Break the streak</button>
                        <button onClick={() => setConfirmEmergency(false)} style={{ flex: 1, padding: "10px 0", borderRadius: 10, border: `1px solid ${T.line}`, background: "transparent", color: T.ink, fontWeight: 700, fontSize: 13 }}>Keep it</button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div style={{ marginTop: 14, padding: 14, background: T.card, borderRadius: 14, fontSize: 12.5, lineHeight: 1.55, color: T.dim, border: `1px solid ${T.line}` }}>
                The deal: {SIZES.standard.work} min of real work buys {scrollOf("standard")} min of feed. Daily cap {DAILY_CAP} min. Budget empty → apps re-lock, no exceptions except the one you just read about.
              </div>
            </>
          )}

          {tab === "stats" && (
            <>
              <SectionLabel text="THIS WEEK" sub="Scroll minutes earned per day (sample data + live today)" />
              <div style={{ display: "flex", alignItems: "flex-end", gap: 10, height: 130, marginTop: 14, padding: "0 6px" }}>
                {[42, 35, 60, 20, 51, 45, earned].map((v, i) => (
                  <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
                    <div style={{ width: "100%", height: Math.max(6, v * 1.8), background: i === 6 ? T.gold : T.cardHi, borderRadius: 6, transition: "height .4s" }} />
                    <span style={{ fontSize: 10, color: i === 6 ? T.gold : T.dim, fontWeight: i === 6 ? 700 : 400 }}>{["S", "M", "T", "W", "T", "F", "NOW"][i]}</span>
                  </div>
                ))}
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 20 }}>
                <Stat label="Current streak" value={`${streak} days`} />
                <Stat label="XP today" value={`+${todayXP}`} />
                <Stat label="Scroll spent today" value={`${spent} min`} />
                <Stat label="Emergency unlocks" value={emergencyUsed ? "1 of 1" : "0 of 1"} />
              </div>
            </>
          )}
        </div>

        {/* tab bar */}
        <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, display: "flex", background: "rgba(12,17,32,.92)", backdropFilter: "blur(8px)", borderTop: `1px solid ${T.line}`, padding: "10px 0 18px" }}>
          {[
            { id: "today", label: "Today", icon: "☑" },
            { id: "vault", label: "Vault", icon: access ? "🔓" : "🔒" },
            { id: "stats", label: "Stats", icon: "📊" },
          ].map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{ flex: 1, background: "none", border: "none", color: tab === t.id ? T.gold : T.dim, fontSize: 12, fontWeight: tab === t.id ? 700 : 500 }}>
              <div style={{ fontSize: 18 }}>{t.icon}</div>
              {t.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ——— pieces ——— */

function SectionLabel({ text, sub, style }) {
  return (
    <div style={{ marginBottom: 8, ...style }}>
      <div style={{ fontSize: 11, letterSpacing: ".14em", color: T.dim, fontWeight: 700 }}>{text}</div>
      {sub && <div style={{ fontSize: 12, color: T.faint, marginTop: 2 }}>{sub}</div>}
    </div>
  );
}

function TaskRow({ t, onToggle, onRemove }) {
  return (
    <div className="task-row" style={{ display: "flex", alignItems: "center", gap: 10, background: T.card, border: `1px solid ${t.done ? T.mint : T.line}`, borderRadius: 14, padding: "11px 12px", marginBottom: 8, transition: "background .15s ease" }}>
      <button onClick={() => onToggle(t.id)} aria-label={t.done ? `Mark ${t.title} not done` : `Mark ${t.title} done`} style={{ width: 24, height: 24, borderRadius: 8, flexShrink: 0, border: `2px solid ${t.done ? T.mint : t.keystone ? T.gold : T.dim}`, background: t.done ? T.mint : "transparent", color: T.bg, fontWeight: 800, fontSize: 14, padding: 0, transition: "all .2s" }}>
        {t.done ? "✓" : ""}
      </button>
      <button onClick={() => onToggle(t.id)} style={{ flex: 1, background: "none", border: "none", textAlign: "left", padding: 0 }}>
        <div style={{ fontSize: 14.5, fontWeight: 500, color: t.done ? T.faint : T.ink, textDecoration: t.done ? "line-through" : "none" }}>{t.title}</div>
        <div style={{ fontSize: 11.5, color: T.dim, marginTop: 2 }}>
          {t.keystone && <span style={{ color: T.gold, fontWeight: 700 }}>KEYSTONE · </span>}
          {SIZES[t.size].label} · +{xpOf(t.size)} XP · +{scrollOf(t.size)} min
        </div>
      </button>
      <button className="del" onClick={() => onRemove(t.id)} aria-label={`Delete ${t.title}`} style={{ opacity: 0, transition: "opacity .15s", background: "none", border: "none", color: T.faint, fontSize: 16, padding: "2px 4px" }}>
        ✕
      </button>
    </div>
  );
}

function Chip({ active, activeColor = "#4BD6A3", onClick, children }) {
  return (
    <button onClick={onClick} style={{ background: active ? activeColor : "transparent", color: active ? "#141B2E" : T.dim, border: `1px solid ${active ? activeColor : T.line}`, borderRadius: 99, padding: "6px 11px", fontSize: 11.5, fontWeight: 700, transition: "all .15s" }}>
      {children}
    </button>
  );
}

function Stat({ label, value }) {
  return (
    <div style={{ background: T.card, border: `1px solid ${T.line}`, borderRadius: 14, padding: "14px 16px" }}>
      <div style={{ fontSize: 20, fontWeight: 700, color: T.ink }}>{value}</div>
      <div style={{ fontSize: 11, color: T.dim, marginTop: 2 }}>{label}</div>
    </div>
  );
}
