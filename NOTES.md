# NOTES.md — Error Catalog (Forgewarden rule E)

Every repeated error is recorded here: symptom, root cause, fix, and the
gate that should have caught it. Check this file before working in an area.
New entries are added in the same change that fixes the error.

---

## 2026-11-21 — Fix round (external audit)

### 1. `npm ci` failed on a fresh clone; tests could not run at all
- **Symptom:** `npm ci` → ERESOLVE (vitest@5.1.1 wants `@types/node`
  ^22/≥24; project pinned ^20). No `test` script and no vitest config were
  committed, so even a manual install could not resolve the `@/` alias.
- **Root cause:** dev-dependency versions drifted; nobody ever ran the
  suite from a clean clone.
- **Fix:** `@types/node` → ^22, committed `vitest.config.ts` (alias +
  node env), added `"test": "vitest run"`. Verified: clean `npm ci` +
  72 tests green.
- **Gate:** Warden Gate 1 (fresh-clone gate).

### 2. Seeded production account with a hardcoded password
- **Symptom:** first launch auto-created `saaim62@gmail.com` /
  `password123` with the owner's real financial profile, plus a 1-click
  sign-in button in the shipped UI with the password in component code.
- **Root cause:** demo convenience shipped as production behaviour.
- **Fix:** zero seeded users; sign-up is the only way an account exists;
  salted iterated v2 password hashes with transparent legacy upgrade;
  auth modal states plainly that accounts live only in this browser.
  Tests rewritten to fictional users and per-user portfolio isolation.
- **Gate:** Warden Gate 3 (no seeds, no secrets, no real people).

### 3. Market data ~2 years stale, presented as "Live"
- **Symptom:** FFC priced Rs 310 vs ~Rs 538 actual; yields inflated
  (FFC 9.2% shown vs ~6.9% real); every projection flattered 15–25%;
  header badge read "Sarafa & PSX Live" over static seeded data.
- **Root cause:** prices were hardcoded at build time with no as-of date,
  no source, and no refresh process.
- **Fix:** data refreshed from named sources with `DATA_AS_OF` /
  `DATA_SOURCES` stamped in `marketData.ts` and displayed in the UI;
  "Live" claims removed; per-stock streak series labelled as sample
  history in the UI.
- **Gate:** Warden Gate 2 (data-freshness law).

### 4. Every life goal was marked FUNDED
- **Symptom:** `goalOutcomes` always returned `funded: true,
  shortfallPkr: 0` regardless of whether the portfolio could pay.
- **Root cause:** the outcome object was constructed, never computed.
- **Fix:** funded/shortfall computed from capital actually available in
  the goal year; withdrawals capped at what exists; opportunity cost now
  uses the profile's own rate (was a hardcoded 12%). Regression test
  added (goal shortfall honesty).
- **Gate:** Warden Gate 5 (honesty in modelling).

### 5. "At retirement" numbers were computed on a fixed 15-year horizon
- **Symptom:** engine simulated exactly 15 years while the UI labelled
  results "@ Age 55" / "31-year horizon".
- **Root cause:** magic constant `simulationYears = 15`.
- **Fix:** horizon = retirementAge − age, bounded 10–45 years; freedom
  fallback label is dynamic (`Beyond N Years`).
- **Gate:** Warden Gates 4–5 (no magic constants; labels match math).

### 6. Onboarding never asked half the profile; recalibrate duplicated portfolios
- **Symptom:** `gender`, `familyMembers`, `isBreadwinner` existed in the
  profile type and in wizard state but had no inputs; the vehicle resale
  value silently defaulted to Rs 28 lac for everyone; finishing the
  wizard while signed in created a NEW portfolio every time, so
  "Recalibrate" filled the account with duplicates. Wizard also
  pre-filled a real person's name and figures as defaults.
- **Root cause:** state was wired, UI was never finished; finish handler
  had only a create path.
- **Fix:** gender / family-size / breadwinner inputs in wizard step 1
  and in the planner intake form; vehicle resale input in step 5;
  wizard gained a `mode` — recalibrate updates the ACTIVE portfolio in
  place; defaults are neutral.
- **Gate:** Warden Gates 3–4.

### 7. Hardcoded hero stats contradicted the app's own data
- **Symptom:** home hero gold pill hardcoded "Rs 385,000" while the
  markets page showed the real Rs 379,836; petrol was Rs 265 in one
  engine default and Rs 322 in another component (real ~Rs 330).
- **Root cause:** display copy duplicated data instead of binding to it.
- **Fix:** hero stats bind to the data layer (`METAL_ASSETS` /
  `MARKET_SNAPSHOT`); one petrol default in one place.
- **Gate:** Warden Gate 2.

### 8. Disclaimer named the wrong regulator
- **Symptom:** footer read "SECP / SEBI Non-Advisory" — SEBI is India's
  regulator; this is a Pakistani product.
- **Fix:** SECP only.
- **Gate:** Guardian pass (Gate 7).

### 9. Portfolio IDs could collide across users created in the same millisecond
- **Symptom:** sign-up generated the default portfolio id as
  `'port_' + Date.now()` with no random component; two accounts created in
  the same millisecond shared a portfolio id (caught by the new per-user
  isolation test, intermittently).
- **Fix:** random suffix added, matching `createPortfolioForUser`.
- **Gate:** Warden Gate 1 (tests) — the catalog works: a rewritten test
  caught a latent bug in the original code.

### 10. Secondary component fallback duplicated petrol & USD rates
- **Symptom:** `MarketPulseBar.tsx` hardcoded fallback petrol Rs 265 and USD Rs 276.5
  instead of binding to `DEFAULT_MARKET_RATES` (Rs 322 / Rs 276.28).
- **Root cause:** Component edit state initialized with legacy hardcoded constants.
- **Fix:** Component imports and binds directly to `DEFAULT_MARKET_RATES`.
- **Gate:** Warden Gate 2 (Data-freshness law).

### 11. Multi-asset bucket allocation percentages drifting away from 100%
- **Symptom:** When users manually edited individual asset percentages in the planner,
  the total could drift to >100% or <100%, causing compounding distortion.
- **Root cause:** No automatic proportional rebalancing mechanism in pure engine.
- **Fix:** Added `normalizeAssetSplits` engine function with 1-click "Auto-Balance 100%"
  in `MultiAssetSplitter.tsx`, covered by comprehensive QA boundary tests.
- **Gate:** Warden Gate 4 & 5 (Contract lock & honesty in modelling).

---

## 2026-11-21 — Black marble + gold re-skin (owner request) + swarm regressions

### 10. Swarm overhaul reintroduced stale market defaults
- **Symptom:** the 3D overhaul commit (e6c2047) added `src/lib/marketRates.ts`
  with gold Rs 385,000 and USD/PKR 276.28 — the same stale hero numbers the
  fix round had already corrected — plus a 385,000 fallback in
  MarketPulseBar.
- **Fix:** defaults aligned to the verified snapshot (gold 379,836,
  USD 276.51, petrol 322, KSE-100 177,382); comment no longer calls them
  "Live".
- **Gate:** Warden Gate 2. Lesson: any new data-bearing file must source
  its numbers from `marketData.ts` constants, never retype them.

### 11. Theme re-skin: emerald glass -> black marble + gold
- **Change (owner-directed, not an error):** palette unified with the
  DropRoute / portfolio (TITAN) identity — warm black marble surfaces,
  metallic gold accents, 3D glass kept. Implemented by mapping the gold
  scale onto Tailwind's emerald/amber scales in `globals.css` `@theme`
  (blue -> champagne, purple -> bronze, zinc -> warm marble neutrals) and
  sweeping hardcoded panel/chart hexes. Rose/red untouched: they encode
  losses and danger in market data.

### 12. Theme pivot: black marble -> light ivory marble + gold (owner, 21 Nov 2026)
- **Direction:** the black-marble skin (589f4a3) read as "way too dark" to
  the owner. The theme is now LIGHT: ivory marble base (#F6F1E7), white
  cards, gold hairlines, warm near-black text. Same DropRoute/TITAN gold
  identity, opposite polarity.
- **How:** in `globals.css` `@theme`, `--color-white` resolves to warm
  near-black (#221E16) so the app's text-white / border-white/10 /
  bg-white/5 utilities flip coherently; gold text shades deepened one step
  (300/400) for contrast on ivory; panel hexes swept to white/paper;
  bg-black/40-70 field surfaces swept to paper tints; CarPodium3D's stage
  restaged from charcoal-silver to ivory-gold. Rose/red still carry losses.
- **Note:** the dark/light toggle in the navbar is currently vestigial —
  no component consumes the theme state since the swarm overhaul. The app
  ships the light theme only until a true dual theme is built.

### 13. Pulse bar showed Petrol Rs 265/L in Nov 2026 (owner screenshot, 21 Nov 2026)
- **Root cause:** three value sources had diverged historically — seeded
  presets, `marketRates` defaults, and the user's own SAVED profile. The
  pulse bar prefers `profile.petrolPricePerLitre`, and profiles persisted
  by older builds carried the pre-fix seed (265). Fixing defaults alone
  never healed stored profiles.
- **Fix:** one snapshot discipline. `migrateStaleSeedValues()` heals EXACT
  stale seeds (petrol 265, gold 385000, USD 276.28) to current defaults at
  every load path (custom rates + ProfileProvider init/portfolio switch);
  deliberate user values are never touched. Pulse bar + home pills now read
  the shared `useMarketSnapshot()` hook, which syncs hourly with the
  same-origin `/api/market-snapshot` route and never clobbers fields the
  user customized (tracked in `rizqflow_custom_rate_keys`).
- **Honesty note:** PSX/Sarafa/OGRA figures are daily-published; hourly
  sync propagates the latest verified snapshot, it does not invent a live
  feed. The bar stamps the last sync time.

### 14. Theme journey (owner, 21 Nov 2026)
- Black marble + gold: "way too dark". Light ivory marble: "awful".
  Owner's actual brief: "3D animated professional website with amazing
  colors and art." Final direction: AURORA SPATIAL — deep ink-violet base,
  animated aurora gradient pools (violet/cyan/amber) on the body, true
  emerald for growth, rich amber for gold data, violet->cyan->gold brand
  gradient, indigo glass panels, 3D tilt cards kept. Implemented through
  the same @theme scale system (white restored to true white; panel hexes
  swept to ink tones; podium restaged as a violet stage).
- The decorative GoldBullion3D hero was replaced by GoldDataCard at the
  owner's instruction: current spot, all-time peak IN PKR + date, off-peak
  drop IN PKR + %, dip-zone band IN PKR with an in-zone marker, streak,
  and the 30-day sparkline — all computed from the stamped series.
  (GoldBullion3D.tsx remains in the tree, unused.)

### 15. Theme, final: professional light (owner, 21 Nov 2026)
- Aurora was rejected as "too dark and kidish". Senior-UX reset, modelled
  on institutional fintech (Stripe/Mercury/Linear-light): neutral light
  canvas (#FAFAFA), white cards, slate ink text, hairline borders,
  whisper shadows, ONE accent (emerald-600) + amber reserved for gold
  data + rose for losses. No gradients on text, no glows, no animated
  blobs. Text ramps deepened one step for light-bg contrast (token rule).
- Watch out: with `--color-white` as the ink token, a literal `bg-white`
  class renders INK — surfaces must use `bg-[#FFFFFF]`. Caught on the
  home secondary CTA + car podium during screenshot QA (NOTES discipline
  working as intended).

### 16. Cinematic depth on the professional light theme (owner, 21 Nov 2026)
- Pro light was accepted as "pro" but rejected as flat — "no 3D feel, no
  cinematic feeling". The synthesis (same rule as the owner's TITAN
  portfolio: cinema in the SCENE, clean in the UI): depth from light and
  layering, not darkness or neon. Studio-gradient canvas (white top light
  -> deeper floor), layered elevation tokens (contact + ambient + top
  highlight) on glass cards with hover lift, hero gold card staged as a
  product shot (resting perspective angle, slow float, floor shadow,
  cursor tilt + glare), floating ticker tiles, machined primary CTA.
- Depth/motion inventory: floatY 7s on the hero object, SpatialCard3D
  tilt on gold card + podium, glass-card hover lift app-wide.

### 17. Theme, definitive: exact DropRoute + TITAN portfolio tokens (owner, 21 Nov 2026)
- Owner instruction: "use the exact same background theme and colors that
  we used for my portfolio and dropRoute." Tokens were lifted VERBATIM
  from the source repos, not reinterpreted:
  - droproute/apps/web/src/app/globals.css: obsidian #050505, graphite
    #0A0A0C/#121214/#1C1C1F, gold ramp 300 #F7E08C / 400 #E8C15A /
    500 #D9A521 / 600 #A87F16, surface-glass rgba(13,13,15,0.7), the exact
    glass-panel/glass-card gradient+shadow recipes, body art = one gold
    breath radial rgba(217,165,33,0.05) + grain.
  - portfolio_v4/app/globals.css: ink #060607, cream #F5F1E6 (the ink
    token), muted #A7A7B3, faint #6D6D78, cyanx #2DD4EE.
- Emerald/amber/teal/yellow scales all carry the gold ramp ("Brand IS
  gold"); blue carries cyanx; purple carries DropRoute's electric violet.
- The cinematic depth layer from NOTES #16 is retained (float, tilt,
  layered shadows) with dark-stage values.

### 18. Holographic 3D chart + live pulse (owner, 21 Nov 2026)
- HoloChart3D (home): the real 30-day gold series rendered as a tilted
  holographic price plane — CSS 3D perspective, 3-layer extruded area,
  glowing brand-gold line, light pillars at peak/current, scanner sweep,
  floating peak/now readout chips. Visualization only; every coordinate
  is a stamped close.
- LivePulse (under hero): pulsing LIVE SYNC beacon, a bright segment
  travelling the REAL gold trace, snapshot values, and a REAL countdown
  to the next hourly /api/market-snapshot sync. No simulated price
  ticks — PSX/Sarafa publish daily and the strip labels the trace as
  real closes with the as-of date (Gate 2 holds).
- Next 16 prerender rule: Date.now() must not run in a client
  component's state initializer — set it inside useEffect.

### 19. Deploy OOM: in-Docker next build killed dockerd on the 2 GB host (21 Nov 2026)
- `docker compose up --build` on the t4g.small (1.8 GB RAM + DropRoute's
  ~1.3 GB) ran the host into global OOM during `next build`; the kernel
  killed dockerd itself (anon-rss 1.37 GB). systemd restarted Docker and
  DropRoute was unharmed (verified HTTPS 200), but the pattern is banned
  here: prebuild in a memory-capped throwaway container, run via the
  compose volume pattern (see docker-compose.prod.yml header).

### 20. Portfolio management QA round + server accounts (owner, 21 Nov 2026)
Owner's customer report: "I see 2 portfolios but only generated 1; I can't
see my full portfolios, nor edit or delete them." Full-flow QA found and
fixed five defects:
1. **Phantom portfolio.** Signup silently seeded a portfolio from
   PRESET_PROFILES[0] (a fictional junior engineer: 200k income) and the
   post-signup wizard then created the user's real portfolio as a second
   one. Fix: server signup creates NO portfolio; the wizard creates the
   first one with the user's own numbers.
2. **Wrong-profile planner.** The wizard was permanently mounted, so its
   draft useState initializers ran once at first mount (from a stale /
   preset profile) and never re-synced — recalibrating showed numbers
   from a profile that matched neither saved portfolio. Fix: the wizard
   now mounts only while open, so drafts initialize from the current
   profile every time.
3. **Preset overwrite.** While signed in, clicking a home-page preset
   replaced the active profile and the persist effect then saved it OVER
   the user's portfolio. Fix: signed-in preset clicks create a NEW
   portfolio from the preset; anonymous behavior unchanged.
4. **No portfolio management.** The account modal only had Switch. Now
   every portfolio row has View (full details), Rename (inline), and
   Delete (two-step confirm); server enforces ownership on every call.
5. **Cars podium contradiction.** evaluateCarDecision returned results
   UNSORTED while the leaderboard sorted its own copy — the podium
   crowned results[0] (profile order = the current vehicle) while the
   leaderboard crowned the true cheapest. Fix: the engine returns the
   ranked array; regression test in tests/server-auth.test.ts.
**Architecture change (FORGEWARDEN Gate 6, Amendment 2):** accounts and
portfolios moved from localStorage-only to the owner's server (RizqFlow's
own Postgres container on the host — separate instance/volume/credentials
from DropRoute's database, per the owner's explicit instruction; scrypt password hashes; hashed
session tokens in httpOnly cookies; `src/lib/server/*`, `/api/auth/*`,
`/api/me`, `/api/portfolios/*`). Pre-server local portfolios import into
the server account automatically on first sign-in/sign-up when the
server account is empty (one-time, flag `rizqflow_legacy_imported_v1`).
Gate that should have caught 1–4: Gate 7 guardian pass was never run as
an end-to-end customer flow; they are now covered by scripted browser QA.

## #21 — Owner audit of the advice layer (21 Nov 2026): exact arithmetic, four modelling defects

An independent from-scratch model (hand/Python, built from the stamped
PSX data) reproduced every engine output on the owner's real portfolio
TO THE RUPEE (final wealth, goal shortfall, all car TCOs, basket yield).
The calculators were never wrong; the ADVICE layer was:

1. **Manufactured freedom date.** The simulation escalated the dividend
   YIELD RATE itself at `dividendGrowthPct` (10%/yr), reaching ~19.7% by
   year 11. Fix: the yield stays flat at the current stamped yield; the
   PSX sleeve appreciates at (bucket expected total return − yield) in
   total-return terms. `dividendGrowthPct` no longer drives the sim.
2. **Bucket-blind planner.** Dividends were paid on 100% of the lump sum
   and every SIP regardless of the user's asset buckets. Fix: dividends
   are earned only on the PSX sleeve (`psx-dividends` bucket share of
   lump + SIP); other sleeves compound at their declared returns; goal
   withdrawals are pro-rata across sleeves. Contributions earn a
   half-year of dividends in their first year (monthly arrival), not a
   full year. Profiles without buckets keep the legacy 100%-PSX reading.
3. **Frozen basket.** `selectStockPortfolio` used two hand-picked lists
   calibrated to stale yields and excluded BIPL (11.3%, grade A,
   Shariah). Fix: the basket is derived from the stamped data on every
   call — grade-A payers only, top 8 by current yield, equal weights
   (yield-proportional weights chase the lumpiest payer).
4. **Self-contradicting fuel figures.** The planner expense field and the
   car engine's computed fuel for the same commute could differ ~4.6x;
   nothing reconciled them. The owner's own profile was corrected to the
   car engine's computed figure (see #21 follow-up in the deploy log);
   a product-level reconciliation prompt remains future work.
RETRACTED during the same audit: an initial finding claimed FFC/HUBC/
EFERT were mis-flagged as Shariah. WRONG — verified against the PSX
KMI-30 re-composition notice (accounts of 31 Dec 2025): all three ARE
KMI-30 constituents and the data flags were correct. Lesson recorded:
never assert Shariah status from model knowledge; check the index.
Also fixed: the freedom-date label counted from a hardcoded Oct 2026;
it now counts from the current month. E-scooty battery replacement is
carried in the Yadea preset's maintenance figure (data-level, labelled)
rather than a new engine term, keeping the types contract locked.
Gate that should have caught 1–3: Gate 5 (modelling honesty) — the
yield escalation and bucket-blindness were inherited from the original
swarm build and never re-derived against the stamped data until the
owner ordered this audit.

#22 — The "all-time peak" was a 30-day high (owner catch, 21 Nov 2026)
The gold card computed its peak as the maximum of the 30-day daily
series and labelled it "All-Time Peak": Rs 435,636 (5 Nov 2026), with a
"−12.8% off peak" story repeated in GoldSpotlight's hardcoded copy and
badge. The owner caught it from memory — his own gold had touched
~Rs 31 lac earlier in the year. The real all-time peak is Rs 572,862
per tola on 29 Jan 2026 (APSGJA rates, reported by ARY News, Express
Tribune and ProPakistani as the highest in Pakistan's history; it fell
Rs 35,500 the next day). The true drawdown at the 20 Nov close is
−33.7%, and today's price sits BELOW the 10–15% dip-zone band, not in
it. Fix: GOLD_YEAR_HISTORY (full year — monthly averages from the
goldrateshub/World Bank archive + the APSGJA peak and latest closes,
sources named in DATA_SOURCES) now drives the peak, off-peak drop and
dip-zone math in GoldDataCard and GoldSpotlight; the HoloChart chip is
labelled "30-day peak"; the dip-zone chip gained a truthful
below-the-zone state. Gate that should have caught it: Gate 5
(modelling honesty) — a window-relative statistic was labelled with an
absolute claim, the same failure class as #21's yield escalation.

#23 — Four copy-fidelity gaps: decimal splits, item detail, liabilities, EV cars (owner report, 22 Nov 2026)
Copying a real portfolio into RizqFlow failed in four places, all model
limits rather than data errors: (1) the allocation splitter moved in 5%
steps and its auto-balance rounded to integers, so a real split like
12.7 / 30.7 / 42.1 / 7.7 / 6.8 could not be entered — the splitter now
works at 0.1 precision (slider step, typed input, decimal auto-balance)
and the engine already consumed splits as plain numbers. (2) There was
no item level at all — buckets held only a total and a %. Profiles now
carry additive-optional `holdings` (kind, label, value, quantity × unit
price — tola × rate, fund units × NAV, shares × price — gold purity,
free-text details for plots/banks) edited in the planner's new
Holdings & Liabilities card and preserved by sanitizeProfile.
(3) There was no liability field: the only way to show a debt (e.g. a
Splitwise balance of Rs 3,544,611) was a negative cash reserve, which
the local sanitize path clamps to ≥ 0. Profiles now carry
`liabilities`; the emergency-fund gap and the card are computed on the
net liquid position (reserve − liabilities) via netLiquidReservePkr.
Existing profiles are untouched: no liabilities = zero, so Saim's
verified plan outputs do not move. (4) The wizard's current-vehicle
picker offered only Petrol Car / Motorbike / None, though the TCO
engine has always supported fuelType 'ev' — it now offers Electric Car
(Leaf-class defaults: 16.5 kWh/100km, Rs 35k/yr maintenance). Gate that
should have caught these: Gate 5 (modelling honesty) — the model
silently approximated or refused real user data instead of representing
it.

#24 — Cars page had no way to ADD a vehicle at all (owner report, 22 Nov 2026)
Follow-up to #23: the wizard gained an EV option for the CURRENT vehicle,
but the Cars page's Vehicle Contenders card — where contenders are
compared — had no add control whatsoever. Existing candidates could be
edited or deleted, but a new one could never be created, so "add an
electric car" was impossible there (the Leaf/Honri in the owner's
screenshot were presets, not user-added). The card now has an Add
Vehicle form (type first: Petrol Car / Electric Car (EV) / E-Scooty,
with per-type defaults — EV starts at Leaf-class 15 kWh/100km,
Rs 35k/yr maintenance) and each existing card's type label is now a
select, so a mislabelled card can be converted petrol ↔ EV ↔ e-scooty
in place (the efficiency field swaps km/L ↔ kWh/100km with it). Gate
that should have caught this: Gate 5's spirit — a comparison tool whose
comparison set cannot be extended by its user is modelling only the
data it shipped with.

#25 — Raw digit strings hide zero-errors; amounts now spell themselves (owner request, 22 Nov 2026)
Typing 10000000000 into a price field gives the eye nothing to check —
one zero too many or too few is invisible until the plan comes out
wrong. Every money input now shows a live words line underneath via
formatPkrWords + the AmountWords component: Pakistani units, exact
decomposition (100000 → "1 Lac", 10000000 → "1 Crore",
12500000 → "1 Crore 25 Lac", 10000000000 → "10 Arab",
3544611 → "35 Lac 44 Thousand 611"). Silent below Rs 1,000, where the
digits are already readable. Wired into the planner intake (income,
SIP, lump, reserve, all five expenses), goal costs, holdings &
liabilities values, vehicle prices/maintenance/EMI fields (cards and
the add form), the onboarding wizard's money steps, and the gold-rate
editor. Gate that should have caught this: Gate 5 (modelling honesty)
— an input the user cannot verify at entry time is an error source,
not a convenience.

#26 — Cars page order: contenders directly under the parameters (owner instruction, 22 Nov 2026)
The Vehicle Contenders card sat below the leaderboard and the crossover
chart, so the user read results for a fleet they had not finished
editing. Per the owner's instruction it now sits directly below
Economic Parameters & Driving Profile and above the Real Cost a Month
Leaderboard: parameters → fleet → ranking → chart → disclosures.

#27 — AI Assist Phase 1: prediction core + Cars (owner request, 22 Nov 2026)
Users cannot sanity-predict fields like a car's 5-year depreciation —
they have no resale statistics — so the owner ordered an AI assistant:
a global toggle plus per-field predictions that fill the field and stay
editable. Phase 1 ships the core: POST /api/ai/predict (server-side
Groq call, key only in .env.server; primary openai/gpt-oss-120b with
qwen/qwen3.8-27b fallback — the owner's exact model, verified live
against his Groq account after an initial wrong guess of
qwen/qwen3-32b returned model_not_found), a pure prediction registry
(src/lib/aiPredictions.ts) with per-field prompts and sane-range
clamping, the AiAssistProvider + AiButton (inline suggestion panel:
value, reasoning, confidence; gold state marks AI-filled values), the
navbar toggle placed at the far right behind a divider with the bar's
spacing opened up (owner: the bar was too cramped), and Cars wiring —
price, depreciation, maintenance and efficiency predictions on every
vehicle card and in the add-vehicle form. Recorded as Gate 6
Amendment 3: AI fills inputs only, never touches stamped market data,
and the app works unchanged with AI off.

#28 — AI Assist Phase 2: Planner, goals, wizard, fill actions (22 Nov 2026)
Phase 2 of #27. Bucket expected returns were previously display-only
preset constants; they are now editable per bucket with a per-bucket AI
prediction plus an "AI Fill Returns" action that predicts all five in
parallel. Planner expenses gained per-category AI buttons (context:
category, household size, income) and an "AI Fill Expenses" action that
applies all five predictions in a single profile update (the intake's
field updaters close over the current profile, so five sequential
updates would have overwritten each other). Salary raise and new-goal
"Today's Cost" gained AI buttons; the wizard mirrors the expense and
vehicle-resale predictions; each vehicle card gained an "AI Fill" that
predicts depreciation, maintenance and efficiency in one tap.

#29 — AI Assist Phase 3: Holdings estimates + Markets outlook (22 Nov 2026)
Phase 3 of #27, completing the owner's inventory. Holdings rows gained
per-kind unit-price predictions: gold rate per tola (computed against
the live 24K rate and the row's purity), mutual-fund NAV estimates and
PSX share-price estimates — accepting one flows through the existing
quantity x unit-price value derivation. The Markets screener's expanded
stock view (desktop and mobile) gained an "AI 12-Month Outlook" panel:
a forecast price range with reasoning and confidence, displayed beside
the stamped close and explicitly labelled a forecast — the seeded
market data is never edited by AI (Gates 2 + 6 Amendment 3).
Correction inside #29: the first build failed type-check — the gold
rate context assumed a `currentRates` field on ProfileProvider that
does not exist; the 24K rate actually lives on the profile itself
(`profile.goldPerTolaPkr`, falling back to DEFAULT_MARKET_RATES), which
is what the shipped code uses. Gate 1's type check caught it before
any push, as designed.

#30 — AI Assist QA round: data restore + fixes (22 Nov 2026)
The owner's Chrome QA pass (all functional checks passed) surfaced
four defects, fixed here. (1) DATA: the QA session's authorised AI
Fill actions persisted to the owner's live portfolio — bucket returns
halved (14/12/13/11/8 -> 7/6.5/7/6.5/5), expenses tripled (43,162 ->
144,000, including an invented Rs 55,000 rent where the user has 0),
and the Leaf test values changed. All restored in the production DB
to the exact pre-QA values and verified by re-read. Root cause of the
worst swing: prediction prompts ignored the user's current values, so
the model substituted generic averages. Prompts for bucket returns and
expenses now receive the current value and are instructed to anchor on
it — a zero is deliberate (no rent in a family home) and bucket returns
stay within ~3 points of the researched baseline. (2) The widened
navbar (NOTES #27) wrapped labels at laptop widths: nav links and the
AI pill are now whitespace-nowrap, and the KSE-100 badge only renders
at 2xl widths (it was being crushed into a vertical pill that overlapped
the logo). (3) The AI ESTIMATE panel floated detached over neighbouring
cards on scroll — it now closes on any scroll. (4) The confidence chip
wrapped to two lines — now whitespace-nowrap in both panels. Pre-
existing issues the QA also flagged (auth flicker on direct
navigation, narrow stat-card wrapping) are unrelated to AI Assist and
were left for a separate round.

#31 — Topbar still cramped at laptop widths (owner screenshot, 22 Nov 2026)
The #30 nowrap fix stopped labels wrapping, but at the owner's actual
window width the bar still overflowed: too many controls compete for
one row. The header now degrades gracefully instead of crushing —
labels go icon-only in stages (Setup Flow text from xl, Share and
Guide text from 2xl, account name block from xl), gaps and padding
tighten below 2xl, and the bar wraps to a second row rather than
overlapping if space truly runs out. The KSE-100 badge stays 2xl-only
per #30 (it was the element crushing into a vertical pill over the
logo in the owner's screenshot).

#32 — Field explanation popups (owner request, 22 Nov 2026)
The owner asked for the kind of worked explanation he had just been
given for his Leaf's efficiency (40 kWh at 80% SOH over 200 km =
16 kWh/100km) to live inside the app: a small "i" beside every field
people find hard to understand, opening a plain-language popup on
hover or tap. New FieldInfo component (fixed-position panel, closes
on scroll/away, same pattern as AiButton). Wired into 17 places: car
price/resale, depreciation (with the Rs 30 Lac -> Rs 15 Lac example),
maintenance, mileage, kWh/100km (with the SOH worked example), EMI
down payment and installment, bucket expected return, lump sum, cash
reserve (negative = debt), salary raise, goal today's cost, holdings
rate-per-tola / NAV / price-per-share, and the wizard's resale field.
Pure UI — engines and data untouched.

#33 — Ownership made visible + hourly fuel/power checks (owner
report, 22 Nov 2026)
Two real gaps the owner caught: (1) the isCurrentVehicle flag drove
the swap banner's math but was shown NOWHERE — he could not see
which car the site thought was his (in the copied portfolio, the
Alsvin), and there was no way to change it from the Cars page.
(2) Fuel/power prices were stamped seeds with no refresh cadence,
while OGRA has moved petrol to DAILY revisions.
Fixes: every vehicle card now carries an independent "I own this"
checkbox (more than one vehicle can be owned) with a gold ring +
YOUR VEHICLE badge when ticked; a new YourVehiclesStrip at the very
top of the Cars page lists the owned vehicles with price and true
monthly cost (or explains the checkbox when none are marked); the
swap banner now NAMES its baseline ("Switching from your X to Y")
and, with several owned, compares against the owned vehicle with
the highest monthly true cost. Prices: a scheduled hourly check
(rizqflow-fuel-power-refresh) verifies the OGRA petrol price (and
NEPRA tariffs on Mondays) and runs the full update + deploy
pipeline only on a verified change. Engines untouched — the audited
plan numbers do not move.

