# Warden — earn your scroll

A personal todo tracker that locks doomscrolling apps until the work is done.
Not a productivity suite. One loop, executed well.

## Core mechanic

- **Keystone tasks** (2–3 per day) are the only tasks that open the Vault.
- Every completed task deposits **scroll minutes** (proportional to task weight) into a budget.
- Blocked apps (Instagram, TikTok, YouTube, X) stay locked until all keystones are done, then draw down the earned budget. Budget empty → apps re-lock.
- **One emergency unlock per week.** It costs the streak. Visible but expensive.

## Why "earned minutes" instead of a hard block

Binary all-or-nothing blockers get deleted within a week — one bad day breaks the deal.
Proportional earned screen time is the proven pattern (Opal, one sec). We copy it.

## Status

| Stage | State |
|---|---|
| Interactive UI prototype (React) | ✅ v0.3 — icon system, onboarding, profile, privacy controls |
| Gamification math (XP curve, streak rules, min/task formula) | ✅ v0.2 — see The economy |
| Onboarding + profile + privacy controls (export/erase) | ✅ v0.3 |
| React Native app shell (Expo prebuild / bare) | ⬜ |
| Android blocking module (UsageStatsManager + overlay) | ⬜ |
| iOS blocking (Screen Time API — requires Family Controls entitlement from Apple) | ⬜ |

## The economy (v0.2)

One deterministic formula, no per-task hand-tuning:

- Task size = honest estimate of focused work minutes: **Quick 10 · Standard 25 · Deep 50**
- **XP = work × 2** → 20 / 50 / 100
- **Scroll minutes = work × 0.4** → 4 / 10 / 20 (25 min of work buys 10 min of feed)
- **Daily cap: 60 scroll minutes**, regardless of tasks completed
- Budget drains during a scroll session; at zero the apps re-lock automatically
- Emergency unlock: once per week, resets the streak to zero

## Privacy principles (non-negotiable)

- **Local-first, no account.** All data lives on the device. There is no server to breach.
- **No analytics, no third-party SDKs, no trackers.** The app that guards your attention doesn't get to harvest it.
- **User owns the exit:** one-tap JSON export and a full erase, both in Profile.
- **RN build:** encrypted storage (expo-secure-store for sensitive values, SQLite for tasks); blocked-app list never leaves the device — the blocking layer runs entirely on-device by nature of the platform APIs.

## Platform reality check

The app-locking layer cannot be done in a webview or plain Expo:

- **iOS:** FamilyControls + ManagedSettings + DeviceActivity (Screen Time API). Native Swift. Requires applying to Apple for the Family Controls entitlement. Same stack Opal/one sec use.
- **Android:** UsageStatsManager to detect a blocked app in the foreground + a full-screen overlay to intercept. Standard, well-documented pattern.
- **Interim v1 (personal use):** ship the todo/gamification app, pair with an iOS Screen Time Shortcuts automation until the entitlement lands.

## Design tokens

Ink navy `#141B2E` · card `#1D2842` · gold (XP/coins) `#FFC24B` · mint (done/open) `#4BD6A3` · red (locked) `#E2574C` · type: Space Grotesk.

---
Built with Claude. Conventions for how these apps get built: see [CONVENTIONS.md](CONVENTIONS.md).
