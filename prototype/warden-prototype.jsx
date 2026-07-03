import React, { useState, useEffect, useRef } from "react";
import {
  Flame, Lock, Unlock, Check, Plus, X, KeyRound, ListChecks, BarChart3,
  User, ShieldCheck, Download, Trash2, Instagram, Youtube, Twitter,
  Music2, Bell, Play, Square, ChevronRight, AlertTriangle,
} from "lucide-react";

/* ————— WARDEN v0.3.1 — earn your scroll —————
   v0.2 → v0.3:
   - Emoji removed; lucide icon system throughout
   - Three-step onboarding (value prop → identity + app picks → the deal)
   - Profile tab: settings (blocked apps, daily cap, reminder) and
     privacy controls (local-only statement, JSON export, full erase)
   - Same v0.2 economy engine underneath
   v0.3.1: settings rebuilt on native patterns — switch rows for
   locked apps, segmented control for the cap, unified icon tiles.
   Persistence is in-memory by design; the RN build swaps this layer
   for encrypted AsyncStorage/SQLite. Privacy principles: README.     */

const SIZES = {
  quick: { label: "Quick", work: 10 },
  standard: { label: "Standard", work: 25 },
  deep: { label: "Deep", work: 50 },
};
const xpOf = (s) => SIZES[s].work * 2;
const scrollOf = (s) => Math.round(SIZES[s].work * 0.4);
const XP_PER_LEVEL = 200;
const LIFETIME_XP_BASE = 1380;
const CAP_OPTIONS = [30, 60, 90];

const T = {
  bg: "#141B2E", card: "#1D2842", cardHi: "#253253",
  ink: "#F4EFE6", dim: "#8A94B3", faint: "#5E6885",
  gold: "#FFC24B", goldDeep: "#E09A1F",
  mint: "#4BD6A3", red: "#E2574C", line: "#2C3A5E",
};

const APP_CATALOG = [
  { id: "instagram", name: "Instagram", Icon: Instagram },
  { id: "tiktok", name: "TikTok", Icon: Music2 },
  { id: "youtube", name: "YouTube", Icon: Youtube },
  { id: "x", name: "X", Icon: Twitter },
];

const seedTasks = [
  { id: 1, title: "Ship Mertz Taggart hero section", size: "standard", keystone: true, done: false },
  { id: 2, title: "Write 3 GuessWhat reel scripts", size: "standard", keystone: true, done: false },
  { id: 3, title: "Reply to visa lawyer email", size: "quick", keystone: true, done: false },
  { id: 4, title: "30 min n8n course module", size: "standard", keystone: false, done: false },
  { id: 5, title: "Book Airbnb cleaner for Saturday", size: "quick", keystone: false, done: false },
];

const freshState = () => ({
  user: { name: "" },
  blocked: ["instagram", "tiktok", "youtube", "x"],
  dailyCap: 60,
  reminder: true,
  tasks: seedTasks.map((t) => ({ ...t })),
  streak: 14,
  spent: 0,
  emergencyUsed: false,
});

/* ——— keyhole mark (the signature) ——— */
function Mark({ size = 64, color = T.gold }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <rect x="4" y="4" width="56" height="56" rx="16" stroke={color} strokeWidth="3" />
      <circle cx="32" cy="26" r="7" fill={color} />
      <path d="M32 30 L26.5 46 H37.5 Z" fill={color} />
    </svg>
  );
}