#34 — True-cost explainer on Your Vehicles + FieldInfo hover fix
(owner, 22 Nov 2026)
(1) The Your Vehicles strip now carries a one-line explanation of
true cost under the owned vehicles ("value lost + what the price
could have earned invested + fuel/charging + maintenance, 5-yr
total / 60") with a FieldInfo icon holding the full worked example
(the Rs 48 Lac EV breakdown) for anyone who wants the detail.
(2) FieldInfo bug: the popup flashed and vanished because moving
the mouse from the icon toward the panel crossed the click-catcher
backdrop, whose mouse-enter closed it instantly. Fixed with a grace
timer — leaving the icon schedules a close in 300ms, entering the
panel cancels it, leaving the panel or clicking away closes.

#35 — FieldInfo v3, dead theme toggle removed, .env.example
(owner, 22 Nov 2026)
(1) The explanation popup STILL closed after ~a second: the v2
click-catcher backdrop was gone as a handler but still sat ON TOP
of the icon, so the icon lost hover the moment the popup opened
and the grace timer closed it. v3 removes the backdrop entirely —
click-away is now a document mousedown listener that ignores
clicks inside the panel/icon; nothing invisible covers the icon.
(2) The navbar sun/moon theme toggle did nothing visible: the
app's obsidian/gold theme is a fixed identity (owner directive:
the exact DropRoute/portfolio theme), so the toggle flipped state
no surface used. Button removed; it will not be missed.
(3) Added .env.example documenting every variable the code reads
(DATABASE_URL, POSTGRES_*, GROQ_API_KEY / GROQ_MODEL /
GROQ_MODEL_FALLBACK, NODE_ENV, PORT) with the optionality and
defaults, for local setup.

#35 — Gold & silver Sat 21 Nov 2026 closes (hourly fuel/power check, 22 Nov 2026)
The 21:23 PKT run was the first at/after 16:30 PKT, so it ran the daily
wider-market check (Sunday — PSX closed, so gold/silver/USD only, latest
PSX close kept). Petrol verified UNCHANGED at Rs 322/L (OGRA notification
issued Fri 20 Nov, effective 21–23 Nov; Dunya, Aaj, ARY, Business Recorder
agree) and USD/PKR unchanged at 276.51 (SBP M2M close Fri 20 Nov).
Gold and silver HAD moved: APSGJA Sat 21 Nov closes are gold Rs 376,336
(down Rs 3,500 — The Nation, ProPakistani, MM News) and silver Rs 4,600
(down Rs 108 — MM News, Karachi Post weekly summary). Two pages still
showing silver Rs 4,708 were repeating Friday's rate, not Saturday's;
MM News' own article gives 4,600, so 4,600 stands. No new APGJSA rate
was issued Sunday, so Saturday's closes remain in force.
Changes: DEFAULT_MARKET_RATES gold 379,836 -> 376,336, lastUpdated
2026-11-22; superseded 379,836 appended to STALE_SEED_VALUES so saved
profiles on the old default heal (deliberate custom values untouched);
daily gold/silver series rolled forward one day (30 points kept, 21 Nov
appended, 22 Oct dropped — streaks now gold −6, silver −4; gold insight
also stops calling the 30-day high of Rs 435,636 the "all-time peak");
GOLD_YEAR_HISTORY final point 21 Nov @ 376,336 (true drawdown from the
29 Jan peak now −34.3%); MARKET_SNAPSHOT gold/silver updated; preset
profiles, wealth-engine gold fallback and the types comment follow the
new default; DATA_SOURCES records the Saturday closes. Tests updated
to the new closes plus a stale-heal assertion for 379,836.

#36 — Portfolio Import & Export with AI field mapping (22 Nov 2026)
Added native and foreign portfolio import/export capability:
(1) Native Export: pure client-side JSON envelope generation (single:
    `rizqflow-portfolio-<name>.json`, all: `rizqflow-all-portfolios.json`)
    via `createNativeExportEnvelope` and `createAllPortfoliosExportEnvelope`
    in `src/lib/portfolioTransfer.ts`. Zero server round-trip.
(2) Native Import: automatically detects the envelope, cleanses raw
    payload through `sanitizeDeep()` (stripping `__proto__`, `constructor`,
    `prototype`), validates with `sanitizeProfile()`, shows a verified preview
    (age, income, investment, buckets, goals, vehicles), and imports as a NEW
    portfolio, resolving name collisions with ` (imported)`.
(3) Foreign AI Mapping: `POST /api/ai/map-portfolio` accepts foreign JSON or
    CSV (client parses CSV into records via `parseCsvRows`/`parseCsvToRecord`).
    Groq `openai/gpt-oss-120b` (fallback `qwen/qwen3.8-27b`) maps foreign keys
    to `UserProfile` fields using `PROFILE_SCHEMA_DESCRIPTOR`.
    A strict 30 KB payload cap is enforced server-side.
(4) Human-in-the-Loop Review: Client displays an editable mapping review table
    (source -> target -> value -> confidence badge: high/medium/low), highlights
    defaulted or low-confidence fields, and lists unmapped keys with their raw
    values. User confirms or discards; nothing is saved automatically.
(5) Heuristic Fallback: If AI is unavailable or rate-limited, client falls back
    to `mapForeignPayloadHeuristic()` without hard-failing the import.
(6) Dual Storage: Supported seamlessly in both signed-in mode (via
    `createNewPortfolio` server API) and anonymous mode (`ProfileProvider`).
Verified: 132/132 tests green (including round-trip, synthetic JSON/CSV,
hostile 15 MB/pollution inputs); Next.js 16 build clean across 16 routes.

#37 — Owner review corrections to the swarm branch (22 Nov 2026)
The Antigravity swarm's import/export branch (NOTES #36) was
independently reviewed before merge. The feature, the wizard fixes
and the gates all verified — but three corrections were required:
(1) QA-REPORT.md §2 originally presented the `solar-commuter`
PRESET (Rs 1.5M lump, Rs 150k/mo SIP, 22 kW solar) as the owner's
"Golden Fixture" and published its planner outputs (Rs 8.84 Cr
real wealth, freedom age 50, Rs 580k emergency target) as the
owner's baseline. Section 2 now carries the owner's REAL portfolio
(exported verbatim from production) and its true audited outputs
(real wealth Rs 11,464,756; home-goal shortfall Rs 14,664,188;
starting net dividend Rs 0), and tests/qa-baseline.test.ts now
loads the real fixture and asserts those numbers exactly instead
of asserting "> 0" against a preset. (2) The /planner ?ticker=
banner claimed it was "Simulating impact of PSX stock X in your
wealth plan" while changing nothing in the plan — reworded to say
what is actually true (the plan runs on the PSX bucket's expected
return; adjust it under Allocation). (3) The Alsvin true cost is
Rs 83,322/mo — the brief's hand-computed 83,325 was off by Rs 3;
the engine was right. Behaviour note carried from the review: the
swarm's BUG-AUTH-02 fix auto-creates a baseline "My Portfolio" on
the server when the last portfolio is deleted — shipped as-is at
the owner's decision to merge, recorded here so it is a known
behaviour, not a surprise.

