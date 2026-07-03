# Build conventions (applies to every app in this account)

The doctrine: **if it works, copy it. Don't invent new stuff just because.**

## Choosing how to build

1. **Proven pattern first.** Before designing anything (architecture, UX flow, algorithm), find how the category leaders do it and copy that shape. Novelty is only allowed where the product's core differentiation lives — everywhere else, be boring.
2. **Boring, dominant tech.** Pick the most widely-used tool for the job, not the newest or cleverest. React Native/Expo over exotic frameworks. SQLite over custom persistence. Zustand or plain React state over anything fancier. If a Stack Overflow answer from 2021 solves it, that answer wins.
3. **Standard libraries over hand-rolled code.** If a well-maintained package with real adoption exists, use it. Hand-roll only when the dependency is heavier than the problem.
4. **No speculative abstraction.** No plugin systems, config layers, or "for later" flexibility. Three concrete repetitions before any abstraction.
5. **Copy the platform's native conventions.** iOS things should feel iOS, Android things Android, web things web. Don't reinvent navigation, gestures, or settings screens.

## Attention to detail (the non-negotiables)

- Empty states, error states, and loading states are designed, not defaulted.
- Every interactive element has press/hover feedback; nothing dead to the touch.
- Copy in the UI is written deliberately — active voice, says exactly what happens. Plain and factual: no jokes, no sarcasm, no cleverness at the user's expense.
- Component reuse never overrides context: settings get rows and switches, composers get chips.
- Spacing and type follow one scale per app, defined once, never eyeballed per-screen.
- Works offline-first where it plausibly can; state survives an app kill.

## Repo hygiene

- One repo per app, kebab-case name, this file copied into each.
- README states: what it is, the core mechanic, current status table, and honest platform constraints.
- Commits are small and message the *why*, not the what.
- Prototypes live in `/prototype`, production code at root or `/app`.
- No secrets in the repo, ever. `.env` is gitignored from commit one.