export default function Warden() {
  const [screen, setScreen] = useState("welcome"); // welcome | main
  const [step, setStep] = useState(0);
  const [S, setS] = useState(freshState());
  const [tab, setTab] = useState("today");
  const [flash, setFlash] = useState(null);
  const [scrolling, setScrolling] = useState(false);
  const [forcedOpen, setForcedOpen] = useState(false);
  const [confirmEmergency, setConfirmEmergency] = useState(false);
  const [confirmErase, setConfirmErase] = useState(false);
  const [draft, setDraft] = useState({ title: "", size: "standard", keystone: false });
  const nextId = useRef(100);

  /* ——— derived economy ——— */
  const doneTasks = S.tasks.filter((t) => t.done);
  const rawEarned = doneTasks.reduce((s, t) => s + scrollOf(t.size), 0);
  const earned = Math.min(rawEarned, S.dailyCap);
  const remaining = Math.max(0, earned - S.spent);
  const keystones = S.tasks.filter((t) => t.keystone);
  const keystonesDone = keystones.filter((t) => t.done).length;
  const vaultEarnedOpen = keystones.length > 0 && keystonesDone === keystones.length;
  const access = (vaultEarnedOpen || forcedOpen) && remaining > 0;
  const todayXP = doneTasks.reduce((s, t) => s + xpOf(t.size), 0);
  const totalXP = LIFETIME_XP_BASE + todayXP;
  const level = 1 + Math.floor(totalXP / XP_PER_LEVEL);
  const levelXP = totalXP % XP_PER_LEVEL;
  const blockedApps = APP_CATALOG.filter((a) => S.blocked.includes(a.id));

  /* ——— scroll drain (demo: 1s = 1 budget minute) ——— */
  useEffect(() => {
    if (!scrolling) return;
    const iv = setInterval(() => setS((p) => ({ ...p, spent: p.spent + 1 })), 1000);
    return () => clearInterval(iv);
  }, [scrolling]);
  useEffect(() => {
    if (scrolling && remaining <= 0) setScrolling(false);
  }, [remaining, scrolling]);

  /* ——— actions ——— */
  const patch = (p) => setS((prev) => ({ ...prev, ...p }));
  const toggle = (id) =>
    setS((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => {
        if (t.id !== id) return t;
        if (!t.done) {
          setFlash({ mins: scrollOf(t.size), xp: xpOf(t.size), key: Date.now() });
          setTimeout(() => setFlash(null), 1400);
        }
        return { ...t, done: !t.done };
      }),
    }));
  const removeTask = (id) => patch({ tasks: S.tasks.filter((t) => t.id !== id) });
  const addTask = () => {
    const title = draft.title.trim();
    if (!title) return;
    patch({ tasks: [...S.tasks, { id: nextId.current++, title, size: draft.size, keystone: draft.keystone, done: false }] });
    setDraft({ title: "", size: "standard", keystone: false });
  };
  const toggleBlocked = (id) =>
    patch({ blocked: S.blocked.includes(id) ? S.blocked.filter((b) => b !== id) : [...S.blocked, id] });
  const emergencyUnlock = () => {
    setForcedOpen(true);
    setConfirmEmergency(false);
    patch({ streak: 0, emergencyUsed: true });
  };
  const exportData = () => {
    const payload = { app: "warden", version: "0.3", exportedAt: new Date().toISOString(), ...S };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "warden-export.json";
    a.click();
    URL.revokeObjectURL(url);
  };
  const eraseAll = () => {
    setS(freshState());
    setForcedOpen(false);
    setScrolling(false);
    setConfirmErase(false);
    setTab("today");
    setStep(0);
    setScreen("welcome");
  };

  const shell = {
    width: 375, height: 760, background: T.bg, borderRadius: 40,
    border: `1px solid ${T.line}`, boxShadow: "0 30px 80px rgba(0,0,0,.6)",
    overflow: "hidden", display: "flex", flexDirection: "column", position: "relative",
  };

  return (
    <div style={{ minHeight: "100vh", background: "#0C1120", display: "flex", alignItems: "center", justifyContent: "center", padding: 24, fontFamily: "'Space Grotesk','Segoe UI',system-ui,sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;700&display=swap');
        @keyframes rise { 0%{opacity:0; transform:translateY(8px) scale(.9)} 15%{opacity:1; transform:translateY(0) scale(1)} 80%{opacity:1} 100%{opacity:0; transform:translateY(-18px)} }
        @keyframes pulseGold { 0%,100%{box-shadow:0 0 0 0 rgba(255,194,75,0)} 50%{box-shadow:0 0 24px 2px rgba(255,194,75,.35)} }
        @keyframes fadeUp { from{opacity:0; transform:translateY(12px)} to{opacity:1; transform:translateY(0)} }
        button { font-family: inherit; cursor: pointer; }
        button:focus-visible, input:focus-visible { outline: 2px solid ${T.gold}; outline-offset: 2px; border-radius: 8px; }
        .task-row:hover { background: ${T.cardHi} !important; }
        .task-row:hover .del { opacity: 1; }
        .settings-row:hover { background: ${T.cardHi}; }
        .phone-scroll { scrollbar-width: none; }
        .phone-scroll::-webkit-scrollbar { display: none; }
        @media (prefers-reduced-motion: reduce) { * { animation: none !important; transition: none !important; } }
      `}</style>

      {/* ————— WELCOME / ONBOARDING ————— */}
      {screen === "welcome" && (
        <div style={shell}>
          {step === 0 && (
            <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", padding: 32, textAlign: "center", animation: "fadeUp .5s ease" }}>
              <Mark size={84} />
              <div style={{ marginTop: 22, fontSize: 13, letterSpacing: "0.28em", color: T.dim, fontWeight: 700 }}>WARDEN</div>
              <h1 style={{ margin: "10px 0 0", fontSize: 34, fontWeight: 700, color: T.ink, lineHeight: 1.15 }}>Earn your scroll.</h1>
              <p style={{ margin: "14px 0 0", fontSize: 14.5, color: T.dim, lineHeight: 1.6, maxWidth: 260 }}>
                A todo tracker that keeps your feeds locked until the real work is done.
              </p>
            </div>
          )}

          {step === 1 && (
            <div style={{ flex: 1, padding: "48px 28px 0", animation: "fadeUp .4s ease" }}>
              <h2 style={{ margin: 0, fontSize: 24, fontWeight: 700, color: T.ink }}>Who's the warden?</h2>
              <input
                value={S.user.name}
                onChange={(e) => patch({ user: { name: e.target.value } })}
                placeholder="Your name"
                style={{ width: "100%", boxSizing: "border-box", marginTop: 14, background: T.card, border: `1px solid ${T.line}`, borderRadius: 12, padding: "13px 14px", color: T.ink, fontSize: 15, fontFamily: "inherit" }}
              />
              <h2 style={{ margin: "30px 0 4px", fontSize: 24, fontWeight: 700, color: T.ink }}>What gets locked?</h2>
              <p style={{ margin: 0, fontSize: 13, color: T.dim }}>You can change this later in Profile.</p>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 14 }}>
                {APP_CATALOG.map(({ id, name, Icon }) => {
                  const on = S.blocked.includes(id);
                  return (
                    <button key={id} onClick={() => toggleBlocked(id)} style={{ display: "flex", alignItems: "center", gap: 10, background: on ? "rgba(255,194,75,.08)" : T.card, border: `1px solid ${on ? T.gold : T.line}`, borderRadius: 14, padding: "13px 14px", color: on ? T.ink : T.dim, fontSize: 14, fontWeight: 600 }}>
                      <Icon size={18} color={on ? T.gold : T.dim} />
                      {name}
                      {on && <Check size={15} color={T.gold} style={{ marginLeft: "auto" }} />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 2 && (
            <div style={{ flex: 1, padding: "48px 28px 0", animation: "fadeUp .4s ease" }}>
              <h2 style={{ margin: 0, fontSize: 24, fontWeight: 700, color: T.ink }}>The deal</h2>
              <div style={{ marginTop: 18, display: "flex", flexDirection: "column", gap: 12 }}>
                <DealRow Icon={KeyRound} title="Keystones open the vault" body="Mark 2–3 tasks as keystones each morning. Nothing unlocks until all of them are done." />
                <DealRow Icon={Flame} title="Work buys feed time" body={`Every finished task earns scroll minutes — 25 min of work buys ${scrollOf("standard")} min of feed. Daily cap: ${S.dailyCap} min.`} />
                <DealRow Icon={Lock} title="Empty budget, locked apps" body="Your budget drains while you scroll. At zero, apps re-lock. One emergency unlock per week — it costs your streak." />
                <DealRow Icon={ShieldCheck} title="Your data stays yours" body="Everything lives on this device. No account, no cloud, no analytics. Export or erase it anytime." />
              </div>
            </div>
          )}

          {/* onboarding footer */}
          <div style={{ padding: "0 28px 34px" }}>
            <div style={{ display: "flex", gap: 6, justifyContent: "center", marginBottom: 16 }}>
              {[0, 1, 2].map((i) => (
                <div key={i} style={{ width: i === step ? 22 : 8, height: 8, borderRadius: 99, background: i === step ? T.gold : T.line, transition: "width .25s" }} />
              ))}
            </div>
            <button
              onClick={() => (step < 2 ? setStep(step + 1) : setScreen("main"))}
              disabled={step === 1 && !S.user.name.trim()}
              style={{ width: "100%", padding: "15px 0", borderRadius: 14, border: "none", fontWeight: 700, fontSize: 15, background: step === 1 && !S.user.name.trim() ? T.cardHi : T.gold, color: step === 1 && !S.user.name.trim() ? T.faint : "#20180A" }}
            >
              {step === 0 ? "Get started" : step === 1 ? "Continue" : "Accept the deal"}
            </button>
            {step > 0 && (
              <button onClick={() => setStep(step - 1)} style={{ width: "100%", marginTop: 8, padding: "10px 0", borderRadius: 12, border: "none", background: "transparent", color: T.dim, fontSize: 13, fontWeight: 600 }}>
                Back
              </button>
            )}
          </div>
        </div>
      )}

      {/* ————— MAIN APP ————— */}
      {screen === "main" && (
        <div style={shell}>
          <div style={{ padding: "26px 22px 12px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ fontSize: 12, letterSpacing: "0.18em", color: T.dim, fontWeight: 500 }}>WARDEN</div>
                <div style={{ fontSize: 24, fontWeight: 700, color: T.ink, marginTop: 2 }}>Friday, Jul 3</div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 5 }}>
                  <Flame size={18} color={S.streak > 0 ? T.gold : T.faint} fill={S.streak > 0 ? T.gold : "none"} />
                  <span style={{ fontSize: 21, fontWeight: 700, color: S.streak > 0 ? T.gold : T.faint, lineHeight: 1 }}>{S.streak}</span>
                </div>
                <div style={{ fontSize: 10, color: T.dim, marginTop: 2 }}>day streak</div>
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

          <div style={{ margin: "2px 22px 0", padding: "12px 16px", background: access ? "rgba(75,214,163,.1)" : T.card, border: `1px solid ${access ? T.mint : T.line}`, borderRadius: 16, display: "flex", justifyContent: "space-between", alignItems: "center", animation: flash ? "pulseGold 1.2s ease" : "none" }}>
            <div>
              <div style={{ fontSize: 11, color: T.dim, letterSpacing: ".08em" }}>
                SCROLL BUDGET {rawEarned > S.dailyCap ? `(CAPPED AT ${S.dailyCap})` : ""}
              </div>
              <div style={{ fontSize: 26, fontWeight: 700, color: remaining ? T.gold : T.dim }}>
                {remaining} min <span style={{ fontSize: 13, color: T.faint, fontWeight: 500 }}>of {earned} earned</span>
              </div>
            </div>
            <div style={{ fontSize: 11.5, color: access ? T.mint : T.red, fontWeight: 700, textAlign: "right", maxWidth: 120 }}>
              {access ? "VAULT OPEN" : vaultEarnedOpen || forcedOpen ? "BUDGET SPENT · RE-LOCKED" : `LOCKED · ${keystones.length - keystonesDone} KEYSTONE${keystones.length - keystonesDone === 1 ? "" : "S"} LEFT`}
            </div>
          </div>

          {flash && (
            <div key={flash.key} style={{ position: "absolute", top: 188, left: 0, right: 0, textAlign: "center", pointerEvents: "none", animation: "rise 1.4s ease forwards", zIndex: 5 }}>
              <span style={{ background: T.gold, color: "#20180A", fontWeight: 700, fontSize: 14, padding: "6px 14px", borderRadius: 99 }}>
                +{flash.xp} XP · +{flash.mins} min scroll
              </span>
            </div>
          )}

          <div className="phone-scroll" style={{ flex: 1, overflowY: "auto", padding: "14px 22px 92px" }}>
            {tab === "today" && (
              <>
                {S.tasks.length === 0 ? (
                  <div style={{ textAlign: "center", padding: "44px 20px", color: T.dim }}>
                    <KeyRound size={36} color={T.faint} />
                    <div style={{ fontWeight: 700, color: T.ink, marginTop: 12, fontSize: 16 }}>No tasks yet</div>
                    <div style={{ fontSize: 13, marginTop: 6, lineHeight: 1.5 }}>Add 2–3 keystone tasks below.<br />They're what opens the vault today.</div>
                  </div>
                ) : (
                  <>
                    <SectionLabel text={`KEYSTONE TASKS · ${keystonesDone}/${keystones.length}`} sub="These open the vault" />
                    {keystones.map((t) => <TaskRow key={t.id} t={t} onToggle={toggle} onRemove={removeTask} />)}
                    {S.tasks.some((t) => !t.keystone) && (
                      <>
                        <SectionLabel text="BONUS TASKS" sub="Extra scroll minutes" style={{ marginTop: 18 }} />
                        {S.tasks.filter((t) => !t.keystone).map((t) => <TaskRow key={t.id} t={t} onToggle={toggle} onRemove={removeTask} />)}
                      </>
                    )}
                  </>
                )}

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
                      <KeyRound size={12} style={{ marginRight: 4, verticalAlign: -1 }} />Keystone
                    </Chip>
                    <button onClick={addTask} disabled={!draft.title.trim()} style={{ display: "flex", alignItems: "center", gap: 6, background: draft.title.trim() ? T.gold : T.cardHi, color: draft.title.trim() ? "#20180A" : T.faint, border: "none", borderRadius: 10, padding: "9px 16px", fontWeight: 700, fontSize: 13 }}>
                      <Plus size={15} /> Add task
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
                  {blockedApps.map(({ id, name, Icon }) => (
                    <div key={id} style={{ position: "relative", background: T.card, border: `1px solid ${access ? T.mint : T.line}`, borderRadius: 18, padding: "18px 14px", textAlign: "center", overflow: "hidden" }}>
                      <Icon size={30} color={access ? T.ink : T.faint} style={{ opacity: access ? 1 : 0.5, transition: "opacity .4s" }} />
                      <div style={{ marginTop: 8, fontSize: 13, fontWeight: 700, color: access ? T.ink : T.dim }}>{name}</div>
                      <div style={{ marginTop: 4, fontSize: 11, fontWeight: 700, color: access ? T.mint : T.red }}>
                        {access ? `${remaining} MIN LEFT` : "LOCKED"}
                      </div>
                      {!access && (
                        <div style={{ position: "absolute", inset: 0, display: "flex", justifyContent: "space-evenly", pointerEvents: "none" }}>
                          {[0, 1, 2, 3, 4].map((i) => (
                            <div key={i} style={{ width: 5, height: "120%", background: "rgba(20,27,46,.85)", borderLeft: `1px solid ${T.line}` }} />
                          ))}
                          <Lock size={14} color={T.red} style={{ position: "absolute", top: 9, right: 9 }} />
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {access && (
                  <button onClick={() => setScrolling(!scrolling)} style={{ width: "100%", marginTop: 14, padding: "13px 0", borderRadius: 14, border: "none", fontWeight: 700, fontSize: 14, background: scrolling ? T.red : T.mint, color: "#10251C", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
                    {scrolling ? <><Square size={14} fill="#10251C" /> Stop scrolling ({remaining} min left)</> : <><Play size={14} fill="#10251C" /> Start scroll session</>}
                  </button>
                )}
                {scrolling && (
                  <div style={{ marginTop: 8, fontSize: 11, color: T.faint, textAlign: "center" }}>
                    demo speed: 1 second = 1 budget minute · re-locks at zero
                  </div>
                )}

                {!access && !vaultEarnedOpen && !forcedOpen && (
                  <div style={{ marginTop: 14 }}>
                    {!confirmEmergency ? (
                      <button onClick={() => !S.emergencyUsed && setConfirmEmergency(true)} disabled={S.emergencyUsed} style={{ width: "100%", padding: "12px 0", borderRadius: 14, border: `1px solid ${S.emergencyUsed ? T.line : T.red}`, background: "transparent", color: S.emergencyUsed ? T.faint : T.red, fontWeight: 700, fontSize: 13, display: "flex", alignItems: "center", justifyContent: "center", gap: 7 }}>
                        <AlertTriangle size={14} />
                        {S.emergencyUsed ? "Emergency unlock used this week" : "Emergency unlock"}
                      </button>
                    ) : (
                      <div style={{ background: "rgba(226,87,76,.08)", border: `1px solid ${T.red}`, borderRadius: 14, padding: 14 }}>
                        <div style={{ fontSize: 13, fontWeight: 700, color: T.ink }}>This ends your {S.streak}-day streak.</div>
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
                  The deal: {SIZES.standard.work} min of real work buys {scrollOf("standard")} min of feed. Daily cap {S.dailyCap} min. Budget empty means apps re-lock — no exceptions except the one above.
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
                  <Stat label="Current streak" value={`${S.streak} days`} />
                  <Stat label="XP today" value={`+${todayXP}`} />
                  <Stat label="Scroll spent today" value={`${S.spent} min`} />
                  <Stat label="Emergency unlocks" value={S.emergencyUsed ? "1 of 1" : "0 of 1"} />
                </div>
              </>
            )}

            {tab === "profile" && (
              <>
                {/* identity */}
                <div style={{ display: "flex", alignItems: "center", gap: 14, background: T.card, border: `1px solid ${T.line}`, borderRadius: 18, padding: 16 }}>
                  <div style={{ width: 52, height: 52, borderRadius: 16, background: `linear-gradient(135deg, ${T.goldDeep}, ${T.gold})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, fontWeight: 700, color: "#20180A", flexShrink: 0 }}>
                    {(S.user.name || "W").trim().charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div style={{ fontSize: 17, fontWeight: 700, color: T.ink }}>{S.user.name || "Warden"}</div>
                    <div style={{ fontSize: 12, color: T.dim, marginTop: 2 }}>Level {level} · {totalXP.toLocaleString()} lifetime XP</div>
                  </div>
                </div>

                {/* settings */}
                <SectionLabel text="SETTINGS" style={{ marginTop: 20 }} />
                <div style={{ background: T.card, border: `1px solid ${T.line}`, borderRadius: 16, overflow: "hidden" }}>
                  <div style={{ padding: "6px 0 8px", borderBottom: `1px solid ${T.line}` }}>
                    <div style={{ padding: "8px 16px 4px", fontSize: 13.5, fontWeight: 600, color: T.ink }}>
                      Locked apps <span style={{ color: T.faint, fontWeight: 500 }}>· {S.blocked.length} of {APP_CATALOG.length}</span>
                    </div>
                    {APP_CATALOG.map(({ id, name, Icon }) => {
                      const on = S.blocked.includes(id);
                      return (
                        <div key={id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "8px 16px", minHeight: 30 }}>
                          <span style={{ width: 30, height: 30, borderRadius: 9, background: on ? "rgba(255,194,75,.14)" : T.cardHi, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, transition: "background .2s" }}>
                            <Icon size={15} color={on ? T.gold : T.faint} />
                          </span>
                          <span style={{ flex: 1, fontSize: 13.5, fontWeight: 600, color: on ? T.ink : T.faint, transition: "color .2s" }}>{name}</span>
                          <Switch on={on} onClick={() => toggleBlocked(id)} label={`Lock ${name}`} />
                        </div>
                      );
                    })}
                  </div>
                  <div style={{ padding: "13px 16px", borderBottom: `1px solid ${T.line}` }}>
                    <div style={{ fontSize: 13.5, fontWeight: 600, color: T.ink, marginBottom: 9 }}>Daily scroll cap</div>
                    <Segmented options={CAP_OPTIONS} value={S.dailyCap} onChange={(c) => patch({ dailyCap: c })} format={(c) => `${c} min`} />
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "11px 16px" }}>
                    <span style={{ width: 30, height: 30, borderRadius: 9, background: S.reminder ? "rgba(75,214,163,.12)" : T.cardHi, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, transition: "background .2s" }}>
                      <Bell size={15} color={S.reminder ? T.mint : T.faint} />
                    </span>
                    <span style={{ flex: 1, fontSize: 13.5, fontWeight: 600, color: T.ink }}>Morning keystone reminder</span>
                    <Switch on={S.reminder} onClick={() => patch({ reminder: !S.reminder })} label="Morning keystone reminder" />
                  </div>
                </div>

                {/* privacy */}
                <SectionLabel text="PRIVACY & DATA" style={{ marginTop: 20 }} />
                <div style={{ background: T.card, border: `1px solid ${T.line}`, borderRadius: 16, overflow: "hidden" }}>
                  <div style={{ display: "flex", gap: 10, padding: "13px 16px", borderBottom: `1px solid ${T.line}` }}>
                    <ShieldCheck size={17} color={T.mint} style={{ flexShrink: 0, marginTop: 1 }} />
                    <div style={{ fontSize: 12.5, color: T.dim, lineHeight: 1.55 }}>
                      Everything lives on this device. No account, no cloud sync, no analytics, no third-party SDKs. Warden can't see your data — nobody can.
                    </div>
                  </div>
                  <button className="settings-row" onClick={exportData} style={{ width: "100%", display: "flex", alignItems: "center", gap: 10, padding: "13px 16px", background: "transparent", border: "none", borderBottom: `1px solid ${T.line}`, color: T.ink, fontSize: 13.5, fontWeight: 600, transition: "background .15s" }}>
                    <Download size={16} color={T.dim} />
                    Export my data (JSON)
                    <ChevronRight size={15} color={T.faint} style={{ marginLeft: "auto" }} />
                  </button>
                  {!confirmErase ? (
                    <button className="settings-row" onClick={() => setConfirmErase(true)} style={{ width: "100%", display: "flex", alignItems: "center", gap: 10, padding: "13px 16px", background: "transparent", border: "none", color: T.red, fontSize: 13.5, fontWeight: 600, transition: "background .15s" }}>
                      <Trash2 size={16} />
                      Erase everything
                      <ChevronRight size={15} color={T.faint} style={{ marginLeft: "auto" }} />
                    </button>
                  ) : (
                    <div style={{ padding: "13px 16px", background: "rgba(226,87,76,.08)" }}>
                      <div style={{ fontSize: 13, fontWeight: 700, color: T.ink }}>Erase all data on this device?</div>
                      <div style={{ fontSize: 12, color: T.dim, marginTop: 3 }}>Tasks, streak, XP, settings — gone. This can't be undone.</div>
                      <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
                        <button onClick={eraseAll} style={{ flex: 1, padding: "9px 0", borderRadius: 10, border: "none", background: T.red, color: "#fff", fontWeight: 700, fontSize: 12.5 }}>Erase</button>
                        <button onClick={() => setConfirmErase(false)} style={{ flex: 1, padding: "9px 0", borderRadius: 10, border: `1px solid ${T.line}`, background: "transparent", color: T.ink, fontWeight: 700, fontSize: 12.5 }}>Cancel</button>
                      </div>
                    </div>
                  )}
                </div>

                <div style={{ marginTop: 18, textAlign: "center", fontSize: 11, color: T.faint, lineHeight: 1.6 }}>
                  Warden v0.3.1 · built on the if-it-works-copy-it doctrine
                </div>
              </>
            )}
          </div>

          {/* tab bar */}
          <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, display: "flex", background: "rgba(12,17,32,.92)", backdropFilter: "blur(8px)", borderTop: `1px solid ${T.line}`, padding: "10px 0 18px" }}>
            {[
              { id: "today", label: "Today", Icon: ListChecks },
              { id: "vault", label: "Vault", Icon: access ? Unlock : Lock },
              { id: "stats", label: "Stats", Icon: BarChart3 },
              { id: "profile", label: "Profile", Icon: User },
            ].map(({ id, label, Icon }) => (
              <button key={id} onClick={() => setTab(id)} style={{ flex: 1, background: "none", border: "none", color: tab === id ? T.gold : T.dim, fontSize: 11.5, fontWeight: tab === id ? 700 : 500, display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
                <Icon size={19} />
                {label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ——— pieces ——— */

function Switch({ on, onClick, label }) {
  return (
    <button role="switch" aria-checked={on} aria-label={label} onClick={onClick} style={{ width: 40, height: 24, borderRadius: 99, border: "none", background: on ? T.mint : T.cardHi, position: "relative", padding: 0, transition: "background .2s", flexShrink: 0 }}>
      <span style={{ position: "absolute", top: 3, left: on ? 19 : 3, width: 18, height: 18, borderRadius: 99, background: T.ink, transition: "left .2s cubic-bezier(.2,.9,.3,1)", boxShadow: "0 1px 3px rgba(0,0,0,.45)" }} />
    </button>
  );
}

function Segmented({ options, value, onChange, format }) {
  return (
    <div role="radiogroup" style={{ display: "flex", background: T.bg, border: `1px solid ${T.line}`, borderRadius: 11, padding: 3, gap: 2 }}>
      {options.map((o) => {
        const active = value === o;
        return (
          <button key={o} role="radio" aria-checked={active} onClick={() => onChange(o)} style={{ flex: 1, padding: "8px 0", borderRadius: 8, border: "none", background: active ? T.gold : "transparent", color: active ? "#20180A" : T.dim, fontWeight: 700, fontSize: 12.5, transition: "all .15s" }}>
            {format ? format(o) : o}
          </button>
        );
      })}
    </div>
  );
}

function DealRow({ Icon, title, body }) {
  return (
    <div style={{ display: "flex", gap: 12, background: T.card, border: `1px solid ${T.line}`, borderRadius: 14, padding: 14 }}>
      <Icon size={18} color={T.gold} style={{ flexShrink: 0, marginTop: 2 }} />
      <div>
        <div style={{ fontSize: 13.5, fontWeight: 700, color: T.ink }}>{title}</div>
        <div style={{ fontSize: 12.5, color: T.dim, marginTop: 3, lineHeight: 1.5 }}>{body}</div>
      </div>
    </div>
  );
}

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
      <button onClick={() => onToggle(t.id)} aria-label={t.done ? `Mark ${t.title} not done` : `Mark ${t.title} done`} style={{ width: 24, height: 24, borderRadius: 8, flexShrink: 0, border: `2px solid ${t.done ? T.mint : t.keystone ? T.gold : T.dim}`, background: t.done ? T.mint : "transparent", padding: 0, display: "flex", alignItems: "center", justifyContent: "center", transition: "all .2s" }}>
        {t.done && <Check size={15} color={T.bg} strokeWidth={3.5} />}
      </button>
      <button onClick={() => onToggle(t.id)} style={{ flex: 1, background: "none", border: "none", textAlign: "left", padding: 0 }}>
        <div style={{ fontSize: 14.5, fontWeight: 500, color: t.done ? T.faint : T.ink, textDecoration: t.done ? "line-through" : "none" }}>{t.title}</div>
        <div style={{ fontSize: 11.5, color: T.dim, marginTop: 2 }}>
          {t.keystone && <span style={{ color: T.gold, fontWeight: 700 }}>KEYSTONE · </span>}
          {SIZES[t.size].label} · +{xpOf(t.size)} XP · +{scrollOf(t.size)} min
        </div>
      </button>
      <button className="del" onClick={() => onRemove(t.id)} aria-label={`Delete ${t.title}`} style={{ opacity: 0, transition: "opacity .15s", background: "none", border: "none", color: T.faint, padding: "2px 4px", display: "flex" }}>
        <X size={15} />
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