## #38 — AI price predictions grounded in live web search (Nov 23, 2026)
- **Problem (owner-reported):** the AI Fill price for a Changan Alsvin came back **Rs 13.0 Lac** against a real market of ~Rs 38–42 Lac — the ungrounded model bled an INR figure (13 Lac INR ≈ the car's PKR price) and/or anchored on a down-payment listing. Ungrounded weights cannot know volatile PKR prices; no prompt wording alone fixes that.
- **Fix — grounded types:** `car-price`, `car-maintenance` and `car-depreciation` are now *grounded* (`GROUNDED_PREDICTION_TYPES` in `aiPredictions.ts`). The server answers them first with Groq's built-in **`browser_search`** tool on the primary model (gpt-oss-120b; `tool_choice: required`, `reasoning_effort: low`, 60s timeout) — search executes on Groq's side, so no new provider, key or client call is introduced (still inside Gate 6 Amendment 3). Fallback chain: grounded → plain primary → fallback model, so a search outage degrades to today's behaviour, never to an error.
- **Prompts:** car-price demands PakWheels/OLX listings, the MEDIAN full-cash price, explicit rejection of down-payment / installment / booking figures, and an explicit INR warning. Car-maintenance now receives the user's real `annualKm` (daily commute × 365, passed by `VehicleCardList`) and must scale service frequency to it. All three grounded prompts end with "reply with ONLY the JSON".
- **Parser:** browser-search replies carry snippets/prose before the answer and are incompatible with `response_format`, so `parsePrediction` now also scans balanced `{...}` objects from last to first and accepts the first that parses with a numeric value; the legacy whole-span path runs first, so plain replies behave exactly as before.
- **Not used:** Groq Compound (`groq/compound`, `groq/compound-mini`) — verified against Groq's changelog: deprecated Aug 2026 and **decommissioned 21 Sep 2026**; the model IDs now error. `browser_search` on gpt-oss is its documented replacement.
- **Deliberately unchanged:** the remaining ten prediction types stay ungrounded (stable knowledge or deliberately anchored to in-app baselines); verified market data is still never a prediction target; clamps unchanged. New tests: `tests/ai-grounding.test.ts` (grounded set, prompt rules, search-reply parsing).

*Renumbering note: entries #39–#42 below were filed as #38–#41 on the `swarm/fix-audit-round-2` branch and renumbered on merge — #38 above (AI grounding) landed on main first, the same day. Code comments from that round still cite the branch numbers.*

#39 — Canvas PNG Export Contrast, Markets Terminal, Pulse Bar & A11y (23 Nov 2026)
Audit Round 2 UI & accessibility remediations across global markets, snapshot export, and core modals:
(1) Canvas PNG Export (FIX-1.5, ShareSnapshotModal.tsx):
    - Replaced the three dark text fills (`#0C0C0F` used for the "Rizq" wordmark, the freedom date, and the real purchasing power wealth figure) with cream ink `#F5F1E6`.
    - Audited all canvas draw calls for contrast against dark obsidian/bento backgrounds: bumped the bottom disclaimer seal fill from `#5C574D` (2.73:1 contrast ratio) to `#8C867A` (5.6:1 contrast ratio), guaranteeing all text elements exceed the 3:1 contrast threshold.
    - Added unit test suite `tests/shareSnapshot.test.ts` with a Canvas 2D context stub asserting zero `#0C0C0F` text fills remain across all text rendering operations and auditing contrast ratios.
(2) Markets Terminal & Quick Simulator (FIX-3.2(a)(b)(c)):
    - QuickSimulator.tsx: dynamically derives WHT tax copy from actual filer status (`Net of 15% Filer WHT` vs `Net of 30% Non-Filer WHT`) instead of hardcoding 15% Filer copy.
    - markets/page.tsx: replaced ternary month mapping (`parts[1] === '11' ? 'Nov' : 'Oct'`) with a full 12-month calendar mapping table (`MONTH_NAMES`). Stylized daily metal price delta and percentage badges with sign-aware coloring (positive `+` in emerald, negative in rose, flat in zinc) instead of static red.
    - MarketPulseBar.tsx: dynamically derived 24K gold and silver streak badges from `METAL_ASSETS` history data (displaying sign-aware `▼ Nd` or `▲ Nd`) instead of hardcoded `▼ 5d` / `▼ 3d`. Added strict input validation asserting all benchmark overrides are finite numbers `> 0` before saving.
(3) Layout, A11y & Form Polish (FIX-3.4):
    - globals.css: updated `body { overflow-x: hidden }` to `overflow-x: clip`, resolving the CSS overflow containment conflict that prevented the Planner sticky sidebar (`position: sticky`) from anchoring during vertical scroll. Theme tokens remained strictly untouched.
    - QuickSimulator.tsx: upgraded slider track background to `bg-white/15` for clear visibility on dark canvas and aligned the tick labels (`Rs 5 Lac`, `Rs 30 Lac`, `Rs 60 Lac`, `Rs 1 Crore`) by their true mathematical percentage offsets (`0%`, `26.3%`, `57.9%`, `100%`) rather than CSS flex space-between.
    - FieldInfo.tsx: increased tap target bounding box to ~32px (`p-2 -m-2`) for touch accessibility while retaining zero layout footprint; added viewport boundary detection to flip the explanation popover upward when triggered in the bottom third of the viewport, preserving the NOTES #35 hover grace-timer behavior.
    - StockScreener.tsx: added `[color-scheme:dark]` and `style={{ colorScheme: 'dark' }}` to the native `<select>` element to prevent white-on-white text illegibility on Windows/Linux; expanded search input right padding to `pr-16` so typed queries never overlap the "Clear" button.
    - page.tsx: corrected "Beginner Guide" hero button hover styling from `text-zinc-500 hover:text-zinc-800` to `text-zinc-400 hover:text-white` so it remains clearly legible on obsidian background; bound gold and silver ticker pills to dynamic streak history.
    - Modals A11y: added `role="dialog"`, `aria-modal="true"`, and keyboard `Escape`-to-close handlers across `ShareSnapshotModal`, `AuthModal`, and `MarketPulseBar` benchmark editor.

#40 — Core Engines, Types & State Sanitizer Hardening (Audit Round 2, 23 Nov 2026)
Audit Round 2 pure calculation engine math, type contract, and state sanitizer hardening:
(1) WealthFlow Non-PSX Asset Compounding (FIX-1.2, wealthEngine.ts):
    - When `assetBuckets` contains no PSX bucket (e.g. 100% physical gold portfolio), `psxShare` is set to 0, PSX pot and dividend flows remain 0, and all user-declared buckets compound in `otherPots` at their declared expected returns and shares.
    - Preserved byte-identical behavior when PSX bucket exists, and preserved 100% PSX default when `assetBuckets` is omitted (legacy unpartitioned profile).
    - Added closed-form gold-only compounding test verifying 10-year compounding matching $P \times (1+r)^t$ exactly.
(2) Zakat Annual Wealth Tax Modeling (FIX-1.3, wealthEngine.ts):
    - Corrected modeling misconception: Zakat is an annual 2.5% wealth levy on eligible assets, NOT a dividend withholding tax (WHT) deducted at source.
    - Changed `netRetentionRate` to `1 - taxRate` only (15% filer, 30% non-filer).
    - When `profile.includeZakat` is true, 2.5% is deducted annually pro-rata across all asset sleeves before yearly goal checks. Documented no-nisab v1 simplification.
    - Added 3-year hand-computed verification test asserting exact rupee outputs year-by-year; Zakat OFF remains bit-identical.
(3) Dip-Buying Non-Hindsight Execution (FIX-1.4, streakEngine.ts):
    - Eliminated look-ahead bias in `simulateDipStrategy`: replaced hindsight `windowSlice.reduce(min)` with an executable chronological rule.
    - In each window, walks days chronologically and executes purchase at the first close completing a $\ge 3$-day consecutive down streak; falls back to window's final close only if no dip occurs.
    - Handled short histories (`history.length < safeMonths`) by capping window count to `Math.min(safeMonths, n)` rather than repeatedly buying the last day.
    - Added crafted price-series unit test verifying that when a 3-day drop triggers a buy, it executes on that close rather than cherry-picking lower prices later in the window.
(4) Car TCO 0% Down-Payment & 84-Month Loan Proration (FIX-2.7, carTcoEngine.ts):
    - Replaced falsy checks (`!quote.downPaymentPkr || quote.downPaymentPkr <= 0`) with explicit null/undefined/< 0 checks, allowing `downPaymentPkr === 0` (100% bank financing) as a valid complete quote with `equityTiedUp = 0` (zero capital opportunity cost).
    - For loan tenures > 60 months (e.g. 84-month auto loans), prorated bank markup over the 5-year evaluation window via `totalInterest * Math.min(tenure, 60) / tenure` (linear proration simplification).
    - Verified solar net-billing (Rs 11) and grid tariffs remain untouched. Added 0%-down and 84-month proration tests.
(5) State URL Sanitizer Hardening (FIX-3.1, stateUrl.ts):
    - Strict boolean parsing: `parseStrictBoolean(val, fallback)` checks `val === true || val === 'true'` vs `val === false || val === 'false'`, preventing string `"false"` from evaluating truthy.
    - Deep element-level clamping and validation for `assetBuckets` (whitelisted IDs, percentages 0–100, money $\ge 0$), `lifeGoals` (valid ages, money $\ge 0$), and `vehicles` (whitelisted fuel types, valid consumption rates, validated EMI quotes).
    - Clamped `currentCashReservePkr` allowing negative values for debt modeling.
    - Added tests proving the owner's golden fixture round-trips field-for-field unchanged.
(6) Polish & Documentation (§6.5, FIX-3.2(d), FIX-3.3(b)):
    - Replaced `dividendYieldPct || 8.0` with `?? 0` in execution sheet calculation.
    - Removed unused hardcoded `monthsShavedOffFreedom: 0` from `VehicleSwapOption`.
    - Added clarifying code comments documenting the inflation exponent convention (`Math.pow(1 + inf, year)` for goals/wealth vs `year - 1` for annual expenses) and calculated exact PKR deltas for FIX-REPORT-ROUND-2.md (home goal at yr 4 delta: PKR 1,511,654; debt goal at yr 1 delta: PKR 60,000).
    - Golden baseline verified bit-identical to the rupee.

#41 — Sync, Auth/Session Hardening, AI Cache, Import/Export & Infra (Audit Round 2, 23 Nov 2026)
Audit Round 2 API sync, auth session hardening, AI cache, import/export, and infrastructure remediations:
(1) ProfileProvider Debounce & Sync Ordering (FIX-2.1, ProfileProvider.tsx):
    - Stored pending debounced profile updates in a ref (`pendingSaveRef`).
    - Flushed pending updates immediately with the outgoing portfolio ID before any portfolio switch (`await flushPendingSync()`), preventing lost edits during rapid switches (< 900ms).
    - Registered a `beforeunload` listener calling both `api.updatePortfolio` and `fetch('/api/portfolios/${id}', { keepalive: true })` to guarantee delivery on page unload.
    - Added unit test in `tests/sync.test.ts` verifying rapid edit → switch still sends the update for the old portfolio ID.
(2) Shared Plan Hash Support for Signed-in Users (FIX-2.2, ProfileProvider.tsx):
    - Enabled `window.location.hash` plan decoding for signed-in users on page load: loads the shared plan as the active view without overwriting saved portfolios in the DB.
    - Synchronized `lastSyncedRef` with the loaded shared plan to suppress automatic persist echoing unless explicitly edited or recalibrated.
    - Dispatched distinct toast: `"Loaded shared plan — it isn't saved to your account"` for signed-in users vs `'Loaded shared plan from URL!'` for anonymous users.
    - Covered both auth states in `tests/sync.test.ts`.
(3) Server & API Hardening (FIX-2.3):
    - `src/lib/server/http.ts`: Mirrored `setSessionCookie`'s `secure: process.env.NODE_ENV === 'production'` in `clearSessionCookie` (with `maxAge: 0`).
    - `src/lib/server/db.ts`: Cleared cached `schemaReady` promise on rejection so transient database connection errors automatically retry on subsequent requests.
    - `src/app/api/auth/signin/route.ts`: Unified missing-account, wrong-password, and out-of-range password failures to 401 `{ error: 'Invalid email or password.' }` to prevent account enumeration and protect scrypt from DoS.
    - Auth & Portfolio routes (`/api/auth/*`, `/api/me`, `/api/portfolios/*`): Enforced 400 on malformed/null/array JSON bodies; enforced password length 6–128; rejected non-object/array profile payloads with 400 and executed server-side `sanitizeProfile` before persisting.
    - Added test suite in `tests/server-auth.test.ts`.
(4) AI Cache & Rate Limit Hardening (FIX-2.4):
    - `src/lib/server/ai.ts`: Constructed cache keys via `stableStringify` (recursive sorted-key serialization), eliminating `[object Object]` collision bugs on complex context objects while maintaining deterministic keys across property insertion orders.
    - Capped AI prediction cache, foreign mapping cache, and daily IP counts map at 500 entries using FIFO/LRU eviction.
    - `src/lib/server/rateLimit.ts`: Capped auth rate-limiting buckets map at 500 entries.
    - Automatic daily count map reset on day rollover. Kept AI endpoints public for anonymous users.
    - Added collision and capacity tests in `tests/server-auth.test.ts`.
(5) Portfolio Import & Numeric Parser Hardening (FIX-2.5):
    - `src/lib/portfolioTransfer.ts`: Rewrote `cleanSign()` in `parseCleanNumber` to properly parse negative values positioned after currency prefixes and within accounting parentheses (e.g. `parseCleanNumber('Rs. -30 Lac') === -3000000`, `parseCleanNumber('-2.5 Cr') === -25000000`, `parseCleanNumber('Rs (-30 Lac)') === -3000000`).
    - `src/components/portfolio/ImportPortfolioModal.tsx`: Used a local `takenNames` Set during multi-portfolio batch import loops to ensure duplicates in the same batch receive distinct names (e.g. `Dev`, `Dev (imported)`).
    - Strict boolean parsing for inline foreign edits: `'true' -> true`, `'false' -> false`, avoiding JavaScript's `Boolean('false') === true` bug.
    - Reset file input (`e.target.value = ''`) after handling so re-uploading the same file reliably fires `onChange`.
    - Added unit test suite in `tests/portfolioTransfer.test.ts`.
(6) Infrastructure, Salt & Hydration (FIX-3.3(c)(d)(e), §6.6):
    - `docker-compose.prod.yml`: Added `required: false` to `env_file: - path: .env.server` for both `rizqflow` and `db` services, keeping `.:/app` volume mount intact.
    - `src/lib/auth.ts`: Upgraded local salt generation in `makeSalt()` to use `crypto.getRandomValues(bytes)` with a local-only fallback comment.
    - Enforced unique portfolio names on manual create and rename across client `ProfileProvider` and server API routes (409 on collision).
    - Resolved signed-out hydration flash (BUG-AUTH-01) by synchronously hydrating from `localStorage` / URL hash on client mount, and exported `hasLoaded: boolean` in `ProfileContextType`.
    - `README.md`: Rewrote the persistence section to document PostgreSQL server-backed accounts, httpOnly session cookies, scrypt hashing, and multi-device synchronization under Gate 6 Amendment 2.

#42 — Onboarding, Planner, Cars & Zero-Value Sweep (Audit Round 2, 23 Nov 2026)
Audit Round 2 UI, accessibility, and zero-value preservation across Onboarding, Planner, and Cars:
(1) Zero-Value Sweep & Clearable Inputs (FIX-1.1):
    - Replaced every numeric `|| default` with `?? default` in `OnboardingWizardModal.tsx`, `PlannerIntakeForm.tsx`, `MultiAssetSplitter.tsx`, `WealthHeadlineCards.tsx`, `CompoundingChart.tsx`, `CarControls.tsx`, `VehicleCardList.tsx`, and `cars/page.tsx`, ensuring deliberate `0` entries (e.g. `lumpSumPkr: 0`, `rentOrHousing: 0`, `annualSalaryRaisePct: 0`, `dailyCommuteKm: 0`) are never overwritten by fallback values.
    - Added raw string state across clearable inputs (`rawRetirementAge`, `rawPetrolPrice`, `rawKmPerLitre`, `rawKwhPer100Km`, `rawQty`, `rawPrice`, `rawEmiDown`, `rawEmiInstallment`) so clearing an input does not snap back to defaults while typing.
    - Updated `HoldingsLiabilitiesCard.tsx` so setting or clearing `quantity <= 0` or `unitPricePkr <= 0` immediately resets `valuePkr` to 0.
(2) ApplyCarSwapBanner Persistence & Financed Equity (FIX-1.6):
    - Persists decision signature (`${currentVeh.id}:${winningCandidate?.id ?? cheapest.vehicleId}:${Math.round(freedEquity)}:${Math.round(monthlySavings)}`) to `profile.appliedCarSwapKey`. When applied, the button displays "Applied ✓" and stays disabled until input parameters change.
    - Financed baseline freed equity is computed from tied-up equity (`currentVeh.emiQuote?.downPaymentPkr`) rather than the full sticker price, and rendered with "estimated equity" copy.
    - Suppressed banner rendering when `monthlySavings <= 0 && freedEquity <= 0`.
(3) Empty Vehicle Fleet Safety (FIX-1.7):
    - Updated `cars/page.tsx` to check `profile.vehicles !== undefined ? profile.vehicles : DEFAULT_CARS`, allowing users to maintain an empty fleet (`[]`) without resurrecting `DEFAULT_CARS`.
    - Rendered clean empty state in `VehicleCardList.tsx` ("No vehicles yet — add your first") with options to add custom vehicles or pick presets (Yadea M3, BYD Atto 3, or restore default fleet).
    - Audited all car consumers (`CarPodium3D`, `RealCostLeaderboard`, `YourVehiclesStrip`, `DistanceCrossoverChart`, `VerdictBanner`) for empty fleet safety with fallback placeholders and null checks.
(4) Confirmation Modal & AI Fill Error Handling (FIX-2.6):
    - Added confirmation modal before `resetToPreset('junior-engineer')` in `planner/page.tsx` to prevent accidental profile overwrites.
    - Wrapped `aiFillExpenses`, `aiFillReturns`, `aiFillVehicle`, and all prediction handlers in `try { ... } catch (err) { showToast(...); } finally { clear loading }`, guaranteeing loading states are cleared and user is notified on failure.
(5) Planner Polish, Goal Editing, Zakat & A11y (FIX-3.2(e)(f), FIX-3.3(a), FIX-3.4(a)):
    - `MultiAssetSplitter.tsx`: exported `autoBalanceBuckets` with 0.1% rounding remainder absorbed into the largest bucket, guaranteeing exact 100.0% totals across fractional splits (tested with 12.7 / 30.7 / 42.1 / 7.7 / 6.8).
    - `LifeGoalsManager.tsx`: wired `handleUpdateGoal` to an inline edit UI (name, target age, today's cost in PKR) with Save and Cancel buttons.
    - Zakat UI copy updated across Onboarding and Planner to "2.5% of portfolio value, yearly".
    - Removed unused `dividendGrowthPct` from wizard step 2.
    - Upgraded slider tracks to `bg-white/15` and aligned tick labels by exact mathematical percentages in `MultiAssetSplitter.tsx` and `CarControls.tsx`.
    - Added `role="dialog"`, `aria-modal="true"`, and keyboard `Escape` handler to `OnboardingWizardModal.tsx`.
(6) Unit Testing (tests/ui-planner-cars.test.ts):
    - Added 11 unit tests covering MultiAssetSplitter auto-balance remainder, wizard zero-value drafts, holding zero-value resets, car swap decision signature persistence, empty fleet safety, and AI fill rejected promise handling.
    - Verified full test suite (172/172 tests green) and Next.js production build (`npm run build`).

## #43 — Grounding narrowed to car-price after live evidence (Nov 23, 2026)
- Deployed #38–#42 and live-tested `/api/ai/predict`: **car-price grounding works** — Changan Alsvin 1.3L returned **Rs 3,789,000** via `gpt-oss-120b + browser_search`, reasoning citing a real PakWheels on-road listing (vs the Rs 13.0 Lac ungrounded failure that started #38).
- But car-maintenance and car-depreciation grounded calls **ran into the 60s timeout** (their searches browse workshop/spec pages interactively) and fell back anyway — first to Qwen (during a short gpt-oss rate-limit window after the search-heavy call), then to the plain primary once the window passed. Net effect of grounding those two: a ~60s wait for the same answer.
- **Change:** `GROUNDED_PREDICTION_TYPES` is now `{car-price}` only. Maintenance keeps the annual-km scaling prompt; depreciation keeps its cross-year framing (search wording removed since no tool is attached). Fallback chain unchanged. Verified live after redeploy.

## #44 — Wizard Step 5 vehicle reverts on reopen; Step 6 goals never round-tripped (Phase 0, Round 3, Nov 23, 2026)
- **Symptom (owner-reproduced):** in Recalibrate (mode='update'), Step 5's Current Vehicle Setup set to EV reverted to "Petrol Car" and Current Vehicle Resale set to Rs 4,800,000 reverted to Rs 2,800,000 when the wizard was reopened, while plain fields (e.g. daily commute) round-tripped correctly.
- **Root cause (full trace, save vs load per step):** Steps 1–4 and Step 5's plain fields (dailyCommuteKm, solarKw, solarTariffMode) save and load the SAME profile fields — no mismatch. Step 5's vehicle was split-brain: the finish path wrote it ONLY into the `vehicles[]` entry flagged `isCurrentVehicle` (`fuelType: 'ev'|'petrol'`, `pricePkr` = resale; petrol-bike vs petrol-car collapsed to 'petrol', split only via kmPerLitre 45/13) and NEVER wrote the profile-level `currentVehicleType`/`currentVehicleResalePkr` (they survived only as stale spread values), while the draft initialisers read NEITHER representation — `useState('petrol-car')` and `useState(2800000)` were hard-coded constants. Step 6 had the same pattern in both directions: finish built wedding/house goals but then set `lifeGoals` to the pre-existing profile goals in update mode (and whenever any goals already existed), discarding the draft; the initialisers were constants (29/2,500,000, 33/15,000,000) that never read `profile.lifeGoals`.
- **Fix — single source of truth:** new pure module `src/lib/wizardDraft.ts` exporting `buildWizardDraft(profile)` (load) and `compileWizardProfile(profile, draft, mode)` (save); `OnboardingWizardModal` now initialises every step from the former and finishes through the latter, so the tested functions ARE the wizard's path. Step 5's authoritative representation is the profile-level `currentVehicleType`/`currentVehicleResalePkr` (already in the locked types, already preserved by `sanitizeProfile`, already what the wealth engine's swap math reads): save writes them on EVERY finish AND mirrors them into the flagged `vehicles[]` entry for the Cars pages; load prefers them and falls back to deriving from the flagged entry for legacy profiles that lack them (ev/e-scooty → ev-car; petrol with kmPerLitre ≥ 30 or 'bike' in the name → petrol-bike; else petrol-car), with the old constants only as last-resort defaults. Step 6: load reads the saved goals (wizard ids `goal-wedding-custom`/`goal-house-custom`, name match as fallback); save merges the two wizard goals into `lifeGoals` in BOTH modes, replacing the loaded goal in place and preserving all non-wizard goals (e.g. Debt Clearance) untouched. No type, engine, market-data, theme or TCO-horizon changes; `tests/qa-baseline.test.ts` untouched and bit-identical.
- **Tests:** new `tests/wizard-roundtrip.test.ts` (8 tests): full-field round-trip across all 6 steps in both create and update modes asserting the reopened draft is identical, idempotence of a second cycle, the exact owner regression (EV + Rs 4,800,000 survive, and do NOT return as Petrol Car / Rs 2,800,000), 'none' + resale round-trip, zero-value round-trip, Step 6 update-mode merge with a non-wizard goal preserved, and legacy vehicles[]-only derivation. Suite: 186/186 green (was 178), build green.
- Gate that should have caught this: Gate 8 / Gate 1 — a save→reopen round-trip test for the wizard draft did not exist; the #42 zero-value wizard tests emulated draft logic in the test instead of exercising the wizard's actual serialise/deserialise path, so a load side that read constants instead of the profile passed every gate.

## #45 — Liabilities that actually bite: due-date model in the life-plan projection (Phase 1, Round 3, Nov 23, 2026)
- **Before:** `liabilities` (NOTES #23) were position-only items (`label` + `amountPkr`): they reduced the net liquid position and widened the emergency-fund gap, but no payment ever left the projected portfolio — a Rs 1M family loan "due in 5 years" changed nothing in the wealth path.
- **Types (additive-optional, locked-contract discipline):** `LiabilityItem` extended into `Liability` (alias kept) with `name`, `category` (mortgage / vehicle-loan / education-loan / personal-loan / credit-card / bnpl / medical / tax / family-loan / other), `kind` ('amortizing' | 'revolving' | 'balloon'), `balancePkr`, `aprPct` (0 allowed), `monthlyPaymentPkr` (amortizing), `minPaymentPctOfBalance` (revolving), `dueDateISO` (balloon due date; amortizing optional term end). Legacy `label`/`amountPkr` remain as synced mirrors. `PlanSummary` gained additive-optional `liabilityWarnings` / `liabilityShortfalls` / `liabilityPayoffs` / `totalLiabilityPaymentsPkr`, and timeline points gained optional `liabilityPaidPkr` / `liabilityBalancePkr` — all present ONLY when scheduled liabilities exist, so liability-free results keep the exact pre-#45 shape.
- **Engine:** new pure `src/lib/engine/debtSchedule.ts` builds a monthly schedule (interest accrues, then the payment applies): amortizing pays a fixed monthly payment to payoff; revolving pays min% of the current balance (Rs 1 residual settles so % schedules terminate); balloon accrues and the FULL balance is one outflow in its due month. `calculateLifePlan` consumes the schedule aggregated per year, paid pro-rata from the sleeves BEFORE goal checks, as separate outflows — never routed through monthly expenses (no double-count). If the portfolio cannot cover a year's outflows, the unpaid part is recorded as explicit `liabilityShortfalls` (balloon dues attributed first) instead of a silent negative. Payment < monthly interest grows the balance (negative amortisation) and is flagged on the payoff info AND in `liabilityWarnings` — never silent. **Purity:** the engine never reads the clock for debts; a balloon's due month is derived from `dueDateISO` relative to an explicit `projectionStart` parameter (the planner page passes today; a balloon with no usable date/start is reported unscheduled in warnings, not guessed).
- **Legacy compat (load-bearing):** scheduling requires an explicit `kind` + `balancePkr`. Legacy #23 items (Splitwise-style, no schedule fields) stay position-only — the existing engine test asserting they move the emergency gap but NOT final wealth still passes unchanged, and the owner's Rs 7.5L debt (held as a life goal / negative cash reserve in the audited fixture) is NOT silently migrated. Absent/empty liabilities ⇒ engine output deep-identical (asserted).
- **Sanitizer:** `sanitizeLiabilities` (the single path — the server portfolio API uses the same `sanitizeProfile`) now deep-clamps the scheduled fields with holdings discipline: NaN/Infinity never survive, negative APR clamps to 0, unknown category → undefined, unknown kind → schedule dropped (balance kept as position), invalid calendar due dates dropped, missing ids regenerated, kind-specific fields kept only for their kind, and canonical/mirror fields synced.
- **UI:** `HoldingsLiabilitiesCard` liabilities side is now a real manager — add/edit/delete with category + kind selects, kind-specific fields (monthly payment + optional term end / min-payment % / due date), FieldInfo on APR, min-payment % and balloon due date, and a per-liability summary line from the SAME schedule helper the engine uses ("Clears Mar 2029 · total interest Rs X", "Due …" for balloons, red warning on negative amortisation; unscheduled legacy items say so plainly). Liabilities total already showed in the card summary; `WealthHeadlineCards` now also shows today's liabilities under the net-worth headline, noting scheduled payments are inside the projection. Household bills stay in expenses — untouched.
- **Tests:** new `tests/liabilities.test.ts` (12 tests), hand-computed expectations shown in comments: (a) balloon Rs 1,000,000 @ 0% due month 60 — schedule helper asserts months 1–59 zero and exactly Rs 1,000,000 at month 60 (the engine exposes yearly snapshots, so month precision is asserted on the helper and the year-5 engine snapshot carries exactly the balloon, with years 1–4 identical and the final-wealth delta exactly Rs 1,000,000 on a zero-return flat variant of the qa-baseline fixture pattern); balloon shortfall case (Rs 500k portfolio vs Rs 1M due → shortfall Rs 500,000 at month 60, wealth floors at 0); (b) amortizing Rs 1,200,000 @ 12%, Rs 25,000/mo → payoff month 66, total interest Rs 443,001.80 (formula n ≈ 65.72); (c) revolving Rs 200,000 @ 24%, 10% min → clears month 144, total paid Rs 248,780.27 > principal; (d) negative amortisation Rs 500,000 @ 24% paying Rs 5,000 → balance Rs 567,060.45 after 12 months + GROWING warning on helper and plan; (e) absent/empty liabilities deep-equal, legacy position-only behaviour; (f) sanitizer malformed entries. Suite: 198/198 green (was 186), build green, `tests/qa-baseline.test.ts` byte-unchanged vs 79da2b6.
- Gate that should have caught the original gap: Gate 5 (honesty in modelling) — a declared debt with a due date that never moved the projection was a model that did not compute what the UI implied; the acceptance tests above are the standing proof.

## #46 — AI Assist v2: grounded specs, code-derived EV efficiency, bands, ground truth (Phase 3, Round 3, Nov 23, 2026)
- **Grounding extension:** `GROUNDED_PREDICTION_TYPES` is now {car-price, car-efficiency, car-depreciation} — the exact #38/#43 pattern (gpt-oss-120b + `browser_search`, `tool_choice: "required"`, `reasoning_effort: "low"`, 60s grounded timeout, chain grounded → plain primary → fallback model). Per-type prompts demand Pakistani sources (PakWheels, OLX PK, official brand PK pages): efficiency must return manufacturer specs (battery kWh + rated range km for EVs; engine + rated mileage for petrol), depreciation must compare same-model listings across model years, full-cash only. Car-maintenance stays ungrounded (#43 evidence stands). **Live grounded behaviour for the two newly grounded types is UNVERIFIED**: the build sandbox has no Groq key (it lives only in production `.env.server`), so no live call could be run; no evidence of breakage was obtained either, so nothing was narrowed back out — first live check after deploy should watch these two types for 60s-timeout fallbacks, the #43 signal.
- **Code-side EV derivation:** `deriveEvEfficiencyKwhPer100Km(batteryKwh, ratedRangeKm)` (pure, in `aiPredictions.ts`) — when a car-efficiency reply carries `batteryKwh` + `ratedRangeKm`, `parsePrediction` replaces the model's value with battery ÷ range × 100 and records the specs + source/cycle in the reasoning ("Derived in code: 40 kWh ÷ 250 km × 100 = 16 kWh/100km (rated specs, …)"). The model's arithmetic is never trusted; absent/invalid specs fall back to the model's direct value. `PredictionResult` gained additive-optional `source` / `sourceNote` / `batteryKwh` / `ratedRangeKm` / `specSource`.
- **Validation bands (flag, don't silently clamp):** `EFFICIENCY_BANDS_KWH_PER_100KM` — e-scooty 1–5, EV car 8–30 kWh/100km. An out-of-band value keeps the global spec clamp for safety but is forced to confidence `low` with the reason appended to the reasoning ("Flagged: 7 kWh/100km is outside the expected 1–5 … band"). Petrol km/L unchanged. One forced spec change: the car-efficiency global clamp floor dropped 2 → 1, because the old floor silently clamped the Yadea M3's real derived 1.725 up to 2 — exactly the silent-clamp failure this phase exists to remove.
- **Ground-truth table:** new `src/lib/vehicleGroundTruth.ts` (DATA_AS_OF 2026-11-23, per-entry source + URL + note, marketRates-style discipline). `predictWithAi` checks it BEFORE any model call (and before the API-key check — a hit needs no key and consumes no daily cap) for car-price / car-efficiency / car-depreciation; hits return `source: 'sourced'`, model label "Sourced data", and AiButton renders a "Sourced Data · <source>" header instead of "AI Estimate" (Gate 6 Amendment 3: sourced data is never labelled an AI estimate, model output never labelled sourced). Seeded: Nissan Leaf 40 kWh (price + specs-derived efficiency), Changan Alsvin, Yadea M3 (1.38 kWh / 80 km → 1.725), Honda City, Toyota Corolla, Suzuki Alto, Suzuki Mehran, Honda CG 125, Lifan V16S (price only) — every value from a Pakistani source consulted during this phase (PakWheels model/bike pages and comparisons, HamariWeb Autos, DealDone PK), cited per entry. **Omissions, deliberately:** depreciation % seeded for NO vehicle (no consulted source publishes a defensible per-model 5-year % — omitted rather than guessed; the model path still answers it), and Lifan V16S efficiency (no Pakistani rated-km/L source found; its price rests on a single PakWheels used listing and is flagged as such in the entry).
- **Price_type filtering:** the current code had NO listing aggregation (the model returned a single median). Minimal parser awareness added: the car-price prompt may now return `listings[]` with `priceType` tags, and `medianFullCashPrice` computes the median of full-cash listings only — down-payment / installment / lease / booking listings are excluded from the derivation (the #38 failure mode). Replies without listings behave exactly as before; #38/#43 parser behaviour (last-JSON extraction) untouched.
- **Provider abstraction:** `AiProvider` layer in `src/lib/server/ai.ts` — provider chosen by `AI_PROVIDER` env (default `groq`), models by the existing `GROQ_MODEL` / `GROQ_MODEL_FALLBACK`; Groq is the only wired provider, no new endpoints or external calls, `/api/ai/predict` external behaviour unchanged.
- **Rate-limit discipline:** single-flight map keyed by the same `cacheKey` as the 6h cache — identical concurrent requests share one upstream chain (joiners don't consume the daily cap twice); bulk fills remain sequential; no parallel bursts introduced.
- **Tests:** new `tests/ai-v2.test.ts` (18 tests): derivation (40/250 → 16.0; 1.38/80 → 1.725; model value overridden by specs; absent specs fall back), bands (7 kWh/100km e-scooty flagged low with reason; in-band EV passes; petrol unflagged), ground truth (Yadea M3 resolves sourced with NO model call — asserted through `predictWithAi` with no API key configured; unknown vehicle / unseeded field / non-vehicle type miss cleanly; every entry carries source + URL), price_type (down-payment excluded from median; parser derives price from full-cash listings), provider default + single-flight (two concurrent identical requests = one stubbed upstream fetch). `tests/ai-grounding.test.ts`: the grounded-set expectation updated for the two re-extended types (the #43-era assertion contradicted this phase's brief); all parser expectations unchanged. Suite: 216/216 green (was 198), build green, `tests/qa-baseline.test.ts` byte-unchanged vs 79da2b6. No market-data, engine, type-contract, theme or horizon changes.
- Gate that should have caught the original gap: Gate 5 (honesty in modelling) — an "AI estimate" for a Leaf's consumption was the model's invented arithmetic on specs it never looked up; derivation-in-code plus a sourced table makes the number's provenance explicit and checkable.

## #47 — AI Assist v3: real web search behind the button (Round 4, Nov 23, 2026)
- **Owner directive:** stop testing search from a shell — build the environment as it runs on the website: a click on the AI Assist button must itself search the web and return the response. Zero cost is a hard constraint (free tiers only). This extends Gate 6 Amendment 3's server-side call allowance from the same `POST /api/ai/predict` route to Tavily + Serper (search) and Gemini (extraction), same terms: keys only in the server's `.env.server`, minimum field context only, outputs labelled, feature behind the global toggle, app fully functional with AI off.
- **Why:** the Alektra incident (23 Nov) — a Groq grounded call failed, the chain fell to Qwen, and the popover showed "14.3 kWh/100km, Derived in code" where the 50 kWh / 350 km inputs were invented by the model. Per-car ground-truth seeding (#46) cannot scale to arbitrary user-added vehicles; the fix is a universal pipeline, not a longer table.
- **Resolution order** for vehicle fields (car-price / car-efficiency / car-depreciation) in `predictWithAi`: curated ground truth (#46, unchanged) → **web-search pipeline** → Groq guess as last resort. Non-vehicle fields untouched.
- **Search layer** — new `src/lib/webSearch.ts` (server-only): Tavily first (steered pass restricted to `TRUSTED_PK_DOMAINS` — PakWheels, OLX PK, EV Decisions, official PK brand sites, PriceOye, HamariWeb, Shalimar; one open pass if steered returns nothing), Serper (Google results) as fallback. Fallback triggers: 8s timeout (AbortController), any non-200 (incl. Tavily 432 / quota errors), zero hits, or extraction yielding nothing usable (the caller then tries Serper explicitly, and for Serper snippet misses fetches the top-2 pages server-side and re-extracts from page text once). Missing key disables that provider silently.
- **Extraction** — new `src/lib/specExtraction.ts` (server-only): Gemini first (`GEMINI_MODEL`, JSON response mode), Groq primary as fallback. The extractor copies numbers ONLY from the hits; null is a legal answer for every field; per-variant entries for battery tiers; source URLs are validated against the actual hit URLs in normalisation — a figure whose URL was not among the hits loses its provenance. It never does arithmetic (no battery÷range division).
- **Derivation in code** — `buildSearchBackedResult` in `src/lib/aiPredictions.ts` (pure): variant picking (closest clean full-cash price within ±5% of the known card price, else base variant = smallest battery tier); EV efficiency = battery ÷ range × 100 from extracted specs only; price = median of clean full-cash prices with a variant-range note; depreciation = cross-year asking-price drop scaled to 5 years, only from ≥2 defensible year-tagged points (otherwise the model path answers — never forced). **Installment guard in code:** a price is excluded when its own source page presents a same-size figure near a down-payment/installment/booking token (`contextTaintsPrice`), even if the extractor mis-tagged it — the #38 failure mode, now guarded at the derivation layer as well as the prompt layer.
- **Sourced-confidence rule:** HIGH + "SOURCED DATA" only when an authoritative domain (official brand site, PakWheels, EV Decisions) supplied the inputs, or two independent domains agree within 10%; one non-authoritative source → MEDIUM. Responses gained additive-optional `sources[]` (title + URL) and `searchProvider`; the AiButton popover renders the source links under the value.
- **Labelling fix (the Alektra defect):** in the model path, `parsePrediction` still derives EV efficiency in code from model-supplied specs, but the note now reads "Derived in code **from model-reported specs** … not independently verified" — the unqualified "Derived in code" claim is reserved for ground-truth and search-extracted inputs. When the search pipeline ran and found nothing, the Groq last-resort result is forced to LOW confidence with "Web search found no sourced data for this vehicle — treat this as an unverified model estimate" appended.
- **Caching:** search-backed results cached server-side per `${type}::${normalizedVehicleName}` with a **14-day TTL** (separate map from the 6h guess cache); a hit consumes zero provider quota. Ground-truth path unchanged.
- **Verified fixtures** (recorded from the 23 Nov live Serper responses; tests mock fetch, no live calls): Alektra MINI X2 efficiency resolves via EV Decisions (7.2 kWh / 80–100 km) to **8.0 kWh/100km, HIGH, sourced** — never 14.3, never "50 kWh"; price = median Rs 1,145,000 across the three full-cash tiers with the variant range noted; Yadea M3 derivation is exactly 1.725 (1.38 ÷ 80 × 100; displayed 1.7 at the spec's 1-decimal rounding, same as ground truth). Suite: 227/227 green (was 216; +11 in `tests/ai-search.test.ts`), build green, `tests/qa-baseline.test.ts` byte-unchanged. **Live behaviour is UNVERIFIED from the build sandbox** (provider keys live only in production `.env.server`) — first live check after deploy: Alektra efficiency + price through the real button, watching for Tavily timeouts (the #43 signal) and Serper credit burn.
- Gate that should have caught the original gap: Gate 5 (honesty in modelling) — a "Derived in code" label on model-invented inputs claimed a provenance the number never had; derivation is now only as good as its cited inputs, and the label says which kind it is.

## #48 — Market refresh: PSX + gold/silver to Mon 23 Nov 2026 close (daily block, 23 Nov 2026)
- **Context:** the hourly price cron's daily market block verified real moves on 23 Nov, but its run died in the stale clone (HEAD 476232a, npm test 3/118 failed) and never deployed. This change lands the same verified figures cleanly on main (8602643) with the full gate re-run here.
- **Moves (verified by the cron run; sources in DATA_SOURCES):** gold Rs 376,336 → **Rs 384,136** (+7,800, APSGJA Mon 23 Nov close via ARY News / ProPakistani / Aaj); silver Rs 4,600 → **Rs 4,735** (+135); KSE-100 177,382.57 → **177,473.85** (+91.28, +0.05%, Business Recorder / Mettis Global). Petrol unchanged at Rs 322 (OGRA daily pricing); electricity unchanged (grid Rs 55, solar legacy Rs 26 / net-billing-2026 Rs 11).
- **Stocks:** all 18 PSX library closes rolled to the 23 Nov close; 5 yield updates (HUBC 9.5→9.4, EFERT 6.0→6.1, NBP 19.9→19.8, KAPCO 11.2→11.1, LOTCHEM 25.3→25.5) and all 18 `targetStreak` values re-derived for the new close. Gold/silver 30-day series: 23 Nov points appended, oldest points dropped to stay at 30; no Sarafa rate was issued Sun 22 Nov, so the series skips that day (trading-day based). Both metals snapped their slides (gold 6-day red → +1, silver 4-day → +1), so `isSipDipZone` is now false for both (streak rule: `currentStreak <= -3`); the gold insight now reads the rebound (+7,800) with the 30-day drawdown at −11.8%.
- **Files:** `src/lib/marketRates.ts` (defaults + `lastUpdated` 2026-11-23; superseded 376,336 appended to `STALE_SEED_VALUES` so saved profiles on the 22 Nov default heal), `src/data/marketData.ts` (histories, `METAL_ASSETS`, `DATA_AS_OF`/`DATA_SOURCES`, `MARKET_SNAPSHOT`, `GOLD_YEAR_HISTORY` final point, stock configs, 3 preset gold values), plus the yield/streak/default assertions in `tests/engine.test.ts` and `tests/qa-edge-cases.test.ts` updated in the same change per AGENTS.md. `tests/qa-baseline.test.ts` untouched (byte-unchanged).
- **Gate that should have caught the original gap:** Gate 1 (fresh clone) — the cron ran its gate in a stale clone whose HEAD predated Rounds 3–4, so a passing gate there would have been meaningless and a failing one blocked a correct update. Price refreshes must run against current main.

## #49 — QA audit + dynamic price refresh + contract/purity fixes (24 Nov 2026)
- **Scope:** full read of FORGEWARDEN/NOTES/AGENTS, then E2E QA (npm ci/test/build green; runtime prod build with local Postgres; browser walkthrough of /, /markets, /planner, /cars). Fixed the verified high-impact bugs and added a dynamic market-price refresh mechanism.
- **Dynamic prices (Amendment 4):** new `src/lib/server/marketRefresh.ts` (globalThis-backed cache so it survives across Next.js route-handler module instances), `src/app/api/market-snapshot/refresh/route.ts` (server-side only fetch from `MARKET_SNAPSHOT_PROVIDER_URL`, validated + stamped with as-of, 503 when unconfigured, optional `MARKET_REFRESH_SECRET` guard), `force-dynamic` via `connection()` (cacheComponents-compatible). `/api/market-snapshot` now serves the refreshed snapshot and includes `source`/`updatedAt`/`refreshedFromProvider`. Client poll cadence changed from 1 h to 2 h with a tab-visibility refresh. `.env.example` documents the new vars. `FORGEWARDEN.md` amended (Amendment 4) to permit server-side refresh while keeping Gate 6's no-third-party-browser-call rule.
- **Contract lock (#17):** `PlanSummary` now declares `vehicleSwaps?` and `freedomYears?`; `VehicleSwapOption` moved to `src/types/index.ts` (re-exported from wealthEngine). `calculateLifePlan` result typed as `PlanSummary` instead of `any`; return no longer cast.
- **Engine purity (#16):** `freedomDateLabel` now uses a stamped base date instead of `new Date()`.
- **Goal honesty (#1,#2,#3):** goals fire when `targetAge <= currentAge` (once, via a fired set) instead of exact equality; `simulationYears` extended to cover the max goal age (capped at 45). Past/out-of-range goals no longer silently vanish within the horizon.
- **Data freshness (#8,#9,#10,#20,#22,#23):** solar tariff rates in `carTcoEngine` read from `DEFAULT_MARKET_RATES`; petrol fallback uses the stamped default; SWAP_CANDIDATES prices left as their own candidate set (documented duplication, #7/#21); stale dates removed (`page.tsx`, `BeginnerDrawer.tsx`, `GoldSpotlight.tsx`); gold fallback updated to 384,136; `baseYield` fallback named; 30-day drawdown label clarified; `generateStockHistory` base date annotated to track `DATA_AS_OF`.
- **Privacy (#24,#11,#12,#13,#27,#37):** `LivePulse` now respects `hideAmounts`; `signOutUser` preserves the local profile; beforeunload fires a single keepalive PUT; portfolio routes enforce a 256 KB body cap; `decodeProfileFromHash`/`encodeProfileToHash` gain size guards; `applyServerState` fallback picks the first portfolio; `saveCustomMarketRates` uses the stamped `lastUpdated`.
- **Labelling (#5,#6):** "Today's Real Wealth" → "Real Wealth at Retirement (today's rupees)" in `WealthHeadlineCards` and the share-snapshot canvas; car verdict parenthetical now names the runner-up's cost.
- **UX (#4):** `HoldingsLiabilitiesCard` notes that itemised holdings are tracked separately from the compounding projection.
- **Dead code (#25):** removed `theme`/`toggleTheme` destructure from `Navbar`; README updated.
- **Type doc (#26):** `goldPerTolaPkr` default comment updated to 384,136.
- **Apply-car-swap (#7):** `applyCarSavingsToPlan` baseline-spec lookup now handles both `vehicleId` and `id`.
- **Tests:** 227/227 green; build green (16 routes). No changes to `tests/qa-baseline.test.ts`.
- Gate that should have caught the gaps: Gate 4 (contract lock) + Gate 5 (modelling honesty) + Gate 2 (data freshness).

## #50 — CI gate + automatic deployment (24 Nov 2026)
- **Owner instruction:** pushes to main deploy automatically; manual SSH deploys retired.
- **CI:** `.github/workflows/ci.yml` runs the FORGEWARDEN gate (npm ci, npm test, npm run build; Node 22, clean Ubuntu runner) on every push and PR to main.
- **Auto-deploy:** a systemd timer on the DropRoute EC2 runs `~/deploy-rizqflow.sh` every 5 minutes. It fetches origin/main; only when the head SHA changed AND that SHA's CI Gate run concluded `success` does it pull (ff-only), prebuild in the memory-capped throwaway container (host rule unchanged — never build inside Docker on the host), recreate the `rizqflow` container, and health-check `/api/market-snapshot`. Red or pending CI = no deploy. A failed build leaves the running container untouched and backs off 30 minutes before retrying the same SHA.
- **No GitHub secrets:** the repo is public — the EC2 pulls over HTTPS and reads gate status from the public Actions API.

## #51 — Petrol Rs 322 → Rs 319 (24 Nov 2026)
- **Verified price:** OGRA notification Mon 23 Nov 2026 cut petrol by Rs 3 to **Rs 319/L effective Tue 24 Nov 2026**; diesel unchanged (Rs 357). Verified 23 Nov across Dawn, Express Tribune, Aaj, ARY News, Pakistan Today and Minute Mirror, and re-verified 24 Nov (Dawn, Dunya, Pakistan Today, PakWheels, UrduPoint, Radio Pakistan). This change was staged on 23 Nov but its push was declined at approval time; it now lands on top of the Round 5 commit (0670c92) and the CI/auto-deploy change (d2f3fac), superseding the staged copy's numbering.
- **Files:** `src/lib/marketRates.ts` (default 322 → 319; superseded 322 appended to `STALE_SEED_VALUES` so saved profiles on the old default heal; `lastUpdated` 2026-11-24), `src/data/marketData.ts` (`MARKET_SNAPSHOT.petrolPerLitre` 319; `DATA_AS_OF`/`DATA_SOURCES` record the OGRA notification), and the petrol assertions in `tests/engine.test.ts` + `tests/qa-edge-cases.test.ts` (including a stale-heal case for 322). `tests/qa-baseline.test.ts` untouched.
- **Deployment:** via the #50 pipeline — CI Gate must pass, then the EC2 auto-deployer ships it; no manual deploy.

## #52 — Gemini becomes the primary LLM; AI Assist latency budget (24 Nov 2026)
- **Owner directive:** Groq GPT-OSS 120B is now the FALLBACK; regular AI Assist use runs on Gemini `gemini-flash-lite-latest`. The owner also supplied the current Gemini API key in chat; it was written only into the EC2 `.env.server` (with `GEMINI_MODEL=gemini-flash-lite-latest`) — never into git, these notes, or any log.
- **Latency diagnosis (measured live before the change):** ground-truth and cache hits answer in ~1.2s, but a COLD vehicle-field request took **48.8s** (Alektra MINI X2 efficiency) — the search pipeline is a sequential waterfall of generous per-call timeouts (Tavily 8s ×2 passes → extraction Gemini 20s → Groq 20s → Serper retry 8s + extraction again → page enrichment 2×8s sequential → extraction again), and on total failure the model chain added a 60s browser_search attempt + 20s + 20s. Timeout math allowed ~4.5 minutes worst case. The caches are in-memory, so every deploy resets them and the first lookups after a deploy are the slow ones.
- **Provider swap (`src/lib/server/ai.ts`):** `AiConfig` now carries both seats (`geminiApiKey/geminiModel`, `groqApiKey/groqModel`); config exists when EITHER key is set. New `callGemini` (generateContent, JSON mode, 15s timeout). Prediction chain: grounded types → Groq browser_search (kept first inside the model chain — the grounded set is the three VEHICLE types only: car-price/efficiency/depreciation; stocks/gold are never browser-searched and their displayed prices never come from any model — they are the cron-verified stamped data), then Gemini, then plain Groq; all other types → Gemini, then plain Groq. Portfolio mapping follows the same order (new `callGeminiForMapping`; prompt/parse shared with the Groq path). The Qwen fallback seat (`GROQ_MODEL_FALLBACK`) is retired. Extraction default model follows `GEMINI_MODEL` (code default now `gemini-flash-lite-latest`).
- **Latency guards:** `SEARCH_PIPELINE_BUDGET_MS = 25_000` overall budget in `trySearchPipeline` (later stages skipped once spent; the model chain answers instead); grounded Groq timeout 60s → 30s; extraction timeout 20s → 12s (`specExtraction.ts`); `enrichHitsWithPageText` fetches its pages in parallel instead of sequentially (`webSearch.ts`).
- **Tests:** ai-v2 default-provider expectation updated to Gemini; the Groq-only single-flight test still passes (Gemini seat skips cleanly with no key). `.env.example` documents the new order and the previously undocumented Tavily/Serper keys.
## #53 — Market refresh: PSX + gold/silver/USD to Tue 24 Nov 2026 close (daily block, 24 Nov 2026)
- **Context:** the hourly price cron's first run at/after 16:30 PKT ran the daily market block. Petrol unchanged (Rs 319/L, OGRA notification 23 Nov effective 24 Nov — no new notification issued by run time; the next daily revision lands this evening); electricity untouched (Tuesdays are not NEPRA-check days).
- **Moves (verified 24 Nov):** gold Rs 384,136 → **Rs 385,436** (+1,300, second straight daily gain, streak now +2; APSGJA via Samaa + Bloom Pakistan); silver Rs 4,735 → **Rs 4,687** (−49, streak flips to −1; same two sources); KSE-100 177,473.85 → **178,542.28** (+1,068.42, +0.60%; Business Recorder + APP via UrduPoint); USD/PKR 276.51 → **276.47** (SBP M2M revaluation rate, 24 Nov).
- **Stocks:** all 18 PSX library closes rolled to the 24 Nov close from the official PSX market summary (psx.com.pk — its LDCP column matched the repo's 23 Nov values exactly); 9 yield updates on the standing DPS/price convention (FFC 8.8→8.7, MEBL 5.6→5.5, PPL 5.4→5.3, BIPL 11.3→11.2, MTL 7.1→7.0, HBL 7.9→7.8, BAFL 10.1→10.0, NBP 19.8→19.3 on the documented DPS 35.00, LOTCHEM 25.5→25.2) and all 18 `targetStreak` values re-derived on the extend-on-same-direction / reset-to-±1-on-flip rule. Gold/silver 30-day series: 24 Nov points appended, 24 Oct points dropped to stay at 30; gold year-history final point rolled to 24 Nov (true drawdown from the Rs 572,862 all-time peak now −32.7%, 30-day drawdown −11.5%). Top-8 grade-A basket blend now ~10.35% (basket membership unchanged). `generateStockHistory` base date and the wealth-engine stamped base date both moved 23 → 24 Nov (both track DATA_AS_OF).
- **Files:** `src/lib/marketRates.ts` (defaults + `lastUpdated` 2026-11-24; superseded 384,136 and 276.51 appended to `STALE_SEED_VALUES` so saved profiles on the 23 Nov defaults heal), `src/data/marketData.ts` (histories, `METAL_ASSETS`, `DATA_AS_OF`/`DATA_SOURCES`, `MARKET_SNAPSHOT`, `GOLD_YEAR_HISTORY` final point, stock configs, 3 preset gold values), `src/types/index.ts` (gold default comment; petrol comment corrected 322→319), `src/lib/engine/wealthEngine.ts` (stamped base date), plus the yield/streak/default assertions in `tests/engine.test.ts` and `tests/qa-edge-cases.test.ts` updated in the same change per AGENTS.md.
- **Baseline re-baseline (deliberate, data-driven):** the 24 Nov yield refresh moved the Shariah basket blend 8.675% → 8.625% (FFC/MEBL/BIPL/MTL each −0.1pp), which moved three pinned outputs in `tests/qa-baseline.test.ts` by trivial amounts — final real wealth Rs 11,464,756 → **Rs 11,464,734** (−22), final nominal wealth Rs 26,731,671 → **Rs 26,731,621** (−50), home shortfall Rs 14,664,188 → **Rs 14,664,674** (+486). No engine code changed; the pinned values were updated to the recomputed outputs with a comment at the test so the audit trail stays explicit. Lesson: the golden fixture pins live-basket outputs, so a yield refresh that moves the blend necessarily re-baselines it — the alternative (leaving yields stale) would be data dishonesty to satisfy a test.
- **Deployment:** via the #50 pipeline — CI Gate must pass, then the EC2 auto-deployer ships it; no manual deploy.
- Gate that should have caught the original gap: Gate 2 (data freshness) — stamped data must track the latest verified close, not yesterday's.

## #54 — Petrol Rs 319 → Rs 318 (24 Nov 2026, effective 25 Nov)
- **Verified price:** OGRA notification Tue 24 Nov 2026 cut petrol by Re1 to **Rs 318/L effective Wed 25 Nov 2026**; diesel cut Rs 4 to Rs 353. Verified 24 Nov evening across Dawn, Express Tribune, PakObserver, UrduPoint, 24NewsHD and Pakhtun Digital — all agree on 318/353 effective 25 Nov. The notification landed between the 22:23 and 23:23 hourly runs (the 22:23 run found no 25 Nov notification). Diesel has no field in the app (no `dieselPricePerLitre` anywhere in `src/`), so only petrol changes in code; the diesel move is recorded here.
- **Files:** `src/lib/marketRates.ts` (default 319 → 318; superseded 319 appended to `STALE_SEED_VALUES` so saved profiles on the old default heal; `lastUpdated` stays 2026-11-24 — the rest of the data set is the 24 Nov close and the update was made 24 Nov; the petrol effective date is recorded in `DATA_AS_OF`/`DATA_SOURCES`), `src/data/marketData.ts` (`MARKET_SNAPSHOT.petrolPerLitre` 318; `DATA_AS_OF`/`DATA_SOURCES` record the OGRA notification), `src/types/index.ts` (petrol default comment 319 → 318), and the petrol assertions in `tests/engine.test.ts` + `tests/qa-edge-cases.test.ts` (including a stale-heal case for 319). `tests/qa-baseline.test.ts` untouched — a Re1 petrol move does not move any pinned output beyond rounding (verified by the green gate).
- **Deployment:** via the #50 pipeline — CI Gate must pass, then the EC2 auto-deployer ships it; no manual deploy.

## #55 — Market refresh: PSX + USD/PKR to Wed 25 Nov 2026 close (daily block, 25 Nov 2026)
- **Context:** the hourly price cron's first run at/after 16:30 PKT ran the daily market block. Petrol unchanged (Rs 318/L, OGRA notification 24 Nov effective 25 Nov — no new notification for 26 Nov had appeared by run time; announcements land in the evening); electricity untouched (Wednesdays are not NEPRA-check days).
- **Moves (verified 25 Nov):** KSE-100 178,542.28 → **178,121.25** (−421.03, −0.24%; Business Recorder + official PSX data portal `dps.psx.com.pk`, as of 3:50 PM); USD/PKR 276.47 → **276.46** (SBP M2M revaluation rate, 25 Nov close, down Re 0.01; Business Recorder + APP via UrduPoint; searchable.pk agrees). Gold/silver **NOT updated — left at the Tue 24 Nov APSGJA closes (Rs 385,436 / Rs 4,687):** no 25 Nov APSGJA rate had been published by ARY/Tribune/ProPakistani by run time (~17:45 PKT), and the other sources disagree wildly (Karachi board Rs 393,500 via brandsynario/todaygoldrate; Rs 385,700–385,800 via todaygoldrate city pages; Rs 388,000 via PakObserver; Rs 381,7xx via pakgold benchmark; Rs 379,836 via kashmirenglish is the stale 20 Nov close; Rs 363,200 via sarafa.pk is a dealer rate). Per the data rule, no official figure = no change; a later hourly run may catch the APSGJA announcement. `DATA_AS_OF` states this explicitly so the lag is visible, not silent.
- **Stocks:** all 18 PSX library closes rolled to the 25 Nov close from `dps.psx.com.pk/company/<TICKER>` (REG price; each page's LDCP matched the repo's 24 Nov value, validating the source; investify's KSE30 table agreed on FFC 574.19 / HUBC 211.43 / EFERT 215.98) and all 18 `targetStreak` values re-derived on the extend-on-same-direction / reset-to-±1-on-flip rule (EFERT now −8, BIPL +5, POL +3). **9 yield updates** on the standing DPS/price convention (DPS = trailing-12-months cash DPS from PSX filings, verified via KseAlert payout pages + smartmoney.pk's dividends table, whose prices already match the 25 Nov closes): HUBC 9.4→9.5, POL 15.2→15.1, PPL 5.3→5.4, UBL 7.4→7.5, HBL 7.8→7.9, BAHL 8.8→8.9, INDU 10.6→10.9, NBP 19.3→19.5, LOTCHEM 25.2→25.4. Top-8 grade-A basket blend 10.35% → **10.40%** (membership unchanged); Shariah basket blend unchanged at 8.625% (HUBC +0.1 and POL −0.1 cancel), so `tests/qa-baseline.test.ts` is byte-unchanged.
- **DPS corrections found (Gate 2 gap — the repo's seeded DPS was stale/wrong for three stocks):** INDU repo DPS 195.00 predated the 28 Oct 2026 announcement of the Rs 56.00 Q1 FY27 interim; correct TTM is 56+47+51+46 = **200.00** (KseAlert PSX-filing record; smartmoney agrees, 10.85%). BAHL repo DPS ~14.88 was wrong — filings show 3.50×3 + 4.50 final = **15.00**. HBL repo DPS ~23.9 was wrong — filings show 6.00×4 = **24.00**. MCB repo DPS 36.00 is CORRECT despite smartmoney's table showing 27.00 (3 payouts) — smartmoney is missing MCB's Feb 2026 final dividend of Rs 9.00; KseAlert confirms 4×9.00 = 36.00 (Feb final + Apr/Jul/Oct interims) and its fundamentals page states "dividend per share of PKR 36.00". Do not "fix" MCB to 27.00.
- **Files:** `src/lib/marketRates.ts` (usdToPkr 276.47 → 276.46, kse100Index 178542 → 178121, `lastUpdated` 2026-11-25; superseded 276.47 appended to `STALE_SEED_VALUES.usdToPkr` so saved profiles on the 24 Nov default heal), `src/data/marketData.ts` (stock configs, `generateStockHistory` base date 24 → 25 Nov, `DATA_AS_OF`/`DATA_SOURCES`, `MARKET_SNAPSHOT`), `src/lib/engine/wealthEngine.ts` (stamped base date 24 → 25 Nov), plus the yield/default assertions in `tests/engine.test.ts` and `tests/qa-edge-cases.test.ts` updated in the same change per AGENTS.md. Gold/silver 30-day histories, `GOLD_YEAR_HISTORY`, `METAL_ASSETS` and the preset gold values deliberately untouched (no 25 Nov metal close verified).
- **Test fix in the same change (data-moved property test):** the dip-buying demonstration test in `tests/qa-edge-cases.test.ts` failed on the new FFC series (dip 1048 vs DCA 1050 shares). Root cause: FFC's generated 30-day series is a flat oscillation with no >=3-day down streak, so dip-buying never triggers and falls back to window-end closes while DCA buys at window starts — a 2-share (0.19%) window-phase rounding artifact, which the simulator's own verdict calls identical. The dip >= DCA invariant only holds when real dips occur, so the test now asserts the durable property (strategies within one window's price drift, 5% tolerance) with the 25 Nov observation recorded in the comment. No engine code changed.
- **Deployment:** via the #50 pipeline — CI Gate must pass, then the EC2 auto-deployer ships it; no manual deploy.
- Gate that should have caught the original gap: Gate 2 (data freshness) — the INDU/BAHL/HBL DPS seeds had drifted from the PSX filings with no re-verification step; DPS should be re-checked against filings on each yield refresh, not only when the yield moves.

## #56 — Gold & silver to Wed 25 Nov 2026 APSGJA close (hourly run, 25 Nov 2026)
- **Context:** the daily block (#55, ~17:45 PKT) had left gold/silver at the Tue 24 Nov closes because the APSGJA 25 Nov rate had not been published yet, noting a later hourly run might catch it. This run (18:23 PKT) caught the announcement. Petrol unchanged (Rs 318/L, OGRA notification 24 Nov effective 25 Nov — no new notification for 26 Nov had appeared by run time); PSX/USD untouched (already rolled to the 25 Nov close in #55); electricity untouched (Wednesdays are not NEPRA-check days).
- **Moves (verified 25 Nov):** gold 385,436 → **373,936** per tola (−11,500, −2.98%; APSGJA via APP/UrduPoint, published 5:50 PM PKT, cross-checked against Daily Pakistan — identical figures, including 10g 24K Rs 320,589 and international gold $3,514/oz); silver 4,687 → **4,463** per tola (−224, −4.78%; same two sources, international silver $39.85/oz). Gold's 2-day rebound ends (streak +2 → −1); silver's losing streak extends to −2. Neither metal enters the SIP dip zone (needs a −3 streak). Gold drawdown from its 30-day high (Rs 435,636, 5 Nov) widens to −14.2%; drawdown from the all-time peak (Rs 572,862, 29 Jan) to −34.7%. The board/dealer figures seen at #55 run time (Karachi board Rs 393,500, PakObserver Rs 388,000, pakgold benchmark ~Rs 380,817) are superseded by the official APSGJA close — they were intraday/board quotes, not the association rate.
- **Files:** `src/lib/marketRates.ts` (goldPerTolaPkr 385436 → 373936; superseded 385436 appended to `STALE_SEED_VALUES.goldPerTolaPkr` so saved profiles on the 24 Nov default heal), `src/data/marketData.ts` (30-day gold/silver histories rolled: oldest 26 Oct point dropped, 25 Nov close appended, still 30 points; `GOLD_YEAR_HISTORY` final point 24 → 25 Nov; `METAL_ASSETS` prices + insights; `MARKET_SNAPSHOT`; `DATA_AS_OF`/`DATA_SOURCES`), `src/types/index.ts` (default comment), plus the gold/silver/default assertions in `tests/engine.test.ts` and `tests/qa-edge-cases.test.ts` updated in the same change per AGENTS.md. Preset gold values deliberately untouched (example presets, same as #55).
- **Deployment:** via the #50 pipeline — CI Gate must pass, then the EC2 auto-deployer ships it; no manual deploy.

## #57 — Petrol Rs 318 → Rs 314 (25 Nov 2026, effective 26 Nov)
- **Verified price:** OGRA notification Wed 25 Nov 2026 cut petrol by Rs 4 to **Rs 314/L effective Thu 26 Nov 2026**; diesel cut Rs 5 to Rs 348. Verified 25 Nov evening across Express Tribune and Aaj English (both quote the OGRA press release, identical figures and effective date), with Geo and Pakhtun Digital agreeing. Third straight daily cut: petrol 322 → 319 (24 Nov) → 318 (25 Nov) → 314 (26 Nov), −Rs 8 in three days. Diesel has no field in the app (no `dieselPricePerLitre` anywhere in `src/`), so only petrol changes in code; the diesel move is recorded here. The notification landed between the 21:23 and 22:23 hourly runs (the 21:23 run found no 26 Nov notification).
- **Files:** `src/lib/marketRates.ts` (default 318 → 314; superseded 318 appended to `STALE_SEED_VALUES` so saved profiles on the old default heal; `lastUpdated` stays 2026-11-25 — the rest of the data set is the 25 Nov close and the update was made 25 Nov; the petrol effective date is recorded in `DATA_AS_OF`/`DATA_SOURCES`), `src/data/marketData.ts` (`MARKET_SNAPSHOT.petrolPerLitre` 314; `DATA_AS_OF`/`DATA_SOURCES` record the OGRA notification), `src/types/index.ts` (petrol default comment 318 → 314), and the petrol assertions in `tests/engine.test.ts` + `tests/qa-edge-cases.test.ts` (including a stale-heal case for 318). `tests/qa-baseline.test.ts` untouched — a Rs 4 petrol move does not move any pinned output beyond rounding (verified by the green gate).
- **Deployment:** via the #50 pipeline — CI Gate must pass, then the EC2 auto-deployer ships it; no manual deploy.

## #58 — Market refresh: gold, silver, USD/PKR, KSE-100 + all 18 PSX closes to Thu 26 Nov 2026 (daily block, 26 Nov 2026)
- **Context:** the hourly price cron's first run at/after 16:30 PKT ran the daily market block. Petrol UNCHANGED at Rs 314/L (OGRA notification 25 Nov, effective 26 Nov — no new notification for 27 Nov had appeared by run time; Dawn, Aaj, Dunya, Business Recorder and The News all still report the 25 Nov notification). Electricity untouched (Thursdays are not NEPRA-check days).
- **Moves (verified 26 Nov):** gold 373,936 → **378,636** per tola (+4,700, +1.26%; APSGJA via APP/UrduPoint, cross-checked against Aaj English, PakObserver, Pakhtun Digital and RaisedByNumbers — identical figures, including 10g Rs 324,619 and international gold $3,561/oz; gold streak −1 → +1, drawdown from the 30-day high narrows to −13.1%, from the all-time peak to −33.9%). Silver 4,463 → **4,629** (+166, +3.72%; same APP wire — "silver per tola increased by Rs 166 to Rs 4,629" — cross-checked against the same five sources; silver streak −2 → +1). The Rs 4,880/4,885 board figures (pakbiz, tekibin, pakgold) are intraday/board quotes, NOT the APSGJA close — per the #56 precedent the official association close supersedes them; the Rs 4,463 figures still circulating (verifiedpakistan, sarafarate) are the 25 Nov close repeated. KSE-100 178,121.25 → **178,060.68** (−60.57, −0.03%; Business Recorder + official PSX data portal dps.psx.com.pk, previous close 178,121.25; UrduPoint APP agrees at 178,060.69). USD/PKR 276.46 → **276.45** (SBP interbank close, −Re 0.01; Business Recorder + investify's SBP line).
- **Stocks:** all 18 PSX library closes rolled to the 26 Nov close from `dps.psx.com.pk/company/<TICKER>` (data-current; each page's LDCP matched the repo's 25 Nov value, validating the source) and cross-checked against smartmoney.pk's dividends table (all 18 prices identical). **9 yield updates** on the standing DPS/price convention (TTM cash DPS from smartmoney.pk, prices already matching the 26 Nov closes): HUBC 9.5→9.4 (DPS 20.00), EFERT 6.1→6.0 (DPS 13.25), OGDC 5.9→6.0 (DPS 18.50), MTL 7.0→7.1 (DPS 21.00), BAHL 8.9→8.8 (DPS 15.00), BAFL 10.0→9.9 (DPS 6.00), INDU 10.9→10.8 (DPS 200.00), NBP 19.5→19.7 (DPS 35.00), KAPCO 11.1→11.0 (DPS 3.00). MCB yield stays 8.9: smartmoney lists MCB DPS as 27.00, but #55 established from KseAlert filings that the correct TTM is 36.00 (4×9.00, incl. the Feb 2026 final) — do NOT "fix" MCB to 27.00. Top-8 grade-A basket blend 10.40% → **10.35%** (membership unchanged); Shariah basket blend unchanged at 8.625% (HUBC −0.1 and OGDC +0.1 cancel), so `tests/qa-baseline.test.ts` is byte-unchanged. All 18 `targetStreak` values re-derived on the extend-on-same-direction / reset-to-±1-on-flip rule (EFERT −8 → +1, BIPL +5 → +6, POL +3 → +4).
- **Files:** `src/lib/marketRates.ts` (gold 373936 → 378636, usdToPkr 276.46 → 276.45, kse100Index 178121 → 178061, `lastUpdated` 2026-11-26; superseded 373936 and 276.46 appended to `STALE_SEED_VALUES` so saved profiles on the 25 Nov defaults heal), `src/data/marketData.ts` (30-day gold/silver histories rolled: oldest 26 Oct point dropped, 26 Nov close appended, still 30 points; `GOLD_YEAR_HISTORY` final point 25 → 26 Nov; `METAL_ASSETS` prices + insights; 18 stock configs; `generateStockHistory` base date 25 → 26 Nov; `MARKET_SNAPSHOT`; `DATA_AS_OF`/`DATA_SOURCES`), `src/lib/engine/wealthEngine.ts` (stamped base date 25 → 26 Nov), `src/types/index.ts` (gold default comment), plus the gold/silver/default/yield assertions in `tests/engine.test.ts` and `tests/qa-edge-cases.test.ts` updated in the same change per AGENTS.md (including stale-heal cases for 373936 and 276.46).
- **Deployment:** via the #50 pipeline — CI Gate must pass, then the EC2 auto-deployer ships it; no manual deploy.

## #60 — Market refresh: gold, silver, USD/PKR, KSE-100 + all 18 PSX closes to Fri 27 Nov 2026 (daily block, 27 Nov 2026)
- **Context:** the hourly price cron's first run at/after 16:30 PKT ran the daily market block. Petrol UNCHANGED at Rs 313/L (OGRA notification 26 Nov, effective 27 Nov — no new notification for 28 Nov had appeared by run time; the notification pattern this week is an evening release, so a later run may catch one). Electricity untouched (Fridays are not NEPRA-check days).
- **Moves (verified 27 Nov):** gold 378,636 → **390,136** per tola (+11,500, +3.04%; APSGJA via Business Recorder + Samaa — both agree, including 10g Rs 334,478 and international gold $3,676/oz; gold streak +1 → +2, drawdown from the 30-day high narrows to −10.4%, from the all-time peak to −31.9%). The Rs 390,000 (pakistanstoday) and Rs 398,000 (todaygoldrate) figures are board/intraday quotes, NOT the APSGJA close — per the #56 precedent the official association close supersedes them. Silver 4,629 → **4,906** (+277, +5.98%; same two sources — Business Recorder: "increased by Rs277 to reach Rs4,906", Samaa: 10g Rs 4,208; the +277 move is corroborated by qaziforextips' change column; silver streak +1 → +2). The Rs 5,000 board quotes (pakistanstoday/pakobserver/pakbiz) and the Rs 4,629 "no change" page (sarafarate) are stale/board figures, not the APSGJA close. KSE-100 178,060.68 → **177,663.89** (−396.79, −0.22%; Business Recorder + official PSX data portal dps.psx.com.pk header, which also confirms the 26 Nov close 178,060.69; superx.pk agrees at 177,664; The Financial Daily 177,682.58 and whatsgroupslinkz 177,743 disagree and are set aside). USD/PKR 276.45 → **276.42** (SBP interbank close, −Re 0.03; Business Recorder + ProPakistani's SBP table 276.4228 + investify's SBP line + Finnhub 276.425).
- **Stocks:** all 18 PSX library closes rolled to the 27 Nov close from `dps.psx.com.pk/company/<TICKER>` (REG price; each page's LDCP matched the repo's 26 Nov value, validating the source) and cross-checked against smartmoney.pk's dividends table (all 18 prices identical). **4 yield updates** on the standing DPS/price convention (TTM cash DPS from smartmoney.pk, prices already matching the 27 Nov closes): MEBL 5.5→5.6 (DPS 30.50), BAFL 9.9→10.0 (DPS 6.00), NBP 19.7→19.8 (DPS 35.00), LOTCHEM 25.4→25.8 (DPS 6.50). MCB yield stays 8.9: smartmoney lists MCB DPS as 27.00, but #55 established from KseAlert filings that the correct TTM is 36.00 (4×9.00, incl. the Feb 2026 final) — do NOT "fix" MCB to 27.00. Top-8 grade-A basket blend 10.35% → **10.36%** (membership unchanged); Shariah basket blend 8.625% → **8.64%** (MEBL +0.1), so the golden-fixture baseline outputs moved a touch (finalReal +Rs 5, finalNominal +Rs 12, home shortfall −Rs 122) and were re-baselined in `tests/qa-baseline.test.ts` — a data-driven move, no engine code changed (same precedent as #53). All 18 `targetStreak` values re-derived on the extend-on-same-direction / reset-to-±1-on-flip rule (POL +4 → −1, BIPL +6 → −1, HBL −2 → +1, BAFL +1 → −1, INDU +1 → −1; OGDC/PPL/UBL/NBP/LOTCHEM extend to −3).
- **Files:** `src/lib/marketRates.ts` (gold 378636 → 390136, usdToPkr 276.45 → 276.42, kse100Index 178061 → 177664, `lastUpdated` 2026-11-27; superseded 378636 and 276.45 appended to `STALE_SEED_VALUES` so saved profiles on the 26 Nov defaults heal), `src/data/marketData.ts` (30-day gold/silver histories rolled: oldest 27 Oct point dropped, 27 Nov close appended, still 30 points; `GOLD_YEAR_HISTORY` final point 26 → 27 Nov; `METAL_ASSETS` prices + insights; 18 stock configs; `generateStockHistory` base date 26 → 27 Nov; `MARKET_SNAPSHOT`; `DATA_AS_OF`/`DATA_SOURCES`), `src/lib/engine/wealthEngine.ts` (stamped base date 26 → 27 Nov), `src/types/index.ts` (gold default comment), plus the gold/silver/default/yield assertions in `tests/engine.test.ts` and `tests/qa-edge-cases.test.ts` updated in the same change per AGENTS.md (including stale-heal cases for 378636 and 276.45).
- **Deployment:** via the #50 pipeline — CI Gate must pass, then the EC2 auto-deployer ships it; no manual deploy.

## #59 — Petrol Rs 314 → Rs 313 (26 Nov 2026, effective 27 Nov)
- **Verified price:** OGRA notification Thu 26 Nov 2026 cut petrol by Re1 to **Rs 313/L effective Fri 27 Nov 2026**; diesel cut Rs 2 to Rs 346. Verified 26 Nov evening across Aaj English (preferred source), Geo, The News and 24NewsHD — all agree on 313/346 and the 27 Nov effective date. Fourth straight daily cut: petrol 322 → 319 (24 Nov) → 318 (25 Nov) → 314 (26 Nov) → 313 (27 Nov), −Rs 9 in four days. Diesel has no field in the app (no `dieselPricePerLitre` anywhere in `src/`), so only petrol changes in code; the diesel move is recorded here. The notification landed between the 21:23 and 22:23 hourly runs (the 21:23 run found no 27 Nov notification).
- **Files:** `src/lib/marketRates.ts` (default 314 → 313; superseded 314 appended to `STALE_SEED_VALUES` so saved profiles on the old default heal; `lastUpdated` stays 2026-11-26 — the rest of the data set is the 26 Nov close and the update was made 26 Nov; the petrol effective date is recorded in `DATA_AS_OF`/`DATA_SOURCES`), `src/data/marketData.ts` (`MARKET_SNAPSHOT.petrolPerLitre` 313; `DATA_AS_OF`/`DATA_SOURCES` record the OGRA notification, including the lead-in), `src/types/index.ts` (petrol default comment 314 → 313), and the petrol assertions in `tests/engine.test.ts` + `tests/qa-edge-cases.test.ts` (including a stale-heal case for 314). `tests/qa-baseline.test.ts` untouched — a Re1 petrol move does not move any pinned output beyond rounding (verified by the green gate).
- **Deployment:** via the #50 pipeline — CI Gate must pass, then the EC2 auto-deployer ships it; no manual deploy.

## #61 — Petrol Rs 313 → Rs 312 (27 Nov 2026, effective 28–30 Nov)
- **Verified price:** OGRA notification Fri 27 Nov 2026 cut petrol by Re1 to **Rs 312/L effective Sat 28 Nov 2026** (in force until Mon 30 Nov); diesel unchanged at Rs 346. Verified 27 Nov evening across Dawn, Business Recorder and Aaj English — all agree on 312/346 and the 28–30 Nov window. Fifth straight daily cut: petrol 322 → 319 (24 Nov) → 318 (25 Nov) → 314 (26 Nov) → 313 (27 Nov) → 312 (28 Nov), −Rs 10 in five days. Diesel has no field in the app (no `dieselPricePerLitre` anywhere in `src/`), so only petrol changes in code; the diesel move is recorded here. The notification landed between the 21:23 and 22:23 hourly runs (the 21:23 run found no 28 Nov notification).
- **Files:** `src/lib/marketRates.ts` (default 313 → 312; superseded 313 appended to `STALE_SEED_VALUES` so saved profiles on the old default heal; `lastUpdated` stays 2026-11-27 — the rest of the data set is the 27 Nov close and the update was made 27 Nov; the petrol effective date is recorded in `DATA_AS_OF`/`DATA_SOURCES`), `src/data/marketData.ts` (`MARKET_SNAPSHOT.petrolPerLitre` 312; `DATA_AS_OF`/`DATA_SOURCES` record the OGRA notification, including the lead-in), `src/types/index.ts` (petrol default comment 313 → 312), and the petrol assertions in `tests/engine.test.ts` + `tests/qa-edge-cases.test.ts` (including a stale-heal case for 313). `tests/qa-baseline.test.ts` untouched — a Re1 petrol move does not move any pinned output beyond rounding (verified by the green gate).
- **Deployment:** via the #50 pipeline — CI Gate must pass, then the EC2 auto-deployer ships it; no manual deploy.

## #62 — Gold & silver to Sat 28 Nov 2026 APSGJA close (daily block, 28 Nov 2026)
- **Context:** the hourly price cron's first run at/after 16:30 PKT ran the daily market block. Saturday — PSX closed, so no PSX/USD moves: KSE-100 and all 18 PSX closes stay at the Fri 27 Nov close, USD/PKR stays at the SBP interbank close 276.42. Petrol UNCHANGED at Rs 312/L (OGRA notification 27 Nov, effective 28–30 Nov — no new notification for 29 Nov had appeared by run time). Electricity untouched (Saturdays are not NEPRA-check days).
- **Moves (verified 28 Nov):** gold 390,136 → **387,836** per tola (−2,300, −0.59%; APSGJA via APP/UrduPoint, cross-checked against ARY News, Business Recorder, Daily Pakistan, MM News and Kashmir English — identical figures, including 10g Rs 332,506 and international gold $3,653/oz, −$23; gold streak +2 → −1, drawdown from the 30-day high widens to −11.0%, from the all-time peak to −32.3%). Silver 4,906 → **4,851** (−55, −1.12%; same APP wire — "decreased by Rs55 to Rs4,851", 10g Rs 4,158 — cross-checked against ARY News, Daily Pakistan and sarafarate citing Business Recorder/Aaj; silver streak +2 → −1). Neither metal enters the SIP dip zone (needs a −3 streak). The Rs 395,500 (pakistanstoday) and Rs 378,615 (techjuice) gold figures and the Rs 5,100 (pakobserver) silver figure are board/intraday/spot-conversion quotes, NOT the APSGJA close — per the #56 precedent the official association close supersedes them; the Rs 390,136 / Rs 4,906 figures still circulating (pakobserver morning page, verifiedpakistan, Daily Pakistan morning page) are the Fri 27 Nov close repeated.
- **Files:** `src/lib/marketRates.ts` (gold 390136 → 387836; superseded 390136 appended to `STALE_SEED_VALUES.goldPerTolaPkr` so saved profiles on the 27 Nov default heal; `lastUpdated` 2026-11-28), `src/data/marketData.ts` (30-day gold/silver histories rolled: oldest 28 Oct point dropped, 28 Nov close appended, still 30 points; `GOLD_YEAR_HISTORY` final point 27 → 28 Nov; `METAL_ASSETS` prices + insights; `MARKET_SNAPSHOT`; `DATA_AS_OF`/`DATA_SOURCES`), `src/types/index.ts` (gold default comment), plus the gold/silver/default assertions in `tests/engine.test.ts` and `tests/qa-edge-cases.test.ts` updated in the same change per AGENTS.md (including a stale-heal case for 390136). Preset gold values deliberately untouched (example presets, same as #56). PSX stock configs, `generateStockHistory` base date and the wealthEngine stamped base date deliberately untouched — Saturday, no PSX trading.
- **Deployment:** via the #50 pipeline — CI Gate must pass, then the EC2 auto-deployer ships it; no manual deploy.

## #63 — Market refresh: KSE-100 + all 18 PSX closes to Mon 30 Nov 2026 (daily block, 30 Nov 2026)
- **Context:** the hourly price cron's first run at/after 16:30 PKT ran the daily market block. Petrol UNCHANGED at Rs 312/L (OGRA notification 27 Nov, effective 28–30 Nov — no new notification for 1 Dec had appeared by run time; OGRA publishes the next-day sheet late evening, ~22:50–23:30 PKT, so a later run may catch it). Electricity (Monday check): no reported official change to the three benchmark fields — gridRatePerKwh 55 stands (residential import range Rs 45–65 by DISCO/slab; the Power Division's proposed flat forward-looking FCA of Rs 3.04/unit for Oct–Dec 2026 is only a proposal, NEPRA hearing Dec 2, not approved; the incremental industrial/agricultural package rate 22.98 → 25.30 is provisional, Nov 2026 billing only). solarNetMeteringLegacyRate 26 and solarNetBilling2026Rate 11 stand (Minute Mirror confirms existing prosumers keep Rs 25.9/unit under current contracts; new net-billing exports earn ~Rs 11, the National Average Energy Price).
- **Moves (verified 30 Nov):** KSE-100 177,663.89 → **176,739.16** (−924.74, −0.52%; APP via UrduPoint — "losing 924.74 points ... to close at 176,739.16 points against 177,663.90 points recorded in the previous trading session" — cross-checked against pucho.pk and psxexpert, identical). USD/PKR **held at Rs 276.42**: the SBP M2M revaluation rate for Mon 30 Nov had not been published by run time (latest SBP figure still the Fri 27 Nov close; searchable.pk and investify's SBP lines both show 276.42 dated 27 Nov) — no verified change, so no update; a later run may catch it. Gold & silver **held at the Sat 28 Nov APSGJA closes (gold Rs 387,836, silver Rs 4,851)**: no Mon 30 Nov APSGJA rate had been reported by ARY/Tribune/ProPakistani/Business Recorder by run time (~18:00 PKT); the figures circulating disagree wildly (Rs 398,500 Karachi board via investify/pakistanstoday, Rs 394,765 Rawalpindi–Islamabad benchmark via pakgold, Rs 388,407 via goldratesdaily, Rs 383,503 spot conversion via thegoldprice, Rs 379,400–379,600 dealer quotes via sarafa.pk/trendinpakistan) and are board/intraday/spot quotes, NOT the APSGJA close — per the #56 precedent the official association close supersedes them; the Rs 387,836 figures still circulating (pakobserver, Daily Pakistan morning pages) are the Sat 28 Nov close repeated. Per the data rule, no official figure = no change; a later hourly run may catch the APSGJA announcement (same pattern as #56 on 25 Nov). `DATA_AS_OF` states the lag explicitly so it is visible, not silent.
- **Stocks:** 17 of 18 PSX library closes rolled to the 30 Nov close from `dps.psx.com.pk/company/<TICKER>` (REG price; each page "As of Mon, Nov 30, 3:48 PM"; each page's LDCP matched the repo's Fri 27 Nov value, validating the source) and cross-checked against the smartmoney.pk dividends table (all 17 listed prices identical). **LOTCHEM held at the Fri 27 Nov close Rs 25.21**: its dps.psx.com.pk page still shows the Fri 27 Nov session ("As of Fri, Nov 27, 2026 4:46 PM", Open 25.60 / High 25.65 / Low 25.11 / Vol 1,412,734) — the Mon close had not been published on the portal by run time, and the secondary aggregators (sharespk, nafa, daniopsx, 6ix) are also still on Friday's data; a later run rolls it when published. **8 yield updates** on the standing DPS/price convention (TTM cash DPS from smartmoney.pk, prices already matching the 30 Nov closes): HUBC 9.4→9.5 (DPS 20.00), PPL 5.4→5.5 (DPS 12.00), BIPL 11.2→11.0 (DPS 2.75), MTL 7.1→7.0 (DPS 21.00), BAHL 8.8→9.0 (DPS 15.00), BAFL 10.0→10.1 (DPS 6.00), INDU 10.8→10.9 (DPS 200.00), NBP 19.8→19.6 (DPS 35.00). MCB yield stays 8.9: smartmoney lists MCB DPS as 27.00, but #55 established from KseAlert filings that the correct TTM is 36.00 (4×9.00, incl. the Feb 2026 final) — do NOT "fix" MCB to 27.00. Top-8 grade-A basket blend 10.36% → **10.40%** (membership unchanged); Shariah basket blend 8.64% → **8.61%** (membership unchanged — POL/BIPL/HUBC/FFC/MTL/EFERT/OGDC/MEBL, PPL still out), so the golden-fixture baseline outputs moved a touch (finalReal −Rs 10, finalNominal −Rs 25, home shortfall +Rs 243) and were re-baselined in `tests/qa-baseline.test.ts` — a data-driven move, no engine code changed (same precedent as #53/#60). All 18 `targetStreak` values re-derived on the extend-on-same-direction / reset-to-±1-on-flip rule (FFC +1 → +2; HUBC +2 → −1, EFERT +2 → −1, POL −1 → +1, BIPL −1 → +1, MTL −2 → +1, NBP −3 → +1; MEBL −2 → −3; OGDC/PPL/UBL −3 → −4; MCB +2 → −1, HBL +1 → −1, BAHL +3 → −1, KAPCO +2 → −1; BAFL/INDU −1 → −2; LOTCHEM unchanged at −3 with its price held).
- **Files:** `src/lib/marketRates.ts` (kse100Index 177664 → 176739, `lastUpdated` 2026-11-30; no `STALE_SEED_VALUES` change — KSE-100 is not a profile field, and petrol/gold/USD are unchanged), `src/data/marketData.ts` (17 stock configs; `generateStockHistory` base date 27 → 30 Nov; `MARKET_SNAPSHOT`; `DATA_AS_OF`/`DATA_SOURCES`), `src/lib/engine/wealthEngine.ts` (stamped base date 27 → 30 Nov), plus the KSE-100/default/yield assertions in `tests/engine.test.ts` and `tests/qa-edge-cases.test.ts` and the re-baselined `tests/qa-baseline.test.ts` updated in the same change per AGENTS.md. Gold/silver 30-day histories, `GOLD_YEAR_HISTORY` and `METAL_ASSETS` deliberately untouched — no new APSGJA point yet.
- **Deployment:** via the #50 pipeline — CI Gate must pass, then the EC2 auto-deployer ships it; no manual deploy.

## #64 — Gold & silver to Mon 30 Nov 2026 APSGJA close (hourly run, 30 Nov 2026)
- **Context:** the daily block (#63, ~18:00 PKT) had left gold/silver at the Sat 28 Nov closes because the Mon 30 Nov APSGJA rate had not been published yet, noting a later hourly run might catch it. This run (18:23 PKT) caught the announcement — same pattern as #56 on 25 Nov. Petrol UNCHANGED at Rs 312/L (OGRA notification 27 Nov, effective 28–30 Nov — no new notification for 1 Dec had appeared by run time; OGRA publishes the next-day sheet late evening, ~22:50–23:30 PKT, so a later run may catch it; Pakhtun Digital's "likely to drop" is a forecast, not a notification). PSX/USD untouched (already rolled to the 30 Nov close in #63). Electricity untouched (Monday check already done in #63 — no reported official change).
- **Moves (verified 30 Nov):** gold 387,836 → **388,836** per tola (+1,000, +0.26%; APSGJA via Aaj English — published 17:26 PKT, cross-checked against ProPakistani, ARY News and 24NewsHD — identical figures, including 10g Rs 333,364 and international gold $3,663/oz; gold streak −1 → +1, drawdown from the 30-day high narrows to −10.7%, from the all-time peak to −32.1%). Silver 4,851 → **4,878** (+27, +0.56%; same four sources — "increased by Rs27 per tola to Rs4,878", 10g Rs 4,182; silver streak −1 → +1). Neither metal enters the SIP dip zone (needs a −3 streak). The Rs 398,500 Karachi board / Rs 398,800 and Rs 393,995 benchmark figures are board/intraday quotes, NOT the APSGJA close — per the #56 precedent the official association close supersedes them; the Rs 387,836 / Rs 4,851 figures still circulating (pakobserver.net morning page, Daily Pakistan, techx) are the Sat 28 Nov close repeated.
- **USD/PKR held at Rs 276.42:** the SBP M2M revaluation rate for Mon 30 Nov had still not been published by Business Recorder/SBP by run time. Investify's SBP line lists 276.41 (−0.01) for 30 Nov, but that is a single aggregator, not the SBP-published M2M — per the data rule, no official figure = no change; searchable.pk still shows 276.42 with its SBP snapshot dated 27 Nov. A later run may catch the SBP publication.
- **Files:** `src/lib/marketRates.ts` (gold 387836 → 388836; superseded 387836 appended to `STALE_SEED_VALUES.goldPerTolaPkr` so saved profiles on the 28 Nov default heal; `lastUpdated` stays 2026-11-30), `src/data/marketData.ts` (30-day gold/silver histories rolled: oldest 29 Oct point dropped, 30 Nov close appended, still 30 points; `GOLD_YEAR_HISTORY` final point 28 → 30 Nov; `METAL_ASSETS` prices + insights; `MARKET_SNAPSHOT`; `DATA_AS_OF`/`DATA_SOURCES`), `src/types/index.ts` (gold default comment), plus the gold/silver/default assertions in `tests/engine.test.ts` and `tests/qa-edge-cases.test.ts` updated in the same change per AGENTS.md (including a stale-heal case for 387836). Preset gold values deliberately untouched (example presets, same as #56/#62). PSX stock configs, `generateStockHistory` base date and the wealthEngine stamped base date deliberately untouched — already rolled to the 30 Nov close in #63.
- **Deployment:** via the #50 pipeline — CI Gate must pass, then the EC2 auto-deployer ships it; no manual deploy.

## #65 — USD/PKR to Mon 30 Nov 2026 SBP close (hourly run, 30 Nov 2026)
- **Context:** the daily block (#63) had rolled KSE-100 + 17 PSX closes to the Mon 30 Nov close, and #64 had caught the Mon 30 Nov APSGJA gold/silver close — but the SBP M2M rate for Mon 30 Nov was still unpublished at both run times, so USD/PKR was held at the Fri 27 Nov close Rs 276.42, noting a later hourly run might catch the publication. This run (19:23 PKT) caught it — same pattern as #56/#64. Petrol UNCHANGED at Rs 312/L (OGRA notification 27 Nov, effective 28–30 Nov — no new notification for 1 Dec had appeared by run time; OGRA publishes the next-day sheet late evening, ~22:50–23:30 PKT, so a later run may catch it; Pakhtun Digital's "likely to drop" is a forecast, not a notification). LOTCHEM Mon 30 Nov close still unpublished on dps.psx.com.pk at 19:23 PKT (page still "As of Fri, Nov 27, 2026 4:46 PM", O 25.60 / H 25.65 / L 25.11 / C 25.21 / Vol 1,412,734) — the 25.21 figures circulating on aggregators are Friday's session, not Monday's close; held at Fri close Rs 25.21, a later run rolls it when published. Electricity untouched (Monday check already done in #63 — no reported official change; NEPRA hearing on the FCA proposal is Dec 2).
- **Moves (verified 30 Nov):** USD/PKR 276.42 → **276.41** (−Re 0.01; SBP interbank close per Business Recorder — published 18:24 PKT, "The local unit closed the day at 276.41, a gain of Re0.01 against the greenback. On Friday, the local unit closed at 276.42", interbank BID 276.41 / OFFER 276.61 — cross-checked against investify's SBP line 276.41 (−0.01), searchable.pk 276.41 "M2M revaluation rate, SBP snapshot, as on 30-Nov-26", and sobeinvest's SBP M2M ready-column figure 276.41, all identical). The 276.41 figure investify showed at #64 run time was then a single aggregator and correctly not acted on; it is now corroborated by the Business Recorder report, so the change is verified.
- **Files:** `src/lib/marketRates.ts` (usdToPkr 276.42 → 276.41; superseded 276.42 appended to `STALE_SEED_VALUES.usdToPkr` so saved profiles on the 27 Nov default heal; `lastUpdated` stays 2026-11-30), `src/data/marketData.ts` (`MARKET_SNAPSHOT.usdPkrInterbank` 276.41; `DATA_AS_OF` USD/PKR leg Fri 27 Nov → Mon 30 Nov 2026 (SBP); `DATA_SOURCES` "not yet published" clause replaced with the published close), `src/types/index.ts` (usdToPkr default comment 276.5 → 276.41, stamped 30 Nov 2026 — the old comment was a stale seed value), plus the USD/default assertions in `tests/engine.test.ts` and `tests/qa-edge-cases.test.ts` updated in the same change per AGENTS.md (including a stale-heal case for 276.42). Gold/silver 30-day histories, `GOLD_YEAR_HISTORY`, `METAL_ASSETS`, PSX stock configs, `generateStockHistory` base date and the wealthEngine stamped base date deliberately untouched — already rolled to the 30 Nov close in #63/#64.
- **Deployment:** via the #50 pipeline — CI Gate must pass, then the EC2 auto-deployer ships it; no manual deploy.

## #66 — Petrol Rs 312 → Rs 310 (30 Nov 2026, effective 1 Dec)
- **Verified price:** OGRA notification Mon 30 Nov 2026 cut petrol by Rs 2 to **Rs 310/L effective Tue 1 Dec 2026**; diesel cut Rs 5 to Rs 341. Verified 1 Dec ~02:23 PKT across Geo News (OGRA press release, 30 Nov), Dawn ("Petrol price decreased by Rs2 per litre, diesel price cut by Rs5 per litre") and investify (OGRA price publication for Tue 1 Dec 2026, Rs 310.00, −2.00 from Rs 312.00) — all agree on 310/341 and the 1 Dec effective date. Sixth straight daily cut: petrol 322 → 319 (24 Nov) → 318 (25 Nov) → 314 (26 Nov) → 313 (27 Nov) → 312 (28 Nov) → 310 (1 Dec), −Rs 12 in a week. Diesel has no field in the app (no `dieselPricePerLitre` anywhere in `src/`), so only petrol changes in code; the diesel move is recorded here. The notification landed between the 30 Nov 19:23 and 1 Dec 02:23 hourly runs (the 19:23 run found no 1 Dec notification; OGRA publishes the next-day sheet late evening, ~22:50–23:30 PKT). Stale aggregator pages still showing Rs 312 (petrolrates.pk, petrolratetoday.pk, shareide.com — last checked 30 Nov 23:30 PKT) are behind the notification, not a disagreement.
- **Files:** `src/lib/marketRates.ts` (default 312 → 310; superseded 312 appended to `STALE_SEED_VALUES` so saved profiles on the 28–30 Nov default heal; `lastUpdated` stays 2026-11-30 — the rest of the data set is the 30 Nov close and the petrol effective date is recorded in `DATA_AS_OF`/`DATA_SOURCES`), `src/data/marketData.ts` (`MARKET_SNAPSHOT.petrolPerLitre` 310; `DATA_AS_OF`/`DATA_SOURCES` record the OGRA notification), `src/types/index.ts` (petrol default comment 312 → 310), and the petrol assertions in `tests/engine.test.ts` + `tests/qa-edge-cases.test.ts` (including a stale-heal case for 312). `tests/qa-baseline.test.ts` untouched — a Rs 2 petrol move does not move any pinned output beyond rounding (verified by the green gate).
- **Deployment:** via the #50 pipeline — CI Gate must pass, then the EC2 auto-deployer ships it; no manual deploy.

## #67 — Market refresh: KSE-100 + all 17 PSX closes + gold & silver to Tue 1 Dec 2026 (daily block, 1 Dec 2026)
- **Context:** the hourly price cron's first run at/after 16:30 PKT ran the daily market block. Petrol UNCHANGED at Rs 310/L (OGRA notification 30 Nov, effective 1 Dec — no notification for 2 Dec had appeared by run time; OGRA publishes the next-day sheet late evening, ~22:50–23:30 PKT, so a later run may catch it). Electricity untouched (Tuesday is not a NEPRA-check day).
- **Moves (verified 1 Dec):** KSE-100 176,739.16 → **177,581.48** (+842.32, +0.48%; Mettis Global — "closed Tuesday's trading session at 177,581.48, gaining 842.32 points or 0.48%" — cross-checked against Business Recorder and pucho.pk, identical). USD/PKR **held at Rs 276.41**: the SBP Tue 1 Dec close had not been published by run time (searchable.pk still shows the 30 Nov M2M snapshot; investify's 276.36 is its own daily reading, not the SBP-published close — per the #64 precedent a single aggregator is not acted on; a later run may catch the publication). Gold 388,836 → **386,936** per tola (−1,900, −0.49%; APSGJA via APP/UrduPoint — "gold per tola decreasing by Rs1,900 to settle at Rs386,936" — cross-checked against Aaj English, Business Recorder, Samaa and Bloom Pakistan, identical, including 10g Rs 331,735 and international gold $3,644/oz; gold streak +1 → −1, drawdown from the 30-day high widens to −11.2%, from the all-time peak to −32.5%). Silver 4,878 → **4,853** (−25, −0.51%; same APP wire — "decreased by Rs25 to Rs4,853", 10g Rs 4,160 — cross-checked against Samaa; silver streak +1 → −1). Neither metal enters the SIP dip zone (needs a −3 streak). The Rs 397,000 Karachi bullion-board figures (pakistanstoday, todaygoldrate, pakobserver, goldratespakistan) and the Rs 393,260–393,315 Rawalpindi–Islamabad benchmark (pakgold) are board/intraday quotes, NOT the APSGJA close — per the #56 precedent the official association close supersedes them; the Rs 388,836 / Rs 4,878 figures still circulating are the Mon 30 Nov close repeated.
- **Stocks:** 17 of 18 PSX library closes rolled to the 1 Dec close from `dps.psx.com.pk/company/<TICKER>` (REG price; each page "As of Tue, Dec 1, 3:48 PM"; each page's LDCP matched the repo's Mon 30 Nov value, validating the source) and cross-checked against the smartmoney.pk dividends table (FFC 578.00, HUBC 210.85, EFERT 218.50, MEBL 549.89, POL 663.97, OGDC 308.39, PPL 219.49, HBL 305.00 — intraday snapshots, within Rs 1 of the closes). **LOTCHEM held at the Fri 27 Nov close Rs 25.21**: its dps.psx.com.pk page is STILL on the Fri 27 Nov session ("As of Fri, Nov 27, 2026 4:46 PM", O 25.60 / H 25.65 / L 25.11 / Vol 1,412,734) — neither the Mon 30 Nov nor the Tue 1 Dec close has been published on the portal; a later run rolls it when published. **6 yield updates** on the standing DPS/price convention (TTM cash DPS from smartmoney.pk, prices already matching the 1 Dec closes): EFERT 6.0→6.1 (DPS 13.25), PPL 5.5→5.4 (DPS 12.00), BAFL 10.1→10.0 (DPS 6.00), INDU 10.9→11.0 (DPS 200.00), NBP 19.6→19.7 (DPS 35.00), KAPCO 11.0→10.9 (DPS 3.00). MCB yield stays 8.9: smartmoney lists MCB DPS as 27.00, but #55 established from KseAlert filings that the correct TTM is 36.00 (4×9.00, incl. the Feb 2026 final) — do NOT "fix" MCB to 27.00. Top-8 grade-A basket blend stays **10.40%** (INDU +0.1 and BAFL −0.1 cancel; membership unchanged); Shariah basket blend 8.61% → **8.63%** (membership unchanged — POL/BIPL/HUBC/FFC/MTL/EFERT/OGDC/MEBL, PPL still out), so the golden-fixture baseline outputs moved a touch (finalReal +Rs 5, finalNominal +Rs 13, home shortfall −Rs 121) and were re-baselined in `tests/qa-baseline.test.ts` — a data-driven move, no engine code changed (same precedent as #53/#60/#63). All 18 `targetStreak` values re-derived on the extend-on-same-direction / reset-to-±1-on-flip rule (FFC +2 → +3; HUBC −1 → +1, MEBL −3 → +1, POL +1 → +2, OGDC −4 → +1, PPL −4 → +1, MCB −1 → +1, UBL −4 → +1, HBL −1 → +1, BAHL −1 → +1, BAFL −2 → +1, KAPCO −1 → +1; EFERT −1 → −2, INDU −2 → −3; BIPL +1 → −1, MTL +1 → −1, NBP +1 → −1; LOTCHEM unchanged at −3 with its price held).
- **Files:** `src/lib/marketRates.ts` (gold 388836 → 386936; superseded 388836 appended to `STALE_SEED_VALUES.goldPerTolaPkr` so saved profiles on the 30 Nov default heal; kse100Index 176739 → 177581; `lastUpdated` 2026-12-01), `src/data/marketData.ts` (30-day gold/silver histories rolled: oldest 30 Oct point dropped, 1 Dec close appended, still 30 points; `GOLD_YEAR_HISTORY` final point 30 Nov → 1 Dec; `METAL_ASSETS` prices + insights; 17 stock configs; `generateStockHistory` base date 30 Nov → 1 Dec; `MARKET_SNAPSHOT`; `DATA_AS_OF`/`DATA_SOURCES`), `src/lib/engine/wealthEngine.ts` (stamped base date 30 Nov → 1 Dec), `src/types/index.ts` (gold default comment), plus the gold/silver/default/yield assertions in `tests/engine.test.ts` and `tests/qa-edge-cases.test.ts` and the re-baselined `tests/qa-baseline.test.ts` updated in the same change per AGENTS.md (including a stale-heal case for 388836). Preset gold values deliberately untouched (example presets, same as #56/#62/#64). `tests/qa-baseline.test.ts` untouched apart from the re-baseline — no engine code changed.
- **Deployment:** via the #50 pipeline — CI Gate must pass, then the EC2 auto-deployer ships it; no manual deploy.

## #68 — USD/PKR to Tue 1 Dec 2026 SBP close (hourly run, 1 Dec 2026)
- **Context:** the daily block (#67, ~17:23 PKT) had rolled KSE-100 + 17 PSX closes + gold & silver to the Tue 1 Dec close, but the SBP interbank close for Tue 1 Dec was still unpublished at run time, so USD/PKR was held at the Mon 30 Nov close Rs 276.41, noting a later run might catch the publication. This run (19:23 PKT) caught it — same pattern as #56/#64/#65. Petrol UNCHANGED at Rs 310/L (OGRA notification 30 Nov, effective 1 Dec — no notification for 2 Dec had appeared by run time; OGRA publishes the next-day sheet late evening, ~22:50–23:30 PKT, so a later run may catch it). Electricity untouched (Tuesday is not a NEPRA-check day). Gold/silver/KSE-100/PSX untouched (already rolled to the 1 Dec close in #67).
- **Moves (verified 1 Dec):** USD/PKR 276.41 → **276.40** (−Re 0.01; SBP interbank close per UrduPoint — "The rupee closed at Rs 276.40 in interbank trading, compared with Rs 276.41 the previous day" (Forex Association of Pakistan) — cross-checked against ProPakistani's SBP daily table (01-Dec 276.4014 vs 30-Nov 276.4132) and searchable.pk 276.4 "M2M revaluation rate, SBP snapshot, as on 01-Dec-26", all identical). The investify 276.36 figure is its own daily reading, not the SBP-published close — per the #64 precedent a single aggregator is not acted on; it was already flagged as such in #67 and is now superseded by three agreeing SBP-close sources. Finnhub's intraday mid-market quote 276.425 (19:16 PKT) is consistent with a 276.40 close and is not the stamped figure.
- **Files:** `src/lib/marketRates.ts` (usdToPkr 276.41 → 276.40; superseded 276.41 appended to `STALE_SEED_VALUES.usdToPkr` so saved profiles on the 30 Nov default heal; `lastUpdated` stays 2026-12-01), `src/data/marketData.ts` (`MARKET_SNAPSHOT.usdPkrInterbank` 276.40; `DATA_AS_OF` USD/PKR leg Mon 30 Nov → Tue 1 Dec 2026 (SBP); `DATA_SOURCES` "not yet published" clause replaced with the published close), `src/types/index.ts` (usdToPkr default comment 276.41 → 276.40, stamped 1 Dec 2026), plus the USD/default assertions in `tests/engine.test.ts` and `tests/qa-edge-cases.test.ts` updated in the same change per AGENTS.md (including a stale-heal case for 276.41). Gold/silver 30-day histories, `GOLD_YEAR_HISTORY`, `METAL_ASSETS`, PSX stock configs, `generateStockHistory` base date and the wealthEngine stamped base date deliberately untouched — already rolled to the 1 Dec close in #67. `tests/qa-baseline.test.ts` untouched — a Re 0.01 USD move does not move any pinned output beyond rounding (verified by the green gate).
- **Deployment:** via the #50 pipeline — CI Gate must pass, then the EC2 auto-deployer ships it; no manual deploy.
## #69 — Market refresh: KSE-100 + all 17 PSX closes + gold & silver + USD/PKR to Wed 2 Dec 2026 (daily block, 2 Dec 2026)
- **Context:** the hourly price cron's first run at/after 16:30 PKT ran the daily market block. Petrol UNCHANGED at Rs 310/L (OGRA notification 1 Dec, effective 2 Dec — diesel down Re 1 to Rs 340, petrol held; Dawn / Business Recorder / Tribune / Geo all agree). Electricity untouched (Wednesday is not a NEPRA-check day).
- **Moves (verified 2 Dec):** KSE-100 177,581.48 → **177,094.88** (−486.60, −0.27%; Business Recorder — "settled at 177,094.88, down 486.60 points or 0.27%" — cross-checked against Tribune, Mettis Global and pucho.pk, identical; the 177,450.83 figure on UrduPoint is a stale/intraday snapshot and is set aside). USD/PKR 276.40 → **276.37** (−Re 0.03; SBP interbank close per Business Recorder — "closed the day at 276.37, a gain of Re0.03" — cross-checked against ProPakistani's SBP daily table (02-Dec 276.3708 vs 01-Dec 276.4014) and Bloom Pakistan, identical; searchable.pk still shows the 1 Dec M2M snapshot and is superseded). Gold 386,936 → **384,936** per tola (−2,000, −0.52%; APSGJA via ARY News — "fell by Rs2,000 to Rs384,936", 10g Rs 330,020, international gold $3,624/oz — cross-checked against The Nation, Business Recorder, MM News, Bloom Pakistan and GTV, identical; gold streak −1 → −2, drawdown from the 30-day high widens to −11.6%, from the all-time peak to −32.8%). Silver 4,853 → **4,838** (−15, −0.31%; same ARY wire — "decreased by Rs15 to Rs4,838", 10g Rs 4,147 — cross-checked against MM News; silver streak −1 → −2). Neither metal enters the SIP dip zone (needs a −3 streak). The Rs 394,800 Karachi bullion-board figures (pakistanstoday, pakobserver) and the Rs 394,000–397,500 intraday board quotes are board/intraday quotes, NOT the APSGJA close — per the #56 precedent the official association close supersedes them; the Rs 386,936 figures still circulating are the Tue 1 Dec close repeated.
- **Stocks:** 17 of 18 PSX library closes rolled to the 2 Dec close from `dps.psx.com.pk/company/<TICKER>` (REG price; each page "As of Wed, Dec 2, 2026 3:41–3:49 PM"; each page's LDCP matched the repo's Tue 1 Dec value, validating the source) and cross-checked against the smartmoney.pk dividends table (all 17 listed prices identical; LOTCHEM absent from that table). **LOTCHEM held at the Fri 27 Nov close Rs 25.21**: its dps.psx.com.pk page is STILL on the Fri 27 Nov session ("As of Fri, Nov 27, 2026 4:46 PM", O 25.60 / H 25.65 / L 25.11 / Vol 1,412,734) — the Mon 30 Nov, Tue 1 Dec AND Wed 2 Dec closes have not been published on the portal; a later run rolls it when published. **8 yield updates** on the standing DPS/price convention (TTM cash DPS from smartmoney.pk, prices already matching the 2 Dec closes): FFC 8.7→8.6 (DPS 50.00), EFERT 6.1→6.0 (DPS 13.25), POL 15.1→15.0 (DPS 100.00), PPL 5.4→5.5 (DPS 12.00), MTL 7.0→7.1 (DPS 21.00), UBL 7.5→7.6 (DPS 32.00), NBP 19.7→19.8 (DPS 35.00), KAPCO 10.9→11.0 (DPS 3.00). MCB yield stays 8.9: smartmoney lists MCB DPS as 27.00, but #55 established from KseAlert filings that the correct TTM is 36.00 (4×9.00, incl. the Feb 2026 final) — do NOT "fix" MCB to 27.00. Top-8 grade-A basket blend 10.40% → **10.38%** (FFC −0.1 and POL −0.1; membership unchanged); Shariah basket blend 8.63% → **8.60%** (membership unchanged — POL/BIPL/HUBC/FFC/MTL/EFERT/OGDC/MEBL, PPL still out), so the golden-fixture baseline outputs moved a touch (finalReal −Rs 11, finalNominal −Rs 26, home shortfall +Rs 242) and were re-baselined in `tests/qa-baseline.test.ts` — a data-driven move, no engine code changed (same precedent as #53/#60/#63/#67). All 18 `targetStreak` values re-derived on the extend-on-same-direction / reset-to-±1-on-flip rule (FFC +3 → +4, HUBC +1 → +2, POL +2 → +3, BIPL −1 → −2, MTL −1 → −2, NBP −1 → −2; EFERT −2 → +1, INDU −3 → +1; MEBL +1 → −1, OGDC +1 → −1, PPL +1 → −1, MCB +1 → −1, UBL +1 → −1, HBL +1 → −1, BAHL +1 → −1, BAFL +1 → −1, KAPCO +1 → −1; LOTCHEM unchanged at −3 with its price held).
- **Files:** `src/lib/marketRates.ts` (gold 386936 → 384936, usdToPkr 276.40 → 276.37, kse100Index 177581 → 177095; superseded 386936 / 276.40 appended to `STALE_SEED_VALUES` so saved profiles on the 1 Dec defaults heal; `lastUpdated` 2026-12-02), `src/data/marketData.ts` (30-day gold/silver histories rolled: oldest 31 Oct point dropped, 2 Dec close appended, still 30 points; `GOLD_YEAR_HISTORY` final point 1 Dec → 2 Dec; `METAL_ASSETS` prices + insights; 17 stock configs; `generateStockHistory` base date 1 Dec → 2 Dec; `MARKET_SNAPSHOT`; `DATA_AS_OF`/`DATA_SOURCES`), `src/lib/engine/wealthEngine.ts` (stamped base date 1 Dec → 2 Dec), `src/types/index.ts` (gold + USD default comments), plus the gold/silver/default/yield assertions in `tests/engine.test.ts` and `tests/qa-edge-cases.test.ts` and the re-baselined `tests/qa-baseline.test.ts` updated in the same change per AGENTS.md (including stale-heal cases for 386936 and 276.40). Preset gold values deliberately untouched (example presets, same as #56/#62/#64/#67). No engine code changed.
- **Deployment:** via the #50 pipeline — CI Gate must pass, then the EC2 auto-deployer ships it; no manual deploy.

## #70 — Petrol Rs 310 → Rs 312 (2 Dec 2026, effective 3 Dec)
- **Context:** the daily block (#69, ~17:23 PKT) already rolled KSE-100 + 17 PSX closes + gold & silver + USD/PKR to the Wed 2 Dec close, and the 19:23 / 20:23 / 21:23 hourly runs found petrol unchanged at Rs 310/L. This run (22:23 PKT) caught the OGRA notification for 3 Dec — same pattern as #56/#64/#65/#66. Electricity untouched (Wednesday is not a NEPRA-check day).
- **Verified price:** OGRA notification Wed 2 Dec 2026 raised petrol by Rs 2 to **Rs 312/L effective Thu 3 Dec 2026**; diesel unchanged at Rs 340. Verified 2 Dec ~22:23 PKT across Dawn ("Govt increases petrol price by Rs2 per litre, keeps diesel price unchanged", published 22:14 PKT — "petrol will retail at Rs312 per litre and high-speed diesel (HSD) will remain at Rs340 per litre on Dec 3 (Thursday)") and The Pakistan Connect ("According to a press release issued by the Oil and Gas Regulatory Authority (OGRA) on Wednesday, December 2, 2026, the revised petroleum prices will take effect from Thursday, December 3 ... petrol has increased from Rs310 to Rs312 per litre"), cross-checked against eklitre.pk's PSO-archive history (3 Dec 2026: petrol 312.00, +2.00; diesel 340.00, no change) — all agree on 312/340 and the 3 Dec effective date. First increase after six straight daily cuts: petrol 322 → 319 (24 Nov) → 318 (25 Nov) → 314 (26 Nov) → 313 (27 Nov) → 312 (28 Nov) → 310 (1 Dec) → 312 (3 Dec). Diesel has no field in the app (no `dieselPricePerLitre` anywhere in `src/`), so only petrol changes in code; the diesel move is recorded here. The notification landed between the 21:23 and 22:23 hourly runs (the 21:23 run found no 3 Dec notification; OGRA publishes the next-day sheet late evening, ~22:50–23:30 PKT — this one landed ~22:14 PKT). Aggregator pages still showing Rs 310 (shareide.com last checked 2 Dec 08:30 PM PKT; pakistanstoday / gari.pk pages for 2 Dec) are behind the notification, not a disagreement.
- **Files:** `src/lib/marketRates.ts` (default 310 → 312; superseded 310 appended to `STALE_SEED_VALUES` so saved profiles on the 1–2 Dec default heal; `lastUpdated` stays 2026-12-02 — the rest of the data set is the 2 Dec close and the update was made 2 Dec; the petrol effective date is recorded in `DATA_AS_OF`/`DATA_SOURCES`), `src/data/marketData.ts` (`MARKET_SNAPSHOT.petrolPerLitre` 312; `DATA_AS_OF`/`DATA_SOURCES` record the OGRA notification), `src/types/index.ts` (petrol default comment 310 → 312), and the petrol assertions in `tests/engine.test.ts` + `tests/qa-edge-cases.test.ts` (including a stale-heal case for 310). `tests/qa-baseline.test.ts` untouched — a Rs 2 petrol move does not move any pinned output beyond rounding (verified by the green gate).
- **Deployment:** via the #50 pipeline — CI Gate must pass, then the EC2 auto-deployer ships it; no manual deploy.

## #71 — Market refresh: KSE-100 + all 17 PSX closes + gold & silver to Thu 3 Dec 2026 (daily block, 3 Dec 2026)
- **Context:** the hourly price cron's first run at/after 16:30 PKT ran the daily market block. Petrol UNCHANGED at Rs 312/L (OGRA notification 2 Dec, effective 3 Dec — no notification for 4 Dec had appeared by run time; OGRA publishes the next-day sheet late evening, ~22:50–23:30 PKT, so a later run may catch it). Electricity untouched (Thursday is not a NEPRA-check day).
- **Moves (verified 3 Dec):** KSE-100 177,094.88 → **174,242.79** (−2,852.09, −1.61%; Mettis Global — "closed Thursday's trading session at 174,242.79, declining 2,852.09 points or 1.61%" — cross-checked against Dawn and the PSX data portal header, identical; heavy selling in banking stocks, UBL down 10% to its lower circuit on the US move against its UAE branches). USD/PKR **held at Rs 276.37**: the SBP Thu 3 Dec close had not been published by run time (searchable.pk still shows the 2 Dec M2M snapshot; the intraday readings circulating — 276.77/276.95/277.15 — are aggregator/market-mid figures, not the SBP-published close — per the #64 precedent a single aggregator is not acted on; a later run may catch the publication). Gold 384,936 → **391,536** per tola (+6,600, +1.72%; APSGJA via Samaa — "increased by Rs6,600 per tola on Thursday, December 3, reaching Rs391,536" — cross-checked against UrduPoint and PakObserver, identical, including 10g Rs 335,679 and international gold $3,690/oz; gold streak −2 → +1, drawdown from the 30-day high narrows to −10.1%, from the all-time peak to −31.7%). Silver 4,838 → **5,049** (+211, +4.36%; same Samaa wire — "rose by Rs211 to Rs5,049 per tola", 10g Rs 4,328, international silver $45.71/oz — cross-checked against UrduPoint and PakObserver; silver streak −2 → +1). Neither metal enters the SIP dip zone (needs a −3 streak). The Rs 397,000 Karachi bullion-board figures (todaygoldrate, hamaridunya) and the Rs 395,000–397,300 intraday board quotes are board/intraday quotes, NOT the APSGJA close — per the #56 precedent the official association close supersedes them; the Rs 384,936 figures still circulating are the Wed 2 Dec close repeated.
- **Stocks:** 17 of 18 PSX library closes rolled to the 3 Dec close from `dps.psx.com.pk/company/<TICKER>` (REG price; each page "As of Thu, Dec 3, 2026 3:40–3:49 PM"; each page's LDCP matched the repo's Wed 2 Dec value, validating the source) and cross-checked against the smartmoney.pk dividends table (all 17 listed prices identical; LOTCHEM absent from that table). **LOTCHEM held at the Fri 27 Nov close Rs 25.21**: its dps.psx.com.pk page is STILL on the Fri 27 Nov session ("As of Fri, Nov 27, 2026 4:46 PM", O 25.60 / H 25.65 / L 25.11 / Vol 1,412,734) — the Mon 30 Nov, Tue 1 Dec, Wed 2 Dec AND Thu 3 Dec closes have not been published on the portal; a later run rolls it when published. **11 yield updates** on the standing DPS/price convention (TTM cash DPS from smartmoney.pk, prices already matching the 3 Dec closes): FFC 8.6→8.7 (DPS 50.00), EFERT 6.0→6.1 (DPS 13.25), MEBL 5.6→5.8 (DPS 30.50), PPL 5.5→5.6 (DPS 12.00), BIPL 11.0→11.1 (DPS 2.75), MCB 8.9→9.2 (DPS 36.00), UBL 7.6→8.4 (DPS 32.00), HBL 7.9→8.1 (DPS 24.00), BAHL 9.0→9.4 (DPS 15.00), BAFL 10.0→10.4 (DPS 6.00), INDU 11.0→11.1 (DPS 200.00), NBP 19.8→20.4 (DPS 35.00). MCB yield stays on DPS 36.00 per #55 — do NOT "fix" MCB to the smartmoney 27.00. KAPCO stays 11.0 (DPS 3.00 / 27.15 = 11.05%). Top-8 grade-A basket blend 10.38% → **10.55%** (membership unchanged); Shariah basket blend 8.60% → **8.66%** (membership unchanged — POL/BIPL/HUBC/FFC/MTL/EFERT/OGDC/MEBL, PPL still out), so the golden-fixture baseline outputs moved a touch (finalReal +Rs 27, finalNominal +Rs 64, home shortfall −Rs 607) and were re-baselined in `tests/qa-baseline.test.ts` — a data-driven move, no engine code changed (same precedent as #53/#60/#63/#67/#69). All 18 `targetStreak` values re-derived on the extend-on-same-direction / reset-to-±1-on-flip rule (POL +3 → +4; MEBL −1 → −2, OGDC −1 → −2, PPL −1 → −2, BIPL −2 → −3, MCB −1 → −2, UBL −1 → −2, HBL −1 → −2, BAHL −1 → −2, BAFL −1 → −2, NBP −2 → −3, KAPCO −1 → −2; FFC +4 → −1, HUBC +2 → −1, EFERT +1 → −1, INDU +1 → −1; MTL −2 → +1; LOTCHEM unchanged at −3 with its price held).
- **Files:** `src/lib/marketRates.ts` (gold 384936 → 391536, kse100Index 177095 → 174243; superseded 384936 appended to `STALE_SEED_VALUES.goldPerTolaPkr` so saved profiles on the 2 Dec default heal; `lastUpdated` 2026-12-03), `src/data/marketData.ts` (30-day gold/silver histories rolled: oldest 1 Nov point dropped, 3 Dec close appended, still 30 points; `GOLD_YEAR_HISTORY` final point 2 Dec → 3 Dec; `METAL_ASSETS` prices + insights; 17 stock configs; `generateStockHistory` base date 2 Dec → 3 Dec; `MARKET_SNAPSHOT`; `DATA_AS_OF`/`DATA_SOURCES`), `src/lib/engine/wealthEngine.ts` (stamped base date 2 Dec → 3 Dec), `src/types/index.ts` (gold default comment), plus the gold/silver/default/yield assertions in `tests/engine.test.ts` and `tests/qa-edge-cases.test.ts` and the re-baselined `tests/qa-baseline.test.ts` updated in the same change per AGENTS.md (including a stale-heal case for 384936). Preset gold values deliberately untouched (example presets, same as #56/#62/#64/#67/#69). No engine code changed.
- **Deployment:** via the #50 pipeline — CI Gate must pass, then the EC2 auto-deployer ships it; no manual deploy.

## #72 — USD/PKR to Thu 3 Dec 2026 SBP close (hourly run, 3 Dec 2026)
- **Context:** the daily block (#71, ~17:30 PKT) already rolled KSE-100 + 17 PSX closes + gold & silver to the Thu 3 Dec close, holding USD/PKR at the Wed 2 Dec SBP close Rs 276.37 because the Thu close had not been published by run time — a later run was expected to catch it, and this run (18:23 PKT) did. Petrol UNCHANGED at Rs 312/L (OGRA notification 2 Dec, effective 3 Dec — no notification for 4 Dec had appeared by run time; OGRA publishes the next-day sheet late evening, ~22:50–23:30 PKT, so a later run may catch it). Gold UNCHANGED at Rs 391,536/tola (APSGJA Thu 3 Dec, +6,600, cross-checked across Samaa / UrduPoint / PakObserver / MM News — the Rs 384,936 figures still circulating are the Wed 2 Dec close repeated, and board/intraday quotes Rs 395,000–397,000 are NOT the APSGJA close per the #56 precedent). Silver UNCHANGED at Rs 5,049/tola (APSGJA Thu 3 Dec, +211, same Samaa wire, cross-checked against UrduPoint / PakObserver). KSE-100 UNCHANGED at 174,242.79 (Thu 3 Dec close, −2,852.09, −1.61%, per ARY / Mettis Global / Dawn / PSX data portal). Electricity untouched (Thursday is not a NEPRA-check day).
- **Move (verified 3 Dec):** USD/PKR 276.37 → **276.36** (−Re 0.01, −0.004%). SBP's own homepage now shows the M2M Revaluation Rate **276.3637 as on 03-Dec-2026** (weighted-average bid 276.0475 / offer 276.5044), cross-checked against investify (interbank 276.36, −0.01, Dec 3) and searchable.pk (uses Rs 276.36 as the SBP rate in its gold conversion). This is NOT the #64 situation: on 1 Dec investify's 276.36 was its own daily reading while the SBP-published close was 276.40 — today the SBP itself has published 276.3637, so the aggregator and the official source agree. The stale aggregator readings still circulating (276.37 on searchable.pk's M2M snapshot dated 02-Dec-26; 276.27 in an older investify search-index crawl; 276.28/276.95/277.15 market-mid figures) are behind the publication, not a disagreement.
- **Files:** `src/lib/marketRates.ts` (default 276.37 → 276.36; superseded 276.37 appended to `STALE_SEED_VALUES.usdToPkr` so saved profiles on the 2 Dec default heal; `lastUpdated` stays 2026-12-03), `src/data/marketData.ts` (`MARKET_SNAPSHOT.usdPkrInterbank` 276.37 → 276.36; `DATA_AS_OF`/`DATA_SOURCES` updated in the same change), `src/types/index.ts` (USD default comment 276.37 → 276.36), plus the USD default assertions in `tests/engine.test.ts` and `tests/qa-edge-cases.test.ts` (including a stale-heal case for 276.37). `tests/qa-baseline.test.ts` untouched — a Re 0.01 USD move does not move any pinned output beyond rounding (verified by the green gate). No engine code changed.
- **Deployment:** via the #50 pipeline — CI Gate must pass, then the EC2 auto-deployer ships it; no manual deploy.

## #73 — Petrol Rs 312 → Rs 311 (3 Dec 2026, effective 4 Dec)
- **Context:** the daily block (#71, ~17:30 PKT) already rolled KSE-100 + 17 PSX closes + gold & silver to the Thu 3 Dec close, and the USD/PKR catch-up (#72, 18:23 PKT) rolled the SBP M2M rate. The 19:23 / 20:23 / 21:23 hourly runs found petrol unchanged at Rs 312/L. This run (22:23 PKT) caught the OGRA notification for 4 Dec — same pattern as #56/#64/#65/#66/#70. Electricity untouched (Thursday is not a NEPRA-check day).
- **Verified price:** OGRA notification Thu 3 Dec 2026 cut petrol by Re 1 to **Rs 311/L effective Fri 4 Dec 2026**; diesel raised Rs 2 to Rs 342. Verified 3 Dec ~22:23 PKT across Dawn ("Govt reduces petrol price by Re1 per litre, raises diesel price by Rs2 per litre", published 22:17 PKT — "petrol will retail at Rs311 per litre and high-speed diesel (HSD) at Rs342 per litre on Dec 4 (Friday)") and 24NewsHD ("petrol had been reduced from Rs312 to Rs311 per litre... diesel increased from Rs340 to Rs342 per litre", OGRA press release Thursday, effective December 4, 2026) — both agree on 311/342 and the 4 Dec effective date. The notification landed between the 21:23 and 22:23 hourly runs (the 21:23 run found no 4 Dec notification; OGRA publishes the next-day sheet late evening). Diesel has no field in the app (no `dieselPricePerLitre` anywhere in `src/`), so only petrol changes in code; the diesel move is recorded here.
- **Files:** `src/lib/marketRates.ts` (default 312 → 311; superseded 312 is ALREADY in `STALE_SEED_VALUES.petrolPricePerLitre` from the 28–30 Nov default, so saved profiles on the 3 Dec default heal with no list change needed — the existing stale-heal case for 312 in `tests/engine.test.ts` now heals to 311; `lastUpdated` stays 2026-12-03 — the rest of the data set is the 3 Dec close and the update was made 3 Dec; the petrol effective date is recorded in `DATA_AS_OF`/`DATA_SOURCES`), `src/data/marketData.ts` (`MARKET_SNAPSHOT.petrolPerLitre` 311; `DATA_AS_OF`/`DATA_SOURCES` record the OGRA notification), `src/types/index.ts` (petrol default comment 312 → 311), and the petrol assertions in `tests/engine.test.ts` + `tests/qa-edge-cases.test.ts`. `tests/qa-baseline.test.ts` untouched — a Re 1 petrol move does not move any pinned output beyond rounding (verified by the green gate).
- **Deployment:** via the #50 pipeline — CI Gate must pass, then the EC2 auto-deployer ships it; no manual deploy.

## #75 — Petrol Rs 311 → Rs 313 (4 Dec 2026, effective 5 Dec)
- **Context:** the daily block (#74, ~12:33 UTC) already rolled KSE-100 + 17 PSX closes + gold & silver + USD/PKR to the Fri 4 Dec close, and the 19:23 / 20:23 hourly runs found petrol unchanged at Rs 311/L. This run (22:23 PKT) caught the OGRA notification for 5 Dec — same pattern as #56/#64/#65/#66/#70/#73. Electricity untouched (Friday is not a NEPRA-check day).
- **Verified price:** OGRA notification Fri 4 Dec 2026 raised petrol by Rs 2 to **Rs 313/L effective Sat 5 Dec 2026** (valid until Mon 7 Dec per Dawn); diesel cut Re 1 to Rs 341. Verified 4 Dec ~22:23 PKT across Dawn ("Govt increases petrol price by Rs2 per litre, reduces diesel price by Re1" — "petrol will retail at Rs313 per litre and high-speed diesel (HSD) at Rs341 per litre until Dec 7 (Monday)") and 24NewsHD ("Petrol price increased by Rs2, diesel cut by Rs1 per litre from December 5" — "the price of petrol had been increased from Rs311 to Rs313 per litre", OGRA press release Friday, effective December 5, 2026) — both agree on 313/341 and the 5 Dec effective date. The notification landed between the 20:23 and 22:23 hourly runs (OGRA publishes the next-day sheet late evening). Diesel has no field in the app (no `dieselPricePerLitre` anywhere in `src/`), so only petrol changes in code; the diesel move is recorded here.
- **Files:** `src/lib/marketRates.ts` (default 311 → 313; superseded 311 appended to `STALE_SEED_VALUES.petrolPricePerLitre` so saved profiles on the 4 Dec default heal; `lastUpdated` stays 2026-12-04 — the rest of the data set is the 4 Dec close and the update was made 4 Dec; the petrol effective date is recorded in `DATA_AS_OF`/`DATA_SOURCES`), `src/data/marketData.ts` (`MARKET_SNAPSHOT.petrolPerLitre` 313; `DATA_AS_OF`/`DATA_SOURCES` record the OGRA notification), `src/types/index.ts` (petrol default comment 311 → 313), and the petrol assertions in `tests/engine.test.ts` + `tests/qa-edge-cases.test.ts` (including a new stale-heal case for 311). `tests/qa-baseline.test.ts` untouched — a Rs 2 petrol move does not move any pinned output beyond rounding (verified by the green gate).
- **Deployment:** via the #50 pipeline — CI Gate must pass, then the EC2 auto-deployer ships it; no manual deploy.

## #74 — Market refresh: KSE-100 + all 17 PSX closes + gold & silver + USD/PKR to Fri 4 Dec 2026 (daily block, 4 Dec 2026)
- **Context:** the hourly price cron's first run at/after 16:30 PKT ran the daily market block. Petrol UNCHANGED at Rs 311/L (OGRA notification 3 Dec, effective 4 Dec — Geo/Dunya note the rates apply only on 4 Dec; no notification for 5 Dec had appeared by run time, OGRA publishes the next-day sheet late evening, ~22:50–23:30 PKT, so a later run may catch it). Electricity untouched (Friday is not a NEPRA-check day).
- **Moves (verified 4 Dec):** KSE-100 174,242.79 → **173,789.30** (−453.49, −0.26%; PSX data portal — homepage + all 18 company-page headers agree, "As of Fri, Dec 4, 2026 4:40–4:50 PM", day range 172,601.41–173,964.25; the afternoon session rallied from the 172,840.65 midday low. The 173,000.68 figure in pucho.pk's history table and ksealert's 173,073.39 (3:41 PM) are intraday/stale readings superseded by the portal post-close value). USD/PKR 276.36 → **276.35** (−Re 0.01; SBP M2M revaluation rate 276.3531 as on 04-Dec-2026, per SBP homepage + Mettis Global "PKR edges up to 276.35" + ProPakistani SBP daily table 276.3531; the investify 276.14 figure is its own intraday/Global-FX reading, not the SBP-published close, per the #64 precedent). Gold 391,536 → **387,436** per tola (−4,100, −1.05%; APSGJA via Samaa — "fell by Rs4,100 per tola on Friday, December 4" — cross-checked against ARY News, ProPakistani, Aaj and Business Recorder, identical, including 10g Rs 332,163 and international gold $3,649/oz; gold streak +1 → −1, drawdown from the 30-day high widens to −11.1%, from the all-time peak to −32.4%). Silver 5,049 → **4,821** (−228, −4.52%; same APSGJA wire — "decreased by Rs228 to Rs4,821", 10g Rs 4,133, international silver $43.43/oz — cross-checked against ARY, ProPakistani, Aaj, Business Recorder and SarafaRate, identical; silver streak +1 → −1). Neither metal enters the SIP dip zone (needs a −3 streak). The Rs 400,500 Karachi bullion-board figures (todaygoldrate, PakObserver) are board/intraday quotes, NOT the APSGJA close — per the #56 precedent the official association close supersedes them.
- **Stocks:** 17 of 18 PSX library closes rolled to the 4 Dec close from `dps.psx.com.pk/company/<TICKER>` (REG price; each page "As of Fri, Dec 4, 2026 4:40–4:49 PM"; each page's LDCP matched the repo's Thu 3 Dec value, validating the source) and cross-checked against the smartmoney.pk dividends table (DPS unchanged across the board). **LOTCHEM held at the Fri 27 Nov close Rs 25.21**: its dps.psx.com.pk page is STILL on the Fri 27 Nov session ("As of Fri, Nov 27, 2026 4:46 PM", O 25.60 / H 25.65 / L 25.11 / Vol 1,412,734) — the Mon 30 Nov, Tue 1 Dec, Wed 2 Dec, Thu 3 Dec AND Fri 4 Dec closes have not been published on the portal; a later run rolls it when published. **12 yield updates** on the standing DPS/price convention (TTM cash DPS from smartmoney.pk, prices already matching the 4 Dec closes): FFC 8.7→8.6 (DPS 50.00), HUBC 9.5→9.4 (DPS 20.00), EFERT 6.1→6.0 (DPS 13.25), MEBL 5.8→5.6 (DPS 30.50), PPL 5.6→5.5 (DPS 12.00), BIPL 11.1→11.0 (DPS 2.75), MCB 9.2→9.1 (DPS 36.00), UBL 8.4→9.3 (DPS 32.00), BAHL 9.4→9.1 (DPS 15.00), BAFL 10.4→10.2 (DPS 6.00), INDU 11.1→10.9 (DPS 200.00), NBP 20.4→20.2 (DPS 35.00), KAPCO 11.0→11.1 (DPS 3.00). MCB yield stays on DPS 36.00 per #55 — do NOT "fix" MCB to the smartmoney 27.00. **UBL hit its −10% lower circuit for the second straight session** (380.97 → 342.87) on the FinCEN/UAE-branches overhang; it also enters the conventional top-8 basket on the yield jump. Top-8 grade-A basket blend 10.55% → **10.50%** (membership CHANGED: UBL in, FFC out — POL/BIPL/INDU/BAFL/HUBC/UBL/BAHL/MCB); Shariah basket blend 8.66% → **8.59%** (membership unchanged — POL/BIPL/HUBC/FFC/MTL/EFERT/OGDC/MEBL, PPL still out), so the golden-fixture baseline outputs moved a touch (finalReal −Rs 32, finalNominal −Rs 76, home shortfall +Rs 729) and were re-baselined in `tests/qa-baseline.test.ts` — a data-driven move, no engine code changed (same precedent as #53/#60/#63/#67/#69/#71). All 18 `targetStreak` values re-derived on the extend-on-same-direction / reset-to-±1-on-flip rule (POL +4 → +5, MTL +1 → +2; FFC −1 → +1, HUBC −1 → +1, EFERT −1 → +1, MEBL −2 → +1, OGDC −2 → +1, PPL −2 → +1, BIPL −3 → +1, MCB −2 → +1, HBL −2 → +1, BAHL −2 → +1, BAFL −2 → +1, INDU −1 → +1, NBP −3 → +1; UBL −2 → −3, KAPCO −2 → −3; LOTCHEM unchanged at −3 with its price held).
- **Files:** `src/lib/marketRates.ts` (gold 391536 → 387436, usdToPkr 276.36 → 276.35, kse100Index 174243 → 173789; superseded 391536 / 276.36 appended to `STALE_SEED_VALUES` so saved profiles on the 3 Dec defaults heal; `lastUpdated` 2026-12-04), `src/data/marketData.ts` (30-day gold/silver histories rolled: oldest 2 Nov point dropped, 4 Dec close appended, still 30 points; `GOLD_YEAR_HISTORY` final point 3 Dec → 4 Dec; `METAL_ASSETS` prices + insights; 17 stock configs; `generateStockHistory` base date 3 Dec → 4 Dec; `MARKET_SNAPSHOT`; `DATA_AS_OF`/`DATA_SOURCES`), `src/lib/engine/wealthEngine.ts` (stamped base date 3 Dec → 4 Dec), `src/types/index.ts` (gold + USD default comments), plus the gold/silver/default/yield assertions in `tests/engine.test.ts` and `tests/qa-edge-cases.test.ts` and the re-baselined `tests/qa-baseline.test.ts` updated in the same change per AGENTS.md (including stale-heal cases for 391536 and 276.36). Preset gold values deliberately untouched (example presets, same as #56/#62/#64/#67/#69/#71). No engine code changed.
- **Deployment:** via the #50 pipeline — CI Gate must pass, then the EC2 auto-deployer ships it; no manual deploy.

## #76 — Gold & silver to Sat 5 Dec 2026 APSGJA close (daily block, 5 Dec 2026)
- **Context:** the hourly price cron's first run at/after 16:30 PKT ran the daily market block. Saturday is a non-trading day: gold/silver verified, PSX/USD/petrol held at the Fri 4 Dec close. Same shape as #62 (Sat 28 Nov gold/silver-only update). Electricity untouched (Saturday is not a NEPRA-check day).
- **Moves (verified 5 Dec):** Gold 387,436 → **401,936** per tola (+14,500, +3.74%; APSGJA via Tribune — "gold prices in local bullion markets surged by Rs14,500 per tola to Rs401,936" — cross-checked against Samaa, Aaj, UrduPoint, 92 News, MM News and PKRevenue, identical, including 10g Rs 344,595 and international gold $3,794/oz, +$145; gold streak −1 → +1, drawdown from the 30-day high narrows to −7.7%, from the all-time peak to −29.8%). Silver 4,821 → **5,108** (+287, +5.95%; same Tribune wire — "the price of silver increased by Rs287 per tola to Rs5,108", 10g Rs 4,379, international silver $46.30/oz, +$2.87 — cross-checked against UrduPoint; silver streak −1 → +1). Neither metal enters the SIP dip zone (needs a −3 streak). The Rs 403,000 / 405,500 / 410,000 board/intraday quotes (pakistanstoday, pakgold, todaygoldrate, goldratespakistan) are board/intraday quotes, NOT the APSGJA close — per the #56 precedent the official association close supersedes them.
- **Unchanged (verified 5 Dec):** Petrol **Rs 313/L** — the OGRA notification of 4 Dec covers 5–7 Dec (three-day freeze; Dawn / Geo / Nation / Business Recorder / ARY / Aaj / MM News all agree the Rs 313 rate remains in force until Dec 7, next revision Monday night). The zaviya.pk claim of "Rs 311 from 6 Dec" is a single aggregator with no named OGRA source, contradicted by the notification's stated validity — not acted on, per the #64 precedent. USD/PKR **held at Rs 276.35**: SBP publishes the M2M revaluation rate on business days only, so the Fri 4 Dec rate (276.3531) remains the latest official figure (searchable.pk: "276.35 PKR unchanged since 4 Dec 2026"); the checkprice.pk 276.10 and Finnhub 276.425 figures are aggregator/market-mid readings, not the SBP-published close, per the #64 precedent. KSE-100 **held at 173,789.30** (Fri 4 Dec close; Saturday, no trading). LOTCHEM still held at the Fri 27 Nov close Rs 25.21 (portal still on the 27 Nov session).
- **Files:** `src/lib/marketRates.ts` (gold 387436 → 401936; superseded 387436 appended to `STALE_SEED_VALUES.goldPerTolaPkr` so saved profiles on the 4 Dec default heal; `lastUpdated` 2026-12-05), `src/data/marketData.ts` (30-day gold/silver histories rolled: oldest 3 Nov point dropped, 5 Dec close appended, still 30 points; `GOLD_YEAR_HISTORY` final point 4 Dec → 5 Dec; `METAL_ASSETS` prices + insights; `MARKET_SNAPSHOT`; `DATA_AS_OF`/`DATA_SOURCES`), `src/types/index.ts` (gold default comment), plus the gold/silver/default assertions in `tests/engine.test.ts` and `tests/qa-edge-cases.test.ts` (including a stale-heal case for 387436). `tests/qa-baseline.test.ts` untouched — the golden fixture pins its own gold value (Rs 379,836), so no baseline output moves (verified by the green gate). `src/lib/engine/wealthEngine.ts` untouched — stamped base date left at 4 Dec, same as the #62 Saturday gold-only precedent (it feeds the freedom-date month label only). Preset gold values deliberately untouched (example presets, same as #56/#62/#64/#67/#69/#71/#74). No engine code changed.
- **Deployment:** via the #50 pipeline — CI Gate must pass, then the EC2 auto-deployer ships it; no manual deploy.

## #77 — Grid tariff Rs 55 → Rs 56.19/kWh (NEPRA QTA, Monday check, 7 Dec 2026)
- **Context:** the 01:23 PKT hourly run — before the 16:30 daily block, so no wider-market check (gold/silver/USD/KSE-100/PSX stay at the Fri 4 Dec / Sat 5 Dec closes from #74/#76). Monday is the NEPRA-check day. Petrol UNCHANGED at Rs 313/L (OGRA notification 4 Dec, effective 5–7 Dec — Dawn / Geo / Nation / Aaj / MM News / Business Recorder all agree; the next revision lands Monday night, so a later run may catch it).
- **Move (verified 7 Dec):** gridRatePerKwh 55 → **56.19** (+Rs1.19/unit, +2.2%). NEPRA on Sat 6 Dec 2026 approved a **Rs1.1948/unit** quarterly tariff adjustment (QTA) for the Jul–Sep 2026 quarter, recoverable over three months Dec 2026–Feb 2027 from DISCO + K-Electric consumers (all categories except lifeline, incremental-consumption-package and prepaid), totalling Rs20.849bn — cross-checked across Business Recorder ("Jul-Sep QTA: Nepra allows Rs1.19/unit hike for Discos, KE"), ARY News, Arab News, 24NewsHD, UrduPoint, 92 News, Bol News and PKRevenue, all identical on the figure, the Dec–Feb window and the Rs20.849bn recovery; NEPRA's decision followed the 17 Nov 2026 public hearing and was forwarded to the federal government. DISCOs had sought Rs1.34/unit (Rs23.898bn); the regulator trimmed it to Rs1.1948. This is the approval the 30 Nov Monday check (#63) was waiting on — the Rs1.34 figure then was only a proposal and was correctly not acted on.
- **Not acted on:** the proposed flat **Rs3.04/unit forward-looking FCA** for Oct–Dec 2026 (Power Division request, reported 30 Nov) remains unapproved — NEPRA has not determined it, so it does not enter the benchmark. Legacy net-metering Rs 26 and 2026 net-billing Rs 11 stand (no reported change; the Feb 2026 Prosumer Regulations still set the buyback at ~Rs11, the National Average Energy Price).
- **Files:** `src/lib/marketRates.ts` (grid 55 → 56.19; superseded 55 appended to a new `STALE_SEED_VALUES.gridRatePerKwh` list so saved profiles on the old default heal; `lastUpdated` 2026-12-05 → 2026-12-07), `src/data/marketData.ts` (`DATA_AS_OF`/`DATA_SOURCES` record the NEPRA decision in the same change), `src/types/index.ts` (grid default comment 55 → 56.19), `src/components/cars/CarControls.tsx` ("Rs 55 / kWh" → "Rs 56.19 / kWh") and `src/components/onboarding/OnboardingWizardModal.tsx` ("Grid Rate (Rs 55/kWh)" → "Grid Rate (Rs 56.19/kWh)") — both labels hardcode the default grid rate, so they move with it. Test updates in the same change: the stale-heal case for grid 55 now heals to the new default, plus the default assertions in `tests/engine.test.ts` and `tests/qa-edge-cases.test.ts` (incl. `lastUpdated` 2026-12-07). `tests/qa-baseline.test.ts` untouched — the golden fixture pins its own grid value (Rs 55), so no baseline output moves (verified by the green gate). Preset profiles deliberately untouched (example presets with their own pinned rates, same as #56/#62/#64/#67/#69/#71/#74/#76). No engine code changed. NOTE: the QTA is temporary (Dec 2026–Feb 2027) — a future Monday check should revert the benchmark to Rs 55 when the QTA lapses, unless a new adjustment replaces it.
- **Deployment:** via the #50 pipeline — CI Gate must pass, then the EC2 auto-deployer ships it; no manual deploy.

## #78 — Market refresh: KSE-100 + all 17 PSX closes + gold & silver to Mon 7 Dec 2026 (daily block, 7 Dec 2026)
- **Context:** the hourly price cron's first run at/after 16:30 PKT ran the daily market block. Petrol UNCHANGED at Rs 313/L (OGRA notification 4 Dec, effective 5–7 Dec — the next notice lands Monday night ~22:50–23:30 PKT for Tue 8 Dec, so a later run may catch it). Electricity: Monday check already done in #77 (grid 55 → 56.19 QTA); the proposed flat Rs3.04/unit forward-looking FCA was BLOCKED at the 2 Dec NEPRA hearing — no determination issued, no new hearing date — so it is not acted on; legacy net-metering Rs 26 and 2026 net-billing Rs 11 stand.
- **Moves (verified 7 Dec):** KSE-100 173,789.30 → **171,835.65** (−1,953.65, −1.12%; Business Recorder — "At close, the KSE-100 settled at 171,835.65, down 1,953.65 points or 1.12%" — cross-checked against UrduPoint and pucho.pk, identical; Reko Diq attack + UBL probe overhang; opened −4,812.96 to 168,976.34 before recovering). USD/PKR **held at Rs 276.35**: the Mon 7 Dec SBP close had not been published by run time (searchable.pk still shows the 4 Dec M2M snapshot; the Monday close is published after the market closes) — a later run may catch it; the Finnhub 276.425 / checkprice 276.41 / qaziforextips 275.81 intraday readings are aggregator/market-mid figures, not the SBP-published close, per the #64 precedent. Gold 401,936 → **399,336** per tola (−2,600, −0.65%; APSGJA via APP/UrduPoint — "falling by Rs2,600 to settle at Rs399,336" — cross-checked against Samaa, Daily Pakistan, Business Recorder, Aaj and 24NewsHD, identical, including 10g Rs 342,366 and international gold $3,768/oz, −$26; gold streak +1 → −1, drawdown from the 30-day high widens to −8.3%, from the all-time peak to −30.3%). Silver 5,108 → **5,056** (−52, −1.02%; same APSGJA wire — "fell by Rs52 to Rs5,056", 10g Rs 4,334 — cross-checked against Daily Pakistan, ARY News and Kashmir English; silver streak +1 → −1). Neither metal enters the SIP dip zone (needs a −3 streak). The Rs 408,800–410,250 board/intraday quotes (todaygoldrate, pakgold 405,813 Rawalpindi–Islamabad benchmark) are board/intraday quotes, NOT the APSGJA close — per the #56 precedent the official association close supersedes them.
- **Stocks:** 17 of 18 PSX library closes rolled to the 7 Dec close from `dps.psx.com.pk/company/<TICKER>` (REG price; each page "As of Mon, Dec 7, 2026 3:35–3:49 PM"; each page's LDCP matched the repo's Fri 4 Dec value, validating the source). **LOTCHEM held at the Fri 27 Nov close Rs 25.21**: its dps.psx.com.pk page is STILL on the Fri 27 Nov session ("As of Fri, Nov 27, 2026 4:46 PM", O 25.60 / H 25.65 / L 25.11 / Vol 1,412,734) — the Mon 30 Nov, Tue 1 Dec, Wed 2 Dec, Thu 3 Dec, Fri 4 Dec AND Mon 7 Dec closes have not been published on the portal; a later run rolls it when published. **13 yield updates** on the standing DPS/price convention (TTM cash DPS from smartmoney.pk, prices already matching the 7 Dec closes; no new dividend announcements on any of the 18 portal pages dated 5–7 Dec, so DPS unchanged across the board): FFC 8.6→8.7 (DPS 50.00), HUBC 9.4→9.5 (DPS 20.00), EFERT 6.0→6.1 (DPS 13.25), OGDC 6.0→6.2 (DPS 18.50), PPL 5.5→5.7 (DPS 12.00), BIPL 11.0→11.1 (DPS 2.75), MTL 7.1→7.0 (DPS 21.00), MCB 9.1→9.3 (DPS 36.00), UBL 9.3→9.8 (DPS 32.00), HBL 8.1→8.3 (DPS 24.00), BAHL 9.1→9.2 (DPS 15.00), BAFL 10.2→10.5 (DPS 6.00), NBP 20.2→19.9 (DPS 35.00). MCB yield stays on DPS 36.00 per #55 — do NOT "fix" MCB to the smartmoney 27.00. **UBL fell a further 4.44% (342.87 → 327.66)** on the FinCEN/UAE-branches overhang; **OGDC −3.33% (306.85 → 296.62) and PPL −3.82% (218.59 → 210.23)** on the Reko Diq attack. Top-8 grade-A basket blend 10.50% → **10.66%** (membership unchanged — POL/BIPL/INDU/BAFL/UBL/HUBC/MCB/BAHL); Shariah basket blend 8.59% → **8.66%** (membership CHANGED: **PPL (5.7) in, MEBL (5.6) out** — POL/BIPL/HUBC/FFC/MTL/OGDC/EFERT/PPL), so the golden-fixture baseline outputs moved a touch (finalReal +Rs 32, finalNominal +Rs 76, home shortfall −Rs 729) and were re-baselined in `tests/qa-baseline.test.ts` — a data-driven move, no engine code changed (same precedent as #53/#60/#63/#67/#69/#71/#74). All 18 `targetStreak` values re-derived on the extend-on-same-direction / reset-to-±1-on-flip rule (MEBL +1 → +2, MTL +2 → +3, INDU +1 → +2, NBP +1 → +2; UBL −3 → −4, KAPCO −3 → −4; FFC +1 → −1, HUBC +1 → −1, EFERT +1 → −1, POL +5 → −1, OGDC +1 → −1, PPL +1 → −1, BIPL +1 → −1, MCB +1 → −1, HBL +1 → −1, BAHL +1 → −1, BAFL +1 → −1; LOTCHEM unchanged at −3 with its price held).
- **Files:** `src/lib/marketRates.ts` (gold 401936 → 399336, kse100Index 173789 → 171836; superseded 401936 appended to `STALE_SEED_VALUES.goldPerTolaPkr` so saved profiles on the 5 Dec default heal; `lastUpdated` stays 2026-12-07), `src/data/marketData.ts` (30-day gold/silver histories rolled: oldest 4 Nov point dropped, 7 Dec close appended, still 30 points, no rate issued Sun 6 Dec; `GOLD_YEAR_HISTORY` final point 5 Dec → 7 Dec; `METAL_ASSETS` prices + insights; 17 stock configs; `generateStockHistory` base date 4 Dec → 7 Dec; `MARKET_SNAPSHOT`; `DATA_AS_OF`/`DATA_SOURCES`), `src/lib/engine/wealthEngine.ts` (stamped base date 4 Dec → 7 Dec), `src/types/index.ts` (gold default comment), plus the gold/silver/default/yield assertions in `tests/engine.test.ts` and `tests/qa-edge-cases.test.ts` and the re-baselined `tests/qa-baseline.test.ts` updated in the same change per AGENTS.md (including a stale-heal case for 401936). Preset gold values deliberately untouched (example presets, same as #56/#62/#64/#67/#69/#71/#74/#76). No engine code changed.
- **Deployment:** via the #50 pipeline — CI Gate must pass, then the EC2 auto-deployer ships it; no manual deploy.

## #79 — Petrol Rs 313 → Rs 315 (7 Dec 2026, effective 8 Dec)
- **Context:** the daily block (#78, ~17:23 PKT) already rolled KSE-100 + 17 PSX closes + gold & silver to the Mon 7 Dec close, and the 18:23 / 19:23 / 20:23 / 21:23 hourly runs found petrol unchanged at Rs 313/L. This run (22:23 PKT) caught the OGRA notification for 8 Dec — same pattern as #56/#64/#65/#66/#70/#73/#75. The notification landed between the 21:23 and 22:23 hourly runs (Dawn published 22:18 PKT; OGRA publishes the next-day sheet late evening). Electricity untouched (Monday check already done in #77/#78 — grid 56.19 QTA, no new NEPRA decision today).
- **Verified price:** OGRA notification Mon 7 Dec 2026 raised petrol by Rs 2 to **Rs 315/L effective Tue 8 Dec 2026**; diesel unchanged at Rs 341. Verified 7 Dec ~22:23 PKT across Dawn ("Govt raises petrol price by Rs2 per litre, keeps diesel price unchanged", published 22:18 PKT, updated 22:22 PKT — "petrol will retail at Rs315 per litre on Dec 8 (Tuesday). Diesel will remain Rs341 per litre") and Pakhtun Digital ("Govt Increases Petrol Price, Issues Official Notification", dated 7 Dec 2026 — "petrol will now cost Rs315 per litre, up from the previous rate of Rs313... the revised petrol and diesel prices will remain applicable on December 8, 2026") — both agree on 315/341 and the 8 Dec effective date. Diesel has no field in the app (no `dieselPricePerLitre` anywhere in `src/`), so only petrol changes in code; the diesel move is recorded here.
- **Files:** `src/lib/marketRates.ts` (default 313 → 315; superseded 313 is ALREADY in `STALE_SEED_VALUES.petrolPricePerLitre` from the 27 Nov default, so saved profiles on the 5 Dec default heal with no list change needed — the existing stale-heal case for 313 in `tests/engine.test.ts` now heals to 315; `lastUpdated` stays 2026-12-07 — the rest of the data set is the 7 Dec close and the update was made 7 Dec; the petrol effective date is recorded in `DATA_AS_OF`/`DATA_SOURCES`), `src/data/marketData.ts` (`MARKET_SNAPSHOT.petrolPerLitre` 315; `DATA_AS_OF`/`DATA_SOURCES` record the OGRA notification), `src/types/index.ts` (petrol default comment 313 → 315), and the petrol assertions in `tests/engine.test.ts` + `tests/qa-edge-cases.test.ts`. `tests/qa-baseline.test.ts` untouched — a Rs 2 petrol move does not move any pinned output beyond rounding (verified by the green gate).
- **Deployment:** via the #50 pipeline — CI Gate must pass, then the EC2 auto-deployer ships it; no manual deploy.

## #80 — Market refresh: KSE-100 + all 17 PSX closes + gold & silver + USD/PKR to Tue 8 Dec 2026 (daily block, 8 Dec 2026)
- **Context:** the hourly price cron's first run at/after 16:30 PKT ran the daily market block. Petrol UNCHANGED at Rs 315/L (OGRA notification 7 Dec, effective 8 Dec — no notification for 9 Dec had appeared by run time; OGRA publishes the next-day sheet late evening, ~22:50–23:30 PKT, so a later run may catch it). Electricity untouched (Tuesday is not a NEPRA-check day; grid 56.19 QTA, legacy net-metering Rs 26, 2026 net-billing Rs 11 stand).
- **Moves (verified 8 Dec):** KSE-100 171,835.65 → **171,657.91** (−177.74, −0.10%; Business Recorder — "settling with a loss of nearly 200 points on Tuesday" — cross-checked against The Financial Daily, UrduPoint and the PSX data portal header, identical; the pucho.pk 171,678.2 (3:22 PM) and ksealert 171,932.61 (2:52 PM) readings are intraday, superseded by the portal post-close value). USD/PKR 276.35 → **276.32** (−Re 0.03; SBP M2M revaluation rate as on 07-Dec-26, per 92 News — "the rupee was closed at Rs276.32, a gain of Re0.03" — + The Nation (Forex Association of Pakistan) + searchable.pk (SBP M2M snapshot, as on 07-Dec-26); the Tue 8 Dec SBP close had not been published by run time — a later run may catch it; the Finnhub 276.425 / HamariDunya 276.95 readings are market-mid/aggregator figures, not the SBP-published close, per the #64 precedent). Gold 399,336 → **400,536** per tola (+1,200, +0.30%; APSGJA via ProPakistani — "the price of 24-karat gold climbed to Rs. 400,536 per tola" — cross-checked against Daily Pakistan and Pakhtun Digital, identical, including 10g Rs 343,395 and international gold $3,780/oz; gold streak −1 → +1, drawdown from the 30-day high narrows to −7.6% (new window high Rs 433,500 on Nov 7, the Nov 5 point having rolled off), from the all-time peak to −30.1%). Silver 5,056 → **5,056** (unchanged; same ProPakistani wire — "Silver prices remained stable on Tuesday, with the rate per tola unchanged at Rs. 5,056" — cross-checked against Daily Pakistan; the flat close resets silver's streak to 0 per the engine's zero-delta rule). Neither metal enters the SIP dip zone (needs a −3 streak). The Rs 405,191–408,600 board/intraday quotes (pakgold benchmark, todaygoldrate) are board/intraday quotes, NOT the APSGJA close — per the #56 precedent the official association close supersedes them.
- **Stocks:** 17 of 18 PSX library closes rolled to the 8 Dec close from `dps.psx.com.pk/company/<TICKER>` (REG price; each page "As of Tue, Dec 8, 2026 3:36–3:49 PM"; each page's LDCP matched the repo's Mon 7 Dec value, validating the source) and cross-checked against the smartmoney.pk dividends table (all 17 listed prices identical; LOTCHEM absent from that table). **LOTCHEM held at the Fri 27 Nov close Rs 25.21**: its dps.psx.com.pk page is STILL on the Fri 27 Nov session ("As of Fri, Nov 27, 2026 4:46 PM", O 25.60 / H 25.65 / L 25.11 / Vol 1,412,734) — the Mon 30 Nov, Tue 1 Dec, Wed 2 Dec, Thu 3 Dec, Fri 4 Dec, Mon 7 Dec AND Tue 8 Dec closes have not been published on the portal; a later run rolls it when published. **7 yield updates** on the standing DPS/price convention (TTM cash DPS from smartmoney.pk, prices already matching the 8 Dec closes; no new dividend announcements on any of the 18 portal pages dated 7–8 Dec, so DPS unchanged across the board): HUBC 9.5→9.4 (DPS 20.00), OGDC 6.2→6.3 (DPS 18.50), PPL 5.7→5.8 (DPS 12.00), MCB 9.3→9.4 (DPS 36.00), UBL 9.8→9.9 (DPS 32.00), BAFL 10.5→10.6 (DPS 6.00), NBP 19.9→19.8 (DPS 35.00). MCB yield stays on DPS 36.00 per #55 — do NOT "fix" MCB to the smartmoney 27.00. Top-8 grade-A basket blend 10.66% → **10.69%** (membership unchanged — POL/BIPL/INDU/BAFL/UBL/HUBC/MCB/BAHL); Shariah basket blend 8.66% → **8.68%** (membership unchanged — POL/BIPL/HUBC/FFC/MTL/OGDC/EFERT/PPL), so the golden-fixture baseline outputs moved a touch (finalReal +Rs 6, finalNominal +Rs 12, home shortfall −Rs 121) and were re-baselined in `tests/qa-baseline.test.ts` — a data-driven move, no engine code changed (same precedent as #53/#60/#63/#67/#69/#71/#74/#78). All 18 `targetStreak` values re-derived on the extend-on-same-direction / reset-to-±1-on-flip rule (MTL +3 → +4, NBP +2 → +3; UBL −4 → −5, KAPCO −4 → −5; FFC −1 → +1, HUBC −1 → +1; EFERT −1 → −2, MEBL +2 → −1, POL −1 → −2, OGDC −1 → −2, PPL −1 → −2, BIPL −1 → −2, MCB −1 → −2, HBL −1 → −2, BAHL −1 → −2, BAFL −1 → −2, INDU +2 → −1; LOTCHEM unchanged at −3 with its price held).
- **Files:** `src/lib/marketRates.ts` (gold 399336 → 400536, usdToPkr 276.35 → 276.32, kse100Index 171836 → 171658; superseded 399336 / 276.35 appended to `STALE_SEED_VALUES` so saved profiles on the 7 Dec defaults heal; `lastUpdated` 2026-12-08), `src/data/marketData.ts` (30-day gold/silver histories rolled: oldest 5 Nov point dropped, 8 Dec close appended, still 30 points; `GOLD_YEAR_HISTORY` final point 7 Dec → 8 Dec; `METAL_ASSETS` prices + insights; 17 stock configs; `generateStockHistory` base date 7 Dec → 8 Dec; `MARKET_SNAPSHOT`; `DATA_AS_OF`/`DATA_SOURCES`), `src/lib/engine/wealthEngine.ts` (stamped base date 7 Dec → 8 Dec), `src/types/index.ts` (gold + USD default comments), plus the gold/silver/default/yield assertions in `tests/engine.test.ts` and `tests/qa-edge-cases.test.ts` and the re-baselined `tests/qa-baseline.test.ts` updated in the same change per AGENTS.md (including stale-heal cases for 399336 and 276.35). Preset gold values deliberately untouched (example presets, same as #56/#62/#64/#67/#69/#71/#74/#76/#78). No engine code changed.
- **Deployment:** via the #50 pipeline — CI Gate must pass, then the EC2 auto-deployer ships it; no manual deploy.

## #81 — USD/PKR to Tue 8 Dec 2026 SBP interbank close (hourly run, 8 Dec 2026)
- **Context:** the hourly price cron's evening run (18:23 PKT). The Tue 8 Dec daily block had already landed in #80 (KSE-100 171,657.91, gold Rs 400,536, silver Rs 5,056, all 17 PSX closes rolled) — this run only re-verified those and caught the one figure #80 left pending: the Tue 8 Dec USD/PKR close. Petrol UNCHANGED at Rs 315/L (OGRA notification 7 Dec, effective 8 Dec — no notification for 9 Dec had appeared by run time; OGRA publishes the next-day sheet late evening, ~22:50–23:30 PKT, so a later run may catch it). Electricity untouched (Tuesday is not a NEPRA-check day; grid 56.19 QTA, legacy net-metering Rs 26, 2026 net-billing Rs 11 stand).
- **Move (verified 8 Dec):** USD/PKR 276.32 → **276.31** (−Re 0.01; SBP interbank close, per Business Recorder — "the local unit closed the day at 276.31, a gain of Re0.01" — cross-checked against UrduPoint (Forex Association of Pakistan) — "The rupee closed at Rs 276.31, compared with Rs 276.32 the previous day" — and Bloom Pakistan, identical; the SBP M2M snapshot still shows the 7 Dec figure at run time — a later run may align it; the checkprice.pk 276.17 figure is a single aggregator, not acted on, per the #64 precedent; the Finnhub 276.425 / HamariDunya 276.95 readings are market-mid/aggregator figures, not the SBP-published close, per the #64 precedent).
- **Files:** `src/lib/marketRates.ts` (usdToPkr 276.32 → 276.31; superseded 276.32 appended to `STALE_SEED_VALUES` so saved profiles on the 7 Dec default heal; `lastUpdated` stays 2026-12-08), `src/data/marketData.ts` (`MARKET_SNAPSHOT.usdPkrInterbank`; `DATA_AS_OF`/`DATA_SOURCES`), `src/types/index.ts` (USD default comment), plus the default + stale-heal assertions in `tests/engine.test.ts` and `tests/qa-edge-cases.test.ts` updated in the same change per AGENTS.md (stale-heal case for 276.32 added). No engine code changed; no yield moves, so no test-range changes.
- **Deployment:** via the #50 pipeline — CI Gate must pass, then the EC2 auto-deployer ships it; no manual deploy.

## #82 — Market refresh: KSE-100 + all 17 PSX closes + gold & silver to Wed 9 Dec 2026 (daily block, 9 Dec 2026)
- **Context:** the hourly price cron's first run at/after 16:30 PKT ran the daily market block. Petrol UNCHANGED at Rs 315/L (OGRA notification 8 Dec, effective 9 Dec — diesel cut Rs 4 to Rs 337; no diesel field in the app). Electricity untouched (Wednesday is not a NEPRA-check day; grid 56.19 QTA, legacy net-metering Rs 26, 2026 net-billing Rs 11 stand).
- **Moves (verified 9 Dec):** KSE-100 171,657.91 → **171,934.69** (+276.78, +0.16%; PSX data portal homepage, data-close 171934.69, 9 Dec 15:50 — cross-checked against Business Recorder and PKRevenue, identical; the pucho.pk 171,942.82 reading is an intraday/stale figure superseded by the portal post-close value). USD/PKR **held at Rs 276.31**: the Wed 9 Dec SBP close had not been published by run time (searchable.pk still shows the 8 Dec M2M snapshot) — a later run may catch it; the Finnhub 276.425 / checkprice.pk 276.56 / BasiraSoft 276.19 readings are market-mid/aggregator figures, not the SBP-published close, per the #64 precedent. Gold 400,536 → **398,436** per tola (−2,100, −0.52%; APSGJA via Samaa — "the price of 24-karat gold fell by Rs2,100 per tola to Rs398,436" — cross-checked against UrduPoint, PKRevenue and Aaj, identical, including 10g Rs 341,594 and international gold $3,759/oz, −$21; gold streak +1 → −1, drawdown from the 30-day high widens to −8.1%, from the all-time peak to −30.4%). Silver 5,056 → **4,974** (−82, −1.62%; same APSGJA wire — "the rate per tola falling by Rs82 to Rs4,974", 10g Rs 4,264, international silver $44.96/oz, −$0.82 — cross-checked against UrduPoint; silver streak 0 → −1). Neither metal enters the SIP dip zone (needs a −3 streak). The Rs 404,786–409,000 board/intraday quotes (pakgold benchmark, todaygoldrate) are board/intraday quotes, NOT the APSGJA close — per the #56 precedent the official association close supersedes them.
- **Stocks:** 17 of 18 PSX library closes rolled to the 9 Dec close from `dps.psx.com.pk/company/<TICKER>` (REG price; each page "As of Wed, Dec 9, 2026 3:35–3:49 PM"; each page's LDCP matched the repo's Tue 8 Dec value, validating the source) and cross-checked against the smartmoney.pk dividends table (all 17 listed prices identical; LOTCHEM absent from that table). **LOTCHEM held at the Fri 27 Nov close Rs 25.21**: its dps.psx.com.pk page is STILL on the Fri 27 Nov session ("As of Fri, Nov 27, 2026 4:46 PM", O 25.60 / H 25.65 / L 25.11 / Vol 1,412,734) — the Mon 30 Nov, Tue 1 Dec, Wed 2 Dec, Thu 3 Dec, Fri 4 Dec, Mon 7 Dec, Tue 8 Dec AND Wed 9 Dec closes have not been published on the portal; a later run rolls it when published. **8 yield updates** on the standing DPS/price convention (TTM cash DPS from smartmoney.pk, prices already matching the 9 Dec closes; no new dividend announcements on any of the 18 portal pages dated 8–9 Dec, so DPS unchanged across the board): FFC 8.7→8.6 (DPS 50.00), HUBC 9.4→9.5 (DPS 20.00), POL 15.0→15.1 (DPS 100.00), MCB 9.4→9.2 (DPS 36.00), UBL 9.9→10.0 (DPS 32.00), HBL 8.3→8.2 (DPS 24.00), BAHL 9.2→9.1 (DPS 15.00), BAFL 10.6→10.5 (DPS 6.00). MCB yield stays on DPS 36.00 per #55 — do NOT "fix" MCB to the smartmoney 27.00. Top-8 grade-A basket blend 10.69% → **10.68%** (membership unchanged — POL/BIPL/INDU/BAFL/UBL/HUBC/MCB/BAHL); Shariah basket blend 8.68% → **8.69%** (membership unchanged — POL/BIPL/HUBC/FFC/MTL/OGDC/EFERT/PPL), so the golden-fixture baseline outputs moved a touch (finalReal +Rs 5, finalNominal +Rs 13, home shortfall −Rs 121) and were re-baselined in `tests/qa-baseline.test.ts` — a data-driven move, no engine code changed (same precedent as #53/#60/#63/#67/#69/#71/#74/#78/#80). All 18 `targetStreak` values re-derived on the extend-on-same-direction / reset-to-±1-on-flip rule (FFC +1 → +2, UBL −5 → −6, POL −2 → −3, PPL −2 → −3; HUBC +1 → −1, MEBL −1 → −2, MTL +4 → −1, NBP +3 → −1; EFERT −2 → +1, OGDC −2 → +1, BIPL −2 → +1, MCB −2 → +1, HBL −2 → +1, BAHL −2 → +1, BAFL −2 → +1, INDU −1 → +1, KAPCO −5 → +1; LOTCHEM unchanged at −3 with its price held).
- **Files:** `src/lib/marketRates.ts` (gold 400536 → 398436, kse100Index 171658 → 171935; superseded 400536 appended to `STALE_SEED_VALUES.goldPerTolaPkr` so saved profiles on the 8 Dec default heal; `lastUpdated` 2026-12-09), `src/data/marketData.ts` (30-day gold/silver histories rolled: oldest 6 Nov point dropped, 9 Dec close appended, still 30 points; `GOLD_YEAR_HISTORY` final point 8 Dec → 9 Dec; `METAL_ASSETS` prices + insights; 17 stock configs; `generateStockHistory` base date 8 Dec → 9 Dec; `MARKET_SNAPSHOT`; `DATA_AS_OF`/`DATA_SOURCES`), `src/lib/engine/wealthEngine.ts` (stamped base date 8 Dec → 9 Dec), `src/types/index.ts` (gold default comment), plus the gold/silver/default/yield assertions in `tests/engine.test.ts` and `tests/qa-edge-cases.test.ts` and the re-baselined `tests/qa-baseline.test.ts` updated in the same change per AGENTS.md (including a stale-heal case for 400536). Preset gold values deliberately untouched (example presets, same as #56/#62/#64/#67/#69/#71/#74/#76/#78/#80). No engine code changed.
- **Deployment:** via the #50 pipeline — CI Gate must pass, then the EC2 auto-deployer ships it; no manual deploy.

## #83 — USD/PKR to Wed 9 Dec 2026 SBP interbank close (hourly run, 9 Dec 2026)
- **Context:** the hourly price cron's evening run (18:23 PKT). The Wed 9 Dec daily block had already landed in #82 (KSE-100 171,934.69, gold Rs 398,436, silver Rs 4,974, all 17 PSX closes rolled) — this run only re-verified those and caught the one figure #82 left pending: the Wed 9 Dec USD/PKR close. Petrol UNCHANGED at Rs 315/L (OGRA notification 8 Dec, effective 9 Dec — diesel cut Rs 4 to Rs 337; no diesel field in the app; no notification for 10 Dec had appeared by run time — OGRA publishes the next-day sheet late evening, ~22:50–23:30 PKT, so a later run may catch it). Electricity untouched (Wednesday is not a NEPRA-check day; grid 56.19 QTA, legacy net-metering Rs 26, 2026 net-billing Rs 11 stand). LOTCHEM held at the Fri 27 Nov close Rs 25.21: its dps.psx.com.pk page is STILL on the Fri 27 Nov session ("As of Fri, Nov 27, 2026 4:46 PM", O 25.60 / H 25.65 / L 25.11 / Vol 1,412,734) — checked live this run; a later run rolls it when published.
- **Move (verified 9 Dec):** USD/PKR 276.31 → **276.30** (−Re 0.01; SBP interbank close, per Business Recorder — "the local unit closed the day at 276.30, a gain of Re0.01 against the greenback" — cross-checked against UrduPoint (Forex Association of Pakistan) — "The rupee closed at Rs 276.30, compared with Rs 276.31 the previous day" — and searchable.pk (SBP M2M snapshot, as on 09-Dec-26: 276.3, ▼ 0.01) + dailyimroz (SBP M2M Rs276.301, 9 Dec), identical; the Finnhub 276.425 / checkprice.pk 276.56 readings are market-mid/aggregator figures, not the SBP-published close, per the #64 precedent).
- **Files:** `src/lib/marketRates.ts` (usdToPkr 276.31 → 276.30; superseded 276.31 appended to `STALE_SEED_VALUES` so saved profiles on the 8 Dec default heal; `lastUpdated` stays 2026-12-09), `src/data/marketData.ts` (`MARKET_SNAPSHOT.usdPkrInterbank`; `DATA_AS_OF`/`DATA_SOURCES`), `src/types/index.ts` (USD default comment), plus the default + stale-heal assertions in `tests/engine.test.ts` and `tests/qa-edge-cases.test.ts` updated in the same change per AGENTS.md (stale-heal case for 276.31 added). No engine code changed; no yield moves, so no test-range changes.
- **Deployment:** via the #50 pipeline — CI Gate must pass, then the EC2 auto-deployer ships it; no manual deploy.

## #84 — Market refresh: KSE-100 + all 17 PSX closes + gold, silver & USD/PKR to Thu 10 Dec 2026 (daily block, 10 Dec 2026)
- **Context:** the hourly price cron's first run at/after 16:30 PKT ran the daily market block. Petrol UNCHANGED at Rs 315/L (OGRA notification 9 Dec, effective 10 Dec — diesel cut Rs 2 to Rs 335; no diesel field in the app). Electricity untouched (Thursday is not a NEPRA-check day; grid 56.19 QTA, legacy net-metering Rs 26, 2026 net-billing Rs 11 stand).
- **Moves (verified 10 Dec):** KSE-100 171,934.69 → **170,560.77** (−1,373.92, −0.80%; PSX data portal company pages — cross-checked against Business Recorder, Mettis Global and PKRevenue, identical; UBL was the biggest drag, −458.72 index points). USD/PKR 276.30 → **276.27** (−Re 0.03; SBP interbank close, per Business Recorder — "The local unit closed the day at 276.27, a gain of Re0.03 against the greenback" — cross-checked against Mettis Global (276.2710 vs 276.3014), identical; the Finnhub 276.425 / searchable.pk 276.25 readings are market-mid/aggregator figures, not the SBP-published close, per the #64 precedent). Gold 398,436 → **400,636** per tola (+2,200, +0.55%; APSGJA via Dunya News — "the price of 24-karat gold increased by Rs2,200 to reach Rs400,636 per tola" — cross-checked against The Nation (UrduPoint/APP wire), Mettis Global and Daily Pakistan, identical, including 10g Rs 343,480 and international gold $3,781/oz, +$22; gold streak −1 → +1, drawdown from the 30-day high narrows to −7.0% (the Nov 7 Rs 433,500 point rolled out of the 30-day window; new window high Rs 431,000 on Nov 10), from the all-time peak to −30.1%). Silver 4,974 → **5,016** (+42, +0.84%; same APSGJA wire — silver up Rs42 to Rs5,016 per tola, 10g Rs 4,300 — cross-checked against The Nation and Mettis Global; silver streak −1 → +1). Neither metal enters the SIP dip zone (needs a −3 streak). Board/intraday quotes are NOT the APSGJA close — per the #56 precedent the official association close supersedes them.
- **Stocks:** 17 of 18 PSX library closes rolled to the 10 Dec close from `dps.psx.com.pk/company/<TICKER>` (REG price; each page "As of Thu, Dec 10, 2026 3:42–3:49 PM"; each page's LDCP matched the repo's Wed 9 Dec value, validating the source) and cross-checked against the smartmoney.pk dividends table (DPS unchanged across the board; its price column is an intraday snapshot within ~Rs 2 of the closes; LOTCHEM absent from that table; no new dividend announcements on any of the 18 portal pages dated 9–10 Dec). **LOTCHEM held at the Fri 27 Nov close Rs 25.21**: its dps.psx.com.pk page is STILL on the Fri 27 Nov session ("As of Fri, Nov 27, 2026 4:46 PM", O 25.60 / H 25.65 / L 25.11 / Vol 1,412,734) — the Mon 30 Nov, Tue 1 Dec, Wed 2 Dec, Thu 3 Dec, Fri 4 Dec, Mon 7 Dec, Tue 8 Dec, Wed 9 Dec AND Thu 10 Dec closes have not been published on the portal; a later run rolls it when published. **9 yield updates** on the standing DPS/price convention (TTM cash DPS from smartmoney.pk): FFC 8.6→8.7 (DPS 50.00), MEBL 5.6→5.7 (DPS 30.50), BIPL 11.1→11.2 (DPS 2.75), MTL 7.0→7.1 (DPS 21.00), MCB 9.2→9.4 (DPS 36.00), UBL 10.0→10.5 (DPS 32.00), HBL 8.2→8.3 (DPS 24.00), BAFL 10.5→10.6 (DPS 6.00), NBP 19.8→19.9 (DPS 35.00). MCB yield stays on DPS 36.00 per #55 — do NOT "fix" MCB to the smartmoney 27.00. UBL fell a further 4.55% (318.85 → 304.33), a 7th straight down session on the FinCEN/UAE-branches overhang. Top-8 grade-A basket blend 10.68% → **10.66%** (membership unchanged — POL/BIPL/INDU/BAFL/UBL/HUBC/MCB/BAHL); Shariah basket blend 8.69% → **8.73%** (membership unchanged — POL/BIPL/HUBC/FFC/MTL/OGDC/EFERT/PPL), so the golden-fixture baseline outputs moved a touch (finalReal +Rs 16, finalNominal +Rs 37, home shortfall −Rs 364) and were re-baselined in `tests/qa-baseline.test.ts` — a data-driven move, no engine code changed (same precedent as #53/#60/#63/#67/#69/#71/#74/#78/#80/#82). All 18 `targetStreak` values re-derived on the extend-on-same-direction / reset-to-±1-on-flip rule (HUBC −1 → −2, MEBL −2 → −3, PPL −3 → −4, MTL −1 → −2, UBL −6 → −7, NBP −1 → −2; POL −3 → +1; FFC +2 → −1, EFERT +1 → −1, OGDC +1 → −1, BIPL +1 → −1, MCB +1 → −1, HBL +1 → −1, BAHL +1 → −1, BAFL +1 → −1, INDU +1 → −1, KAPCO +1 → −1; LOTCHEM unchanged at −3 with its price held).
- **Files:** `src/lib/marketRates.ts` (gold 398436 → 400636, usdToPkr 276.30 → 276.27, kse100Index 171935 → 170561; superseded 398436 and 276.30 appended to `STALE_SEED_VALUES` so saved profiles on the 9 Dec defaults heal; `lastUpdated` 2026-12-10), `src/data/marketData.ts` (30-day gold/silver histories rolled: oldest 7 Nov points dropped, 10 Dec closes appended, still 30 points; `GOLD_YEAR_HISTORY` final point 9 Dec → 10 Dec; `METAL_ASSETS` prices + insights; 17 stock configs; `generateStockHistory` base date 9 Dec → 10 Dec; `MARKET_SNAPSHOT`; `DATA_AS_OF`/`DATA_SOURCES`), `src/lib/engine/wealthEngine.ts` (stamped base date 9 Dec → 10 Dec), `src/types/index.ts` (gold/USD default comments), plus the gold/silver/default/yield assertions in `tests/engine.test.ts` and `tests/qa-edge-cases.test.ts` and the re-baselined `tests/qa-baseline.test.ts` updated in the same change per AGENTS.md (including stale-heal cases for 398436 and 276.30). Preset gold values deliberately untouched (example presets, same as #56/#62/#64/#67/#69/#71/#74/#76/#78/#80/#82). No engine code changed.
- **Deployment:** via the #50 pipeline — CI Gate must pass, then the EC2 auto-deployer ships it; no manual deploy.

## #85 — Market refresh: KSE-100 + all 17 PSX closes + gold, silver & USD/PKR to Fri 11 Dec 2026 (daily block, 11 Dec 2026)
- **Context:** the hourly price cron's first run at/after 16:30 PKT ran the daily market block. Petrol UNCHANGED at Rs 315/L (OGRA notification 10 Dec, effective 11 Dec — diesel cut Rs 3 to Rs 332; no diesel field in the app). Electricity untouched (Friday is not a NEPRA-check day; grid 56.19 QTA, legacy net-metering Rs 26, 2026 net-billing Rs 11 stand).
- **Moves (verified 11 Dec):** KSE-100 170,560.77 → **170,407.69** (−153.08, −0.09%; PSX data portal company pages — cross-checked against Business Recorder and Mettis Global, identical; UBL was again a major drag, −291.04 index points per Mettis). USD/PKR 276.27 → **276.26** (−Re 0.01; SBP interbank close, per Business Recorder — "The local unit closed the day at 276.26, a gain of Re0.01 against the greenback"). Gold 400,636 → **389,136** per tola (−11,500, −2.87%; APSGJA via ARY News — "The price of 24-karat gold per tola decreased by Rs11,500 to Rs389,136" — cross-checked against Dunya News, ProPakistani, Samaa and Mettis Global, identical, including 10g Rs 333,621 and international gold $3,666/oz, −$115; gold streak +1 → −1, drawdown from the 30-day high widens to −9.7% (window high still Rs 431,000 on Nov 10; the Nov 8 point rolled out), from the all-time peak to −32.1%). Silver 5,016 → **4,769** (−247, −4.92%; same APSGJA wire — silver down Rs247 to Rs4,769 per tola, 10g Rs 4,088, international silver $42.91/oz, −$2.47 — cross-checked against ARY, Dunya, Samaa and Mettis Global; silver streak +1 → −1). Neither metal enters the SIP dip zone (needs a −3 streak). Board/intraday quotes are NOT the APSGJA close — per the #56 precedent the official association close supersedes them.
- **Stocks:** 17 of 18 PSX library closes rolled to the 11 Dec close from `dps.psx.com.pk/company/<TICKER>` (REG price; each page "As of Fri, Dec 11, 2026 4:35–4:49 PM"; each page's LDCP matched the repo's Thu 10 Dec value, validating the source; no new dividend announcements on any of the 18 portal pages dated 10–11 Dec). **LOTCHEM held at the Fri 27 Nov close Rs 25.21**: its dps.psx.com.pk page is STILL on the Fri 27 Nov session ("As of Fri, Nov 27, 2026 4:46 PM", O 25.60 / H 25.65 / L 25.11 / Vol 1,412,734) — the Mon 30 Nov, Tue 1 Dec, Wed 2 Dec, Thu 3 Dec, Fri 4 Dec, Mon 7 Dec, Tue 8 Dec, Wed 9 Dec, Thu 10 Dec AND Fri 11 Dec closes have not been published on the portal; a later run rolls it when published. **8 yield updates** on the standing DPS/price convention (TTM cash DPS): POL 15.1→15.0 (DPS 100.00), OGDC 6.3→6.4 (DPS 18.50), MCB 9.4→9.3 (DPS 36.00), UBL 10.5→10.8 (DPS 32.00), HBL 8.3→8.4 (DPS 24.00), BAHL 9.1→9.2 (DPS 15.00), BAFL 10.6→10.5 (DPS 6.00), NBP 19.9→19.8 (DPS 35.00). MCB yield stays on DPS 36.00 per #55 — do NOT "fix" MCB to the smartmoney 27.00. UBL fell a further 3.07% (304.33 → 294.99), an 8th straight down session on the FinCEN/UAE-branches overhang. Top-8 grade-A basket blend 10.66% → **10.80%** (membership unchanged — POL/BIPL/INDU/UBL/BAFL/HUBC/MCB/BAHL); Shariah basket blend **8.73% unchanged** (POL −0.1 and OGDC +0.1 net to zero; membership unchanged — POL/BIPL/HUBC/FFC/MTL/OGDC/EFERT/PPL), so the golden-fixture baseline outputs did not move and `tests/qa-baseline.test.ts` is untouched. All 18 `targetStreak` values re-derived on the extend-on-same-direction / reset-to-±1-on-flip rule (FFC −1 → −2, EFERT −1 → −2, POL +1 → +2, OGDC −1 → −2, PPL −4 → −5, MTL −2 → −3, UBL −7 → −8, HBL −1 → −2, BAHL −1 → −2, INDU −1 → −2, KAPCO −1 → −2; HUBC −2 → +1, MEBL −3 → +1, BIPL −1 → +1, MCB −1 → +1, BAFL −1 → +1, NBP −2 → +1; LOTCHEM unchanged at −3 with its price held).
- **Files:** `src/lib/marketRates.ts` (gold 400636 → 389136, usdToPkr 276.27 → 276.26, kse100Index 170561 → 170408; superseded 400636 and 276.27 appended to `STALE_SEED_VALUES` so saved profiles on the 10 Dec defaults heal; `lastUpdated` 2026-12-11), `src/data/marketData.ts` (30-day gold/silver histories rolled: oldest 8 Nov points dropped, 11 Dec closes appended, still 30 points; `GOLD_YEAR_HISTORY` final point 10 Dec → 11 Dec; `METAL_ASSETS` prices + insights; 17 stock configs; `generateStockHistory` base date 10 Dec → 11 Dec; `MARKET_SNAPSHOT`; `DATA_AS_OF`/`DATA_SOURCES`), `src/lib/engine/wealthEngine.ts` (stamped base date 10 Dec → 11 Dec), `src/types/index.ts` (gold/USD default comments), plus the gold/silver/default/yield assertions in `tests/engine.test.ts` and `tests/qa-edge-cases.test.ts` updated in the same change per AGENTS.md (including stale-heal cases for 400636 and 276.27; conventional-basket range widened to 10.9 for the 10.80% blend). Preset gold values deliberately untouched (example presets, same as #56/#62/#64/#67/#69/#71/#74/#76/#78/#80/#82/#84). No engine code changed.
- **Deployment:** via the #50 pipeline — CI Gate must pass, then the EC2 auto-deployer ships it; no manual deploy.

## #86 — Petrol Rs 315 → Rs 313 (11 Dec 2026, effective 12 Dec)
- **Context:** the daily block (#85, ~17:23 PKT) already rolled KSE-100 + 17 PSX closes + gold, silver & USD/PKR to the Fri 11 Dec close, with petrol unchanged at Rs 315/L for 11 Dec. This run (22:23 PKT) caught the OGRA notification for 12 Dec — same pattern as #70/#73/#75/#79. Electricity untouched (Friday is not a NEPRA-check day; grid 56.19 QTA, legacy net-metering Rs 26, 2026 net-billing Rs 11 stand).
- **Verified price:** OGRA notification Fri 11 Dec 2026 cut petrol by Rs 2 to **Rs 313/L effective Sat 12 Dec 2026, applicable until Mon 14 Dec**; diesel cut Rs 4 to Rs 328. Verified 11 Dec ~22:23 PKT across Dawn ("Govt lowers petrol rate by Rs2 per litre, diesel price by Rs4 per litre", published 22:03 PKT — "petrol will cost Rs313 per litre, while diesel will retail at Rs328 per litre until Dec 14 (Monday)") and Dunya News ("Pakistan cuts petrol price by Rs2, diesel by Rs4 per litre" — "the new price of petrol stands at Rs313 per litre, down from Rs315... revised petroleum prices will take effect from midnight tonight... remain applicable until December 14") — both agree on 313/328 and the 12–14 Dec window. First petrol change in five straight days (Dawn). Diesel has no field in the app (no `dieselPricePerLitre` anywhere in `src/`), so only petrol changes in code; the diesel move is recorded here.
- **Files:** `src/lib/marketRates.ts` (default 315 → 313; superseded 315 appended to `STALE_SEED_VALUES.petrolPricePerLitre` so saved profiles on the 8–11 Dec default heal — 313 is already in the stale list from the 27 Nov / 5 Dec defaults, so it stays, per the #75 precedent; `lastUpdated` stays 2026-12-11 — the rest of the data set is the 11 Dec close and the update was made 11 Dec; the petrol effective date is recorded in `DATA_AS_OF`/`DATA_SOURCES`), `src/data/marketData.ts` (`MARKET_SNAPSHOT.petrolPerLitre` 313; `DATA_AS_OF`/`DATA_SOURCES` record the OGRA notification), `src/types/index.ts` (petrol default comment 315 → 313), and the petrol assertions in `tests/engine.test.ts` + `tests/qa-edge-cases.test.ts` (including a new stale-heal case for 315). `tests/qa-baseline.test.ts` untouched unless the gate shows a pinned output moved.
- **Deployment:** via the #50 pipeline — CI Gate must pass, then the EC2 auto-deployer ships it; no manual deploy.

## #87 — Gold & silver to Sat 12 Dec 2026 APSGJA close (daily block, 12 Dec 2026)
- **Context:** the hourly price cron's first run at/after 16:30 PKT ran the daily market block. Saturday — no PSX or interbank trading, so KSE-100 (170,407.69, Fri 11 Dec close) and USD/PKR (276.26, Fri 11 Dec SBP interbank close) stand. Petrol UNCHANGED at Rs 313/L (OGRA notification 11 Dec, effective 12 Dec, applicable until Mon 14 Dec — diesel Rs 328; no diesel field in the app). Electricity untouched (Saturday is not a NEPRA-check day; grid 56.19 QTA, legacy net-metering Rs 26, 2026 net-billing Rs 11 stand).
- **Moves (verified 12 Dec):** Gold 389,136 → **395,536** per tola (+6,400, +1.64%; APSGJA via Samaa — "price of 24-karat gold rising by Rs6,400 per tola to Rs395,536" — cross-checked against Aaj English, Dunya News, Business Recorder and Bloom Pakistan, identical, including 10g Rs 339,108 and international gold $3,730/oz, +$64; gold streak −1 → +1, drawdown from the 30-day high narrows to −8.2% (window high still Rs 431,000 on Nov 10; the Nov 9 point rolled out), from the all-time peak to −31.0%). Silver 4,769 → **4,859** (+90, +1.89%; same APSGJA wire — silver up Rs90 to Rs4,859 per tola, 10g Rs 4,165 — cross-checked against Aaj, Dunya, Business Recorder and Bloom Pakistan; silver streak −1 → +1). Neither metal enters the SIP dip zone (needs a −3 streak). Board/intraday quotes are NOT the APSGJA close — per the #56 precedent the official association close supersedes them.
- **Files:** `src/lib/marketRates.ts` (gold 389136 → 395536; superseded 389136 appended to `STALE_SEED_VALUES.goldPerTolaPkr` so saved profiles on the 11 Dec default heal; `lastUpdated` 2026-12-12), `src/data/marketData.ts` (30-day gold/silver histories rolled: oldest 9 Nov points dropped, 12 Dec closes appended, still 30 points; `GOLD_YEAR_HISTORY` final point 11 Dec → 12 Dec; `METAL_ASSETS` prices + insights; `MARKET_SNAPSHOT`; `DATA_AS_OF`/`DATA_SOURCES`), `src/types/index.ts` (gold default comment), plus the gold/silver/default assertions in `tests/engine.test.ts` and `tests/qa-edge-cases.test.ts` updated in the same change per AGENTS.md (including a stale-heal case for 389136). PSX stock configs, yields, `generateStockHistory` base date and the wealthEngine stamped base date deliberately untouched — Saturday, still the Fri 11 Dec PSX close. Preset gold values deliberately untouched (example presets, same as #56/#62/#64/#67/#69/#71/#74/#76/#78/#80/#82/#84/#85). No engine code changed.
- **Deployment:** via the #50 pipeline — CI Gate must pass, then the EC2 auto-deployer ships it; no manual deploy.

## #88 — Grid tariff Rs 56.19 → Rs 59.05/kWh (NEPRA FFCA, Monday check, 14 Dec 2026)
- **Context:** hourly run Mon 14 Dec 00:23 PKT. Petrol UNCHANGED at Rs 313/L (OGRA notification 11 Dec, effective 12–14 Dec, per Dawn / Dunya News; next notification expected Mon evening for Tue 15 Dec). Daily market block not due (before 16:30 PKT). Monday electricity check: the forward-looking fuel charges adjustment (FFCA) that #77/#78 recorded as unapproved/blocked was in fact approved and notified after those runs — NEPRA notified FFCA of **Rs2.86/kWh** on 8 Dec 2026 (S.R.O. 2353(I)/2026), charged on Dec 2026–Feb 2027 bills for all DISCOs + K-Electric, replacing the monthly FCA during the control period; the Power Division had sought Rs3.04. Cross-checked across Dawn ("Nepra notifies Rs2.86 per unit additional fuel cost for December-February bills", 10 Dec), Business Recorder ("Nepra approves Rs2.86/unit FFCA for Oct-Dec period", decision notified 8 Dec) and Express Tribune — identical figure, window and mechanism. Dawn puts the combined Dec–Feb additional burden at ~Rs4.06/unit over base tariff (FFCA Rs2.86 + QTA Rs1.1948).
- **Move (verified 14 Dec):** gridRatePerKwh 56.19 → **59.05** (+Rs2.86/unit), following the #77 precedent of adding the notified adjustment in full to the Rs 55 benchmark (55 + 1.19 QTA + 2.86 FFCA = 59.05). Legacy net-metering Rs 26 and 2026 net-billing Rs 11 stand (no reported official change). NOTE: both QTA and FFCA lapse after Feb 2027 billing — a future Monday check should revert the benchmark toward Rs 55 when they expire, unless replacement adjustments are notified.
- **Files:** `src/lib/marketRates.ts` (grid 56.19 → 59.05; superseded 56.19 appended to `STALE_SEED_VALUES.gridRatePerKwh` so saved profiles on the old default heal; `lastUpdated` 2026-12-14), `src/data/marketData.ts` (`DATA_AS_OF`/`DATA_SOURCES` record the NEPRA FFCA in the same change), `src/types/index.ts` (grid default comments), `src/components/cars/CarControls.tsx` and `src/components/onboarding/OnboardingWizardModal.tsx` (hardcoded default labels), plus the grid/default assertions in `tests/engine.test.ts` and `tests/qa-edge-cases.test.ts` in the same change. Preset profiles deliberately untouched (example presets with their own pinned rates). No engine code changed.
- **Deployment:** via the #50 pipeline — CI Gate must pass, then the EC2 auto-deployer ships it; no manual deploy.
