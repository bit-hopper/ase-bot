# Hottie — 🧚🏾‍♀️ Whimsical Astrology Bot: Implementation Specification

**Version:** 1.7.1  
**Protocol:** AT Protocol (Bluesky / ATProto ecosystem)  
**Bot Handle:** `@hottie.tinylil.world` (live — formerly `@ase.tinylil.world`; login uses `ASE_HANDLE`, preferably set to the DID)  
**Engine Name:** 🧚🏾‍♀️ Whimsical Astrology Engine

**Naming note:** the bot's display name is now **Hottie** (it was "Asé") and its Bluesky handle
moved from `@ase.tinylil.world` to `@hottie.tinylil.world` — the DID is unchanged. The
`app.ase.profile` lexicon id, the `ASE_*` environment variables, and the repo/directory names
keep "ase".

**Whimsy cadence update (2026-12-11):** whimsy is now **3 posts a day** (`POSTS_PER_DAY` = 3), down from 6 in
v1.6.0; window, New Moon rule and horoscope clearance are unchanged. Where the text below says 6/day, 3/day now applies.

**v1.7.1 change note:** **the 360 decan readings were rewritten as card meanings, not picture descriptions (§9.8),
and the help greeting changed (§10.6).** (1) The 1.7.0 readings described the Rider-Waite-Smith pictures, and a
description is not a reading (one live post said a figure was "resting on a hoe", which reads as slang on Bluesky).
Every line is now the card's upright divinatory meaning from Waite's *Pictorial Key*, written as an impersonal theme
(never "you" or "your": a line addressed to one reader reads as a prediction), in plain words that name the feeling
outright, in the voice of the body it is about. The guard test (`tests/phenomena/decanReadings.test.ts`) now checks
all ten bodies for picture words. Each body file's header gives both measured dwell times: the average time to get
through a decan, and the typical stay between posts, which is shorter because retrograde loops cross each boundary two
or three times. (2) Both helps open "Hi, I'm Hottie, an astrology bot 🪐" and "What's your star sign?", and the help
text was proofread (§10.6). No migration, no new environment variable; the 1.7.0 database and config carry over.

**v1.7.0 change note:** **decan crossings are now a two-post thread (§9.8).** The headline reads "Venus enters the
Six of Cups 🔮" ("slips back into" for a body moving backward; the card left is no longer named) and one reply carries
that body's reading for the card. All 360 readings are authored (10 bodies x 36 decan cards, in
`src/phenomena/decanReadings/`); as released they described the Rider-Waite-Smith pictures, and 1.7.1 (above) replaced
every one with Waite's divinatory meaning. Also: weekly and monthly horoscope roots now quote the moon-phase post they
open on (§16, §13.5; needs migration 012).

**v1.6.0 change note:** **whimsy posts have a new format and a higher cadence (§9.7, §16).** (1) Each whimsy post is
now one line from a per-sign bank voiced by that sign's Major Arcana card — a *sweet* line (the card's light side) or a
*spicy* one (its shadow side), mixed 50/50 and closed with ✨ (`src/whimsy/signTarotBank.ts`, 145 lines). The old
directive/punchline pools and the hot-sauce pool are no longer used (files kept, unwired). (2) Whimsy is back to **6 posts
a day** in its 6am–6pm Pacific window (it was 2); the New Moon quiet day and the horoscope-clearance rule are unchanged,
and the exact-repeat window grew from 50 to 72 posts to suit the higher volume. Also rolled up since 1.5.1: decan-crossing
posts that quote the body's ingress post, and a refresh of emoji and wording across horoscope, chart and whimsy posts.

**v1.5.1 change note:** a bug-fix release. (1) **Replies that never rendered are fixed (§11.3):** when someone mentioned
the bot in a *reply* (a second command in the same conversation), the bot declared the mention as the reply's root
instead of the thread's real root, and Bluesky hides replies whose declared root doesn't match, so they were stored but
never shown. The bot now carries the mention's own `reply.root` and uses it. (2) Mention replies now wait until
Bluesky's AppView can see the mention (about 2s), as a precaution against a possible indexing race. (3) The quick help
reads "reading — for a Sun sign reading" and "list all — to list all commands", and "list all" opens the full help.

**v1.5.0 change note:** the **horoscope threads** (§16) are complete and live-checked: a daily (7:00am Pacific),
weekly (each principal lunar phase) and monthly (New Moon) thread, each a root post plus a two-post reply for every
sign (headline + supporting transit, then the tarot card layer), 25 posts per thread. They are automatic posts, not a
command, behind the `HOROSCOPE_ENABLED` flag (default **off**; set `true` to go live). the full `help list-all` ends with a post about them (§10.6).
Also in this release: sign headers use the coloured emoji
(`emojiGlyph`), and post 2 has a divider between the two cards. New migration `009_horoscope_log.sql`. The package
version is now aligned with this document (it was an unbumped 0.1.0).

**v1.4.0 change note:** commands are **no longer slash-prefixed**. A user invokes one by mentioning
the bot and making the command the *first word* of the post — `@hottie.tinylil.world draw`, not
`@hottie.tinylil.world /draw`. The old slash form no longer parses (it gets the help reply). A command
word anywhere other than first position is ignored, so ordinary chat containing "moon" or "draw"
never fires a command (§4.3). Throughout this document, "`/draw`", "`/reading`" etc. remain the
*names* of the commands (a convention for referring to them); the slash is not part of what users
type or what the bot parses. User-facing output (§10.6, usage and error strings) is written
slash-less.

**v1.3.0 change note:** `/daily` has been **removed**. It shared `/reading`'s exact pipeline
(§6.7-6.9's Big Three formula) and, in practice, its output too — the only difference (a 00:00 UTC
ephemeris pin vs. live "now") almost never surfaced, since the transiting Sun essentially never
changes sign mid-day and the Moon only rarely does. v1 is now 8 commands, not 9. Every
remaining reference to "the same pipeline as `/reading`" or "`/reading`'s day-stable variant"
throughout this document refers to history, not a currently-supported command.

**v1.2.0 change note:** `/reading` was redesigned around the classic "Big Three" formula (Sun =
theme, Moon = mood, Rising = where it plays out — §6.7-6.9, §9.6, §10.1b). The original
transit/decan engine that used to live at `/reading` was **renamed to `/divine`** rather than
replaced — it is unchanged in behavior and remains a fully supported, separate command. Every
section below that still says "`/reading`" and describes Impact Score / Anchor Transit / decan
routing is describing `/divine`; sections describing the new Sun/Moon/Rising formula say so
explicitly. This is a genuine second command, not a v1/v2 relationship.

---

## Table of Contents

1. [System Overview](#1-system-overview)
2. [Architecture](#2-architecture)
3. [User Profile System](#3-user-profile-system)
4. [Command Interface](#4-command-interface)
5. [Astrology Engine](#5-astrology-engine)
6. [Tarot Engine](#6-tarot-engine)
7. [Card Orientation Logic](#7-card-orientation-logic)
8. [Reading Composer](#8-reading-composer)
9. [Template Renderer](#9-template-renderer)
10. [Output Format](#10-output-format)
11. [AT Protocol Integration](#11-at-protocol-integration)
12. [Queue & Worker Architecture](#12-queue--worker-architecture)
13. [Data Models](#13-data-models)
14. [Rate Limiting & Anti-Spam](#14-rate-limiting--anti-spam)
15. [Correspondence Tables](#15-correspondence-tables)
16. [Version Roadmap](#16-version-roadmap)
17. [Environment & Dependencies](#17-environment--dependencies)

---

## 1. System Overview

Hottie is an autonomous ATProto bot that delivers personalized astrology and tarot readings by combining a user's natal placements with real-time planetary transits, then mapping the synthesis to the 78-card Tarot deck via the Hermetic Order of the Golden Dawn correspondence system — plus, occasional, unprompted whimsical posts that have nothing to do with any user's chart at all (§9.7).

**Core design principles:**

- The astrology, tarot logic, and output text are **fully deterministic**. There is no LLM dependency. All reading text is produced by a template engine operating on a pre-computed structured context object.
- Card orientation (Upright / Reversed) is **mathematically derived** from astronomical conditions — not randomly assigned.
- `/draw` draws from the full **78-card deck** with a **65% probability weighting toward Major Arcana**. All other reading commands derive their card from the decan engine.
- User profile data is **locked per DID** and **updatable** on demand.

---

## 2. Architecture

```
[ Bluesky Firehose / Mentions ]
            │
            ▼
  [ Mention Listener ]
            │
            ▼
  [ Command Queue (BullMQ / Redis) ]
            │
            ▼
  [ Worker Process ]
     ├── Profile Resolver
     ├── Ephemeris Calculator
     ├── Decan Matrix Router
     ├── Aspect Vector Evaluator
     ├── Card Draw Engine
     ├── Reading Composer
     └── Template Renderer
            │
            ▼
  [ Bluesky Reply (XRPC post) ]
```

### 2.1 Layer Responsibilities

| Layer                       | Responsibility                                                                                                                               |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| **Mention Listener**        | Subscribes to `com.atproto.sync.subscribeRepos` firehose; detects mentions via rich-text facets (not raw string search)                      |
| **Command Queue**           | Buffers incoming jobs; protects against mention storms; enforces rate limits before work begins                                              |
| **Profile Resolver**        | Fetches user's Hottie profile record from cache or PDS; falls back to bio parsing                                                               |
| **Ephemeris Calculator**    | Wraps Swiss Ephemeris (sweph) to compute real-time planetary positions                                                                       |
| **Decan Matrix Router**     | Maps a planet's exact degree to one of the 36 decans → Minor Arcana card                                                                     |
| **Aspect Vector Evaluator** | Computes aspects between transiting planet and user's natal placements → orientation score                                                   |
| **Card Draw Engine**        | Handles `/draw` weighted random draws                                                                                                        |
| **Reading Composer**        | Assembles the structured `AseContext` object from all upstream layers                                                                        |
| **Template Renderer**       | Selects and interpolates the correct template from the static library based on `AseContext`; produces final post text with no external calls |

### 2.2 Autonomous Posting Pipelines

The diagram and layer table above describe the mention-triggered reply pipeline. Two further
pipelines post to Bluesky without being triggered by a mention, both using
`postStandalonePost` (§11.3) — a top-level post with no `reply` field — instead of a reply
thread, and both running as independent BullMQ queues/workers alongside `ase-readings`
(§12.4):

- **Phenomena posts** (§9.8) — a periodic tick (BullMQ `upsertJobScheduler`, every
  `PHENOMENA_CHECK_INTERVAL_HOURS`) diffs fresh ephemeris positions against last-known state
  and forward-searches for eclipses, posting a bare factual sentence whenever a real
  astrological event (station, ingress, eclipse, principal moon phase) occurs.
- **Whimsy posts** (§9.7) — a self-rescheduling delay chain posts unprompted,
  sign-flavored one-liners on a random cadence, feature-flagged via `WHIMSY_ENABLED`.

Neither pipeline touches the Profile Resolver, Decan Matrix Router, Aspect Vector Evaluator,
or Card Draw Engine — they are not readings and carry no natal-chart context.

---

## 3. User Profile System

### 3.1 Profile Sources (Priority Order)

When a reading is requested, the system resolves a user's natal placements in this order:

1. **Hottie profile record** (`app.ase.profile`) stored in the user's PDS — highest authority. Requires
   the per-user OAuth write-authorization flow described in §11.4, which is not yet built — until
   it is, this step never fires and resolution starts at step 2 (§11.4's "v1 fallback").
2. **Bot's own user cache** (PostgreSQL `user_profiles` table) — fast path if record already processed
3. **Bluesky bio parsing** — fallback for users who haven't explicitly set their signs
4. **No profile** — bot prompts the user to run `/set` before proceeding

### 3.2 Bio Parser

The bio parser extracts Sun, Moon, and Rising from free-text bios. It must handle all common variants:

**Recognized Sun patterns:**

```
Leo Sun | Leo sun | ☀️ Leo | ☀ Leo | Sun: Leo | Leo ♌ | ♌ | Leo ☀️
```

**Recognized Moon patterns:**

```
Pisces Moon | 🌙 Pisces | Moon: Pisces | Pisces ♓ | ♓ Moon
```

**Recognized Rising patterns:**

```
Sagittarius Rising | Sag Rising | ♐ Rising | Rising: Sagittarius | Sagittarius Asc | Sag ↑
```

**Confidence scoring:** The parser must return a confidence value per placement. Low-confidence extractions (hedged language like "leo-ish", "maybe pisces") must be flagged and never treated as authoritative.

```typescript
interface ParsedPlacements {
  sun: { value: ZodiacSign | null; confidence: number };
  moon: { value: ZodiacSign | null; confidence: number };
  rising: { value: ZodiacSign | null; confidence: number };
  source: "ase_record" | "cache" | "bio" | "command";
}
```

Threshold: confidence < 0.75 → treat placement as `null`. Do not use low-confidence values in readings.

### 3.3 `/set` Command — Profile Locking

Users establish their profile via the `/set` command (typed `set …` after the mention, §4.3). Profile data is stored per DID and **may be updated at any time** by re-running `/set`.

```
set sun leo
set moon pisces
set rising sagittarius
set sun leo moon pisces rising sagittarius   ← all at once
```

On receipt:

1. Validate each sign string against the canonical 12-sign list.
2. Upsert the `user_profiles` record keyed by DID.
3. Write (or update) an `app.ase.profile` record to the user's PDS if the user has granted write permission.
4. Reply confirming the stored placements.

**Partial sets are allowed.** A user may set only their Sun. Readings will use whatever placements are available and note what's missing.

### 3.4 User Profile Cache Schema

```sql
CREATE TABLE user_profiles (
  did             TEXT PRIMARY KEY,
  handle          TEXT,
  display_name    TEXT,
  bio_raw         TEXT,
  bio_hash        TEXT,           -- SHA-256 of bio; used to detect changes
  sun             TEXT,           -- canonical lowercase sign name or NULL
  moon            TEXT,
  rising          TEXT,
  profile_source  TEXT,           -- 'ase_record' | 'bio' | 'command'
  last_reading_at TIMESTAMPTZ,
  last_pull_at    TIMESTAMPTZ,
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);
```

Bio re-parsing: if a new request arrives and `bio_hash` differs from the stored hash, re-parse and update the cache.

---

## 4. Command Interface

Hottie responds only when **explicitly mentioned** via a rich-text facet. It never monitors keywords or proactive-scans the firehose for non-mention content.

### 4.1 v1 Commands

| Command             | Description                                                                                                                |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------|
| `/help`             | Returns onboarding card: capabilities summary, how to use `/set`, current active transits                                 |
| `/set [placements]` | Sets or updates user's natal placements                                                                                    |
| `/sign`             | Returns the user's stored Sun sign and a brief keyword description                                                        |
| `/draw`             | Draws one card from the full 78-card deck (65% Major Arcana weighting); pure tarot, no natal context required             |
| `/reading`          | Sun/Moon/Rising "Big Three" reading — see §6.7-6.9, §9.6, §10.1b. Accepts optional inline placement overrides (§4.4).      |
| `/divine`           | Formerly `/reading`: natal placements + real-time transit decan → Minor Arcana card, via Impact Score/Anchor Transit (§6.2)|
| `/moon`             | Current Moon sign + phase + brief interpretation                                                                           |
| `/chart`            | Displays stored natal placements with element balance visualization                                                       |
| `/check [planet]`   | Current sign, degree, and retrograde status for one of the 10 tracked planets (§10.4b)                                    |
| `/check all`        | Same detail for all 10 tracked planets, threaded (§10.4c)                                                                 |
| `/check retrograde` | Same detail for only the planets currently retrograde, threaded (§10.4d)                                                  |

### 4.2 v2 Commands (Do Not Implement in v1)

`/draw 3`, `/draw [spread]`, `/compat @handle`, `/transit`, `/weekly`

### 4.3 Command Parsing Rules

- A command is invoked by the **first word** of the post after any leading @mention(s): `@hottie.tinylil.world draw`, `@alice.bsky.social @ase.tinylil.world set sun leo`. There is **no slash**.
- The command word must be first. A command word later in the text (`hey @ase reading please`, `what is the moon doing`) is not a command → `/help` summary. This is what keeps plain-word commands from firing on ordinary chat.
- The old slash form (`/draw`) is **not** accepted and gets the `/help` summary.
- `pull` is a **silent alias** for `draw` (the command's former name): it parses and resolves to `draw` before routing, but is deliberately not listed in `/help`.
- Commands are **case-insensitive** (`Reading`, `DRAW`, `set Sun Leo` all valid).
- Unrecognized commands → reply with `/help` summary.
- Commands with invalid arguments → reply with the specific usage string for that command.
- A mention with no recognized command → reply with `/help` summary.

### 4.4 `/reading` Inline Placement Overrides

`/reading` is the only command that accepts arguments beyond its base form.
`reading sun libra moon pisces rising aquarius` overrides the
corresponding field(s) from the user's stored `/set` profile **for that single call only** —
nothing persists. Fields omitted from the inline args fall back to the stored profile; a call
with no inline args behaves exactly like the bare command.

**Grammar:** a sequence of `(field, sign)` pairs in any order — `sun|moon|rising|ascendant`
(`ascendant` aliases to `rising`) followed by a sign name. Sign matching is typo-tolerant: an
unrecognized sign string is corrected to the nearest of the 12 canonical signs by Levenshtein
edit distance (max distance 2) before being rejected outright. An unparseable field, a dangling
field with no sign, or a sign too far from any valid one to guess rejects the whole command with
a specific error — never a partial/best-effort reading.

This is the only place in the bot with typo-tolerant parsing; every other command (including
`/set`) requires exact sign names.

---

## 5. Astrology Engine

### 5.1 Ephemeris Integration

Use **Swiss Ephemeris** (via `sweph` npm package or Python `pyswisseph`) for all planetary position calculations. Do not rely on approximation tables.

**Required planetary bodies:**

- Luminaries: Sun ☉, Moon ☽
- Inner planets: Mercury ☿, Venus ♀, Mars ♂
- Outer planets: Jupiter ♃, Saturn ♄, Uranus ♅, Neptune ♆, Pluto ♇

**Cache policy:** Global planetary positions are cached for **2 hours**. This is the maximum acceptable staleness for transit readings. Cache is shared across all users — positions are the same for everyone at a given moment.

### 5.2 Current Sign Determination

The current zodiac sign is determined by the Sun's ecliptic longitude:

| Degrees          | Sign                                 |
| ---------------- | ------------------------------------ |
| 0° 00' – 29° 59' | Aries → … → Pisces (each sign = 30°) |

Sign boundaries must be precise to the **arcminute**. A planet at `9° 59' 59"` is strictly 1st Decan; `10° 00' 00"` triggers the 2nd Decan.

### 5.3 Aspect Calculation

Aspects are computed between each **transiting planet** and the user's **natal Sun, Moon, and Rising**. Rising sign is treated as a point at 0° of its sign for aspect calculation when exact birth time is unavailable.

**Orbs:**

| Aspect      | Angle | Orb | Type        |
| ----------- | ----- | --- | ----------- |
| Conjunction | 0°    | ±8° | Harmonious  |
| Sextile     | 60°   | ±4° | Harmonious  |
| Trine       | 120°  | ±8° | Harmonious  |
| Square      | 90°   | ±7° | Challenging |
| Opposition  | 180°  | ±8° | Challenging |

Aspects outside these orbs are ignored for orientation scoring.

### 5.4 Retrograde Detection

Retrograde status is determined by comparing sequential ephemeris positions (a planet moves backward in ecliptic longitude across two consecutive time samples). Flag retrograde status per planet and include in the transit context object.

---

## 6. Tarot Engine

### 6.1 The 78-Card Deck

The full deck used by Hottie:

- **22 Major Arcana** (The Fool through The World)
- **56 Minor Arcana:**
  - 36 Pip cards (2–10 in each of four suits)
  - 16 Court cards (Page, Knight, Queen, King × four suits)
  - 4 Aces

### 6.2 `/divine` — Decan-Based Card Selection

This section (through §6.6, §7, §8, §9.1-9.4, §10.1) describes **`/divine`** — the original
`/reading` engine, renamed when `/reading` was redesigned around the Sun/Moon/Rising formula in
§6.7-6.9. `/divine`'s card is **not randomly drawn**. It is deterministically selected by mapping
the most impactful transiting planet's current degree to the 36-decan matrix.

**Selection process:**

1. Fetch all transiting planet positions.
2. For each planet, determine which of the user's natal placements it is forming an aspect to, and compute an **Impact Score** (see 6.3).
3. Select the highest-scoring transit as the **Anchor Transit**.
4. Map the Anchor Transit planet's exact ecliptic degree to the decan table → this yields the card.
5. Compute orientation (see Section 7).

### 6.3 Impact Score

When multiple transits are active simultaneously:

| Condition                                               | Score |
| ------------------------------------------------------- | ----- |
| Exact conjunction (≤ 1° orb) to Rising                  | 100   |
| Conjunction (≤ 8° orb) to Rising                        | 80    |
| Any aspect to Sun                                       | 60    |
| Any aspect to Moon                                      | 40    |
| Retrograde multiplier (apply to whichever transit wins) | ×1.25 |

The highest composite score wins. In a tie, Rising > Sun > Moon.

### 6.4 `/draw` — Weighted Random Draw

`/draw` draws from the **full 78-card deck** with the following weighting:

- **65% probability:** Draw from the 22 Major Arcana cards (each Major Arcana card has equal probability within this pool)
- **35% probability:** Draw from the 56 Minor Arcana cards (each Minor Arcana card has equal probability within this pool)

This is implemented as:

```
roll = random float [0, 1)
if roll < 0.65:
    card = random.choice(MAJOR_ARCANA)  # 22 cards, uniform
else:
    card = random.choice(MINOR_ARCANA)  # 56 cards, uniform
```

`/draw` uses **true randomness** (CSPRNG). It is not seeded by date.

### 6.5 `/daily` — Removed (v1.3.0)

`/daily` has been removed — see the v1.3.0 change note at the top of this document. This section
number is left as a stub (rather than renumbering every subsequent section) since `§6.2-6.6` and
similar ranges are referenced throughout the rest of this document. The content that used to live
here described the *original* pre-redesign `/daily` (a seeded draw from the full 78-card deck) —
already superseded before removal by `/daily` moving to share `/reading`'s pipeline (§10.3,
historical).

### 6.6 `/draw` Orientation for Major Arcana

When a Major Arcana card is drawn via `/draw`, orientation is determined by the current Moon phase:

| Moon Phase                                | Orientation                                    |
| ----------------------------------------- | ---------------------------------------------- |
| New Moon, Waxing Crescent, Waxing Gibbous | Upright                                        |
| Full Moon                                 | Upright (always — Full Moon = peak expression) |
| Waning Gibbous, Waning Crescent           | Reversed                                       |
| Dark Moon                                 | Reversed                                       |

### 6.7 `/reading` — the Sun/Moon/Rising "Big Three" Formula

The redesigned `/reading` (distinct from `/divine`, §6.2-6.6) follows the classic formula: **the
Sun tells you what theme is happening, the Moon dictates the emotional response, and the Rising
sign specifies exactly where in the querent's life that energy plays out.** Unlike `/divine`, it
never picks "whichever transit is loudest" — all three axes below are always computed and always
present in the output (Ground is the one exception, omitted only if neither Rising nor Sun is
set — §6.9).

**Theme axis (Sun):**

```
currentSunSign = the Sun's live transiting sign (today's season)
card = the Major Arcana card that currentSunSign corresponds to (§15.1's table,
       looked up by the *current* sign, not the user's natal Sun)
themeRelationship = classifySignRelationship(natal.sun, currentSunSign)   — see §8.2
                     falls back to a dedicated "no natal Sun" case if natal.sun is unset
```

The theme card is the same for every user during a given ~30-day season — that is deliberate,
not a bug: the Sun genuinely is telling everyone the same thing about what's happening in the sky
right now. Personalization comes entirely from `themeRelationship`, via the connector library in
§9.6. The card is **always shown upright** — see §6.9.

### 6.8 `/reading` — Mood Axis (Moon)

```
currentMoonSign = the Moon's live transiting sign
moodRelationship = classifySignRelationship(natal.moon, currentMoonSign)   — see §8.2
                    falls back to a dedicated "no natal Moon" case if natal.moon is unset
```

Same mechanism as the Theme axis, applied to the Moon instead of the Sun — deliberately reusing
one personalization pattern for both axes rather than inventing a second (an earlier design draft
used a simpler Moon-element-only tone lookup; superseded once the Sun axis's relationship-type
mechanism was worked out, for consistency). The Mood axis has no card of its own; its output is
the connector text alone (§9.6).

### 6.9 `/reading` — Ground Axis (Ruling Planet + Whole Sign House)

```
anchorSign = natal.rising, falling back to natal.sun if Rising is unset
rulingPlanet = the classical ruler of anchorSign (§15.6's modern-rulership table)
rulingPlanetSign = rulingPlanet's live transiting sign
house = houseOf(anchorSign, rulingPlanetSign)   — Whole Sign House placement, 1-12
domain = the life-domain entry for `house` (§15.7's 12-house table)
```

**Whole Sign House math** (no birth time required — consistent with §5.3's existing treatment of
Rising as a point at 0° of its sign):

```
houseOf(anchorSign, targetSign) = ((order(targetSign) - order(anchorSign) + 12) mod 12) + 1
```

where `order()` is each sign's 0-11 position starting from Aries. The anchor sign itself is
always House 1.

If neither `natal.rising` nor `natal.sun` is set (i.e. the user has only a Moon on file), the
Ground axis has no anchor and is **omitted entirely** from the output — never a guess, never a
placeholder.

**Orientation:** unlike `/divine` (§7), the new `/reading`'s card is **always shown upright**, on
all three axes. Every card (Majors included) has an authored reversed meaning (§9.4's content is
complete for all 78 cards), but this command deliberately doesn't use it: Waite's own source text
never reverses the Major Arcana either, and since this reading's card is tied to the current
season rather than a fresh draw, "the season's theme is reversed" reads as a much heavier claim
than `/divine`'s "today's transit is reversed." The Mood axis carries the "this is landing hard
today" signal instead, via its own relationship type. `/reading` needs no orientation mechanism
at all — §7's retrograde-gate/aspect-roll logic is `/divine`-only.

---

## 7. Card Orientation Logic — `/divine`

This applies to `/divine` (§6.2-6.6's decan-based engine) only. It does **not** apply to `/draw`
(which uses Moon phase for Major Arcana and aspect snapshot for Minor Arcana — see 7.3), nor to
the new `/reading`, which never uses card reversal at all (§6.9).

### 7.1 The Rules

**Step 1 — Retrograde check (hard gate):**
If the Anchor Transit planet is **Retrograde**, the card is **forced Reversed**. Skip remaining steps.

**Step 2 — Aspect classification:**
If the Anchor Transit planet is **Direct**, evaluate the aspects it forms to the user's natal placements.

**Step 3 — Orientation probability:**

| Aspect Type                              | Orientation                   |
| ---------------------------------------- | ----------------------------- |
| Harmonious (Conjunction, Trine, Sextile) | **90% Upright**, 10% Reversed |
| Challenging (Square, Opposition)         | 25% Upright, **75% Reversed** |
| No active aspect within orb              | **50/50**                     |

The probability roll uses a CSPRNG seeded by `did + date + planet + card` — making it stable within a UTC day but varying across days.

### 7.2 Scoring Precedence for Orientation

If the Anchor Transit planet forms aspects to **multiple natal placements** simultaneously:

1. Aspect to **Rising** → use this aspect for orientation
2. Aspect to **Sun** → use this
3. Aspect to **Moon** → use this

Only the highest-precedence aspect determines orientation.

### 7.3 `/draw` Orientation for Minor Arcana

When a Minor Arcana card is drawn via `/draw`, take an instantaneous aspect snapshot between the card's **Chaldean decan ruler** and the current sky (no natal chart needed):

- If the decan ruler is Retrograde → **Reversed**
- If the decan ruler is Direct and forming a harmonious transit to any of the Cardinal points (0° Aries, Cancer, Libra, Capricorn) → **Upright**
- Otherwise → 50/50 CSPRNG roll

---

## 8. Reading Composer — `/divine`

The Reading Composer is `/divine`-specific (§6.2-6.6's engine); the new `/reading` (§6.7-6.9)
doesn't use it — its selection logic is simpler and doesn't need a general-purpose context object.

The Reading Composer assembles all upstream outputs into a single structured context object. This object — not raw text — is passed to the Template Renderer (§9), never an LLM (§1's no-LLM design principle).

### 8.1 Context Object Schema

```typescript
interface AseContext {

  user: {
    did: string;
    handle: string;
    sun: ZodiacSign | null;
    moon: ZodiacSign | null;
    rising: ZodiacSign | null;
    profileSource: "ase_record" | "bio" | "command" | "none";
    missingPlacements: string[]; // e.g. ["rising"] if not set
  };

  celestial: {
    currentSunSign: ZodiacSign; // what season we're in
    moonSign: ZodiacSign;
    moonPhase: MoonPhase;
    anchorPlanet: Planet; // the transit that drove card selection
    anchorPlanetDegree: number; // exact ecliptic longitude
    anchorPlanetIsRetrograde: boolean;
    anchorPlanetSign: ZodiacSign;
    anchorDecan: 1 | 2 | 3;
    activeAspects: Aspect[]; // all aspects to user's natal placements
  };

  tarot: {
    card: TarotCard;
    cardType: "major" | "minor";
    suit: TarotSuit | null; // null for Major Arcana
    number: number | null; // null for Court cards and Major Arcana
    orientation: "upright" | "reversed";
    orientationReason: string; // human-readable explanation, surfaced for debugging/logging
    uprightMeaning: string;
    reversedMeaning: string;
    decanRuler: Planet | null; // null for Major Arcana from /draw
  };

  relationships: {
    sunToCurrentSign: string; // e.g. "Leo in Leo Season → amplification"
    moonToCurrentSign: string;
    risingToCurrentSign: string;
    elementRelationship: string; // e.g. "Fire amplifies Fire"
    signModalityNote: string; // e.g. "Fixed × Mutable = tension"
  };

  lifedomainHint: string; // e.g. "9th House — philosophy, travel, expansion"
}
```

### 8.2 Relationship Matrix

The composer pre-computes the `relationships` block using these rules:

**Sign-to-current-season relationships:**

| User Sign vs. Current Season                  | Label         |
| --------------------------------------------- | ------------- |
| Same sign                                     | Amplification |
| Same element                                  | Resonance     |
| Complementary element (Fire↔Air, Earth↔Water) | Harmony       |
| Opposing sign (e.g. Leo ↔ Aquarius)           | Polarity      |
| Squared sign (e.g. Leo ↔ Taurus)              | Tension       |
| All others                                    | Neutral       |

**Element complementarity:**

- Fire ↔ Air: complementary
- Earth ↔ Water: complementary
- Fire ↔ Water: friction
- Fire ↔ Earth: friction
- Air ↔ Earth: friction
- Air ↔ Water: friction

---

## 9. Template Renderer

There is no LLM. All output text is produced by a **static template library** — a collection of pre-written strings with interpolation slots — selected and assembled at runtime by the Template Renderer based on the `AseContext` object. No external API calls are made during text generation.

### 9.1 Template Selection Axes — `/divine`

For `/divine` (§6.2-6.6's decan engine — the new `/reading`'s own content system is §9.6), the renderer selects a synthesis block by intersecting three keys:

```
relationship_type  ×  card_key  ×  orientation
```

Where:

- `relationship_type` is one of 6 values: `amplification | resonance | harmony | polarity | tension | neutral`
- `card_key` is the canonical card identifier: e.g. `seven_of_wands`, `the_star`
- `orientation` is `upright` or `reversed`

This yields a template library of: **36 decan cards × 2 orientations × 6 relationship types = 432 synthesis blocks** for `/divine`. Each block is a 2–3 sentence string with interpolation slots for sign names, planet names, and card names.

### 9.2 Template Structure

Each template entry in the library has the following shape:

```typescript
interface ReadingTemplate {
  card: string; // e.g. "seven_of_wands"
  orientation: "upright" | "reversed";
  relationshipType: RelationshipType;
  synthesis: string; // 2–3 sentences; uses {{slots}}
  closing: string; // single reflective line or question
}
```

**Available interpolation slots:**

| Slot                    | Resolves to                                        |
| ----------------------- | -------------------------------------------------- |
| `{{sun}}`               | User's Sun sign, e.g. "Leo"                        |
| `{{moon}}`              | User's Moon sign, e.g. "Pisces"                    |
| `{{rising}}`            | User's Rising sign, e.g. "Sagittarius"             |
| `{{currentSeason}}`     | Current Sun sign season, e.g. "Leo season"         |
| `{{anchorPlanet}}`      | Transiting planet driving the reading, e.g. "Mars" |
| `{{cardName}}`          | Full card name, e.g. "Seven of Wands"              |
| `{{cardSuit}}`          | Suit name, e.g. "Wands"                            |
| `{{cardElement}}`       | Element, e.g. "Fire"                               |
| `{{relationshipLabel}}` | Computed relationship label, e.g. "Amplification"  |

**Example template entry (Seven of Wands · Upright · Amplification):**

```
synthesis: "{{currentSeason}} and your {{sun}} Sun are speaking the same language right now —
            both are fire, both want to be seen. The {{cardName}} says the visibility you've
            earned is worth defending. This is not the moment to make yourself smaller."

closing:   "What is the one thing you've built that deserves your full protection today?"
```

**Example template entry (Seven of Wands · Upright · Polarity):**

```
synthesis: "{{currentSeason}} energy is louder than your natural {{sun}} rhythm.
            The {{cardName}} arrives asking you to hold ground anyway —
            even when standing out feels against your instincts."

closing:   "What would it look like to defend your position without abandoning who you are?"
```

### 9.3 Fallback Templates — `/divine`

If no exact match exists for a `card × orientation × relationship_type` combination (e.g. a card with missing template coverage during development), the renderer falls back in order:

1. `card × orientation × neutral` — the neutral relationship template for that card
2. The card's raw upright/reversed meaning string from the decan table (Section 15.4), formatted as a plain reading with no synthesis line
3. A generic placeholder string flagged for template authoring: `"[Template pending: {{card}} · {{orientation}} · {{relationshipType}}]"`

Fallback tier 3 must never appear in production. It serves as a development-time signal that a template is missing.

### 9.4 `/draw` Templates

`/draw` does not use the synthesis block system. Its output is assembled directly from the decan table or Major Arcana data:

```
card_name (from card data)
orientation · element_or_archetype

upright_meaning OR reversed_meaning  (verbatim from card data record)
```

No interpolation slots are needed. The output is fully static per card + orientation combination.

### 9.5 Voice Guidelines for Template Authors

All synthesis blocks in the template library must conform to these constraints. These are authoring rules, not runtime checks:

```
Tone:      mystical, warm, slightly oracular — never fatalistic
Register:  modern and intimate; no archaic language ("thee", "thy")
Sentences: short declarative sentences; line breaks are breathing room
Emoji:     prefer zodiac/planet glyphs (♌ ♓ ♐ ♂) over pictographic emoji
Length:    synthesis = 2–3 sentences max; closing = 1 line max
Forbidden: predictions of death, illness, harm, or romantic/financial certainty
           fatalistic absolutes ("there is no way out", "this will fail")
           medical or financial advice of any kind
Framing:   always toward agency, possibility, and reflection — not prediction
```

**These rules apply to every authored string in the bot**, not just `/divine`'s synthesis blocks
— including `/draw`'s card meanings (§9.4) and the new `/reading`'s connector/domain library
(§9.6), even though both of those are short comma-phrases rather than full sentences. This was
learned the hard way during content authoring: a first content pass (before this rule was applied
literally to short-phrase content) shipped clinical/diagnostic-sounding phrases (e.g. "Mental
paralysis" for a card meaning) and, separately, Victorian-moralizing language lifted too literally
from a public-domain source (Waite's *Pictorial Key to the Tarot*) — both were caught and rewritten
in a dedicated content-tone pass. Register violations to watch for even in short phrases: medical/
diagnostic terms ("paralysis," "acute anxiety," "nervous system," "toxic," "calcification") and
archaic moral-judgment words ("vice," "cruelty," "malice," "corruption," "prodigality").

**No religious or dogmatic wording either (found live, 2026-11-28).** A third register slipped through the same way:
the Hanged Man reversed read "Needless martyrdom". The source tarot writing (Waite and its descendants) is churchy even
about non-religious ideas, and that vocabulary came across with it: "martyrdom," "dogma," "ritual," "sin," "sacred,"
"blessed," "devotion," "virtue," "faith," "mercy," "guilt," "cleansed," "spiritual," "fall from grace." Hottie is an
oracle, not a pulpit: the language is plain and secular, and nothing sounds like doctrine or a verdict on how you
should live. Card *names* are exempt (The Hierophant, Judgement, The Devil, The High Priestess are the cards' names).
Same fix as before: keep the underlying idea, change the register ("Needless martyrdom" became "Needless
suffering"; "Rigid dogma, hollow ritual" became "Rigid rules, empty routine"; "cleansed of old guilt" became "free
of old regret"; "faith" became "trust" or "hope"; "fall from grace" became "falling out of favor"). It is enforced by
`tests/data/religiousTone.test.ts`, which scans every card meaning, the 432 `/divine` templates, the horoscope card
glosses and the planet / moon / house / sign text. The whimsy one-liners are a playful voice and are judged separately.

### 9.6 Template Selection & Content — `/reading` (Sun/Moon/Rising)

The new `/reading` (§6.7-6.9) does not use the `card × orientation × relationship_type` matrix at
all — no synthesis-block library, no fallback chain. It composes its output from three small,
independent lookups instead, which is the practical reason this redesign exists: **~26 authored
entries total, not 432.**

**Theme (Sun) connectors** — keyed by `themeRelationship` (§6.7), 7 entries (the 6 relationship
types plus a `noNatalSun` case): `{{cardUprightMeaning}}. {{connector}}`, where the card meaning
is used verbatim from §15.1/§9.4's already-authored Major Arcana data and the connector
interpolates `{{currentSunSign}}`/`{{natalSunSign}}`.

**Mood (Moon) connectors** — same shape, keyed by `moodRelationship` (§6.8), 7 entries
(`noNatalMoon` fallback included), interpolating `{{currentMoonSign}}`/`{{natalMoonSign}}`. No
card meaning prefix — the connector alone is the section body.

**Ground domain library** — 12 entries, one per Whole Sign House (§6.9, §15.7), each a
`{ name, blurb }` pair looked up directly by house number. No relationship-type mechanic; this
axis is a straight lookup, not a personalization comparison.

**Authoring note:** both connector libraries were deliberately cross-checked against each other
for shared stock phrasing during authoring, since Theme and Mood always render in the same
message — e.g. an early draft had both `neutral` cases say "doing its own thing" verbatim, which
would have read as a visible template seam whenever both axes landed on `neutral` in the same
reading. The house-domain blurbs all share the "This is playing out..." opening structurally,
which is fine — only one ever renders per reading, so it's never seen twice in the same message.

### 9.7 Whimsy Voice Guidelines

Whimsy is a feature-flagged (`WHIMSY_ENABLED`), self-scheduling standalone-post feature —
separate from `/help`, `/set`, `/sign`, `/draw`, `/reading`, `/divine`, `/moon`, `/chart`, `/check`,
none of which it touches. It posts unprompted, sign-flavored one-liners (`src/whimsy/`), not replies to a
command. Its voice is deliberately distinct from §9.5's oracular reading voice — a "whimsical,
suspiciously specific friend" register, not a mystical one — so it has its own constraints rather
than reusing §9.5's:

```
Tone:      whimsical, deadpan-specific, affectionate teasing — the "suspiciously specific friend"
           bit, not oracular and not mean-spirited
Register:  casual, modern, meme-adjacent; short imperative + short punchline, ending in ✨
Length:    one line each for directive and punchline; whole post should clear Bluesky's 300 chars
           with room to spare — no threading for whimsy posts
Allowed:   hyperbole, mundane-but-oddly-specific directives, non-literal "predictions," gentle
           self-aware silliness
Forbidden: anything readable as real medical, financial, or legal advice, even in jest
           (no "skip your meds," "sell your stocks," "quit your job")
           directives involving real physical risk, illegal acts, or self-harm, even as a joke
           targeting real, identifiable people/handles (the sign is the only "target")
           explicit sexual content, slurs, or harassment
           death/illness/real tragedy played for shock rather than whimsy
           genuinely humiliating or mean-spirited framing — teasing, not cruelty
Framing:   the joke is on the specificity/coincidence, never on the reader
```

All whimsy content is authored and audited against this list before shipping, the same
discipline §9.5 describes for reading content. **As of 2026-12-10 the live content is the
sign-tarot bank below**; Pools A/B (`src/whimsy/whimsyFragments.ts`) and the hot-sauce pool were
the earlier sources and are now unwired (files and their tests kept, not deleted — restoring one is
a one-import change in `composeWhimsyPost.ts`).

#### Sign-tarot register (live since 2026-12-10)

Replaces the directive/punchline pools. Each sign speaks in the voice of its Golden Dawn /
Rider-Waite-Smith Major Arcana card (the same 12 pairings as §15.1), in two registers, mixed
50/50 (`WHIMSY_SPICY_RATE`). Source: `whimsy2.md`, edited for this spec's voice rules.

```
Bank:      src/whimsy/signTarotBank.ts — SIGN_TAROT_BANK[sign] = { card, sweet[], spicy[] },
           12-13 lines per sign (6+ sweet, 6+ spicy), ~145 total
Sweet:     the card's light side — affirming, validating, nurturing, a little mystical
Spicy:     the card's shadow side — teasing, blunt, cheeky; "brutally honest best friend", on the
           reader's side (ambition -> obsession, fairness -> indecision, intuition -> projection,
           confidence -> ego). Spicy, not cruel
Shape:     one complete line that already opens with its sign ("Aries, take up space. It's yours."),
           closed with ✨. No punchline, no directive-first shape — the line is posted verbatim
Spelling:  American (the source draft's "apologise"/"analysing"/... were normalised)
Forbidden: everything in the list above, plus clinical or diagnostic wording (anxiety, trauma,
           narcissist, "emotional avoidance"...) and literal self-harm wording; death-card idioms
           used as metaphor for endings ("let it die", "change won't kill you") are fine
Dedup:     unchanged mechanics, reused as-is: the full line is stored in whimsy_post_log.directive
           (punchline NULL); a sign can't repeat until the other 11 have posted; the same line
           can't repeat within 10 posts; an exact (sign, line) repeat is blocked for 72 posts
           (12 days at 6/day, ~6 appearances of that sign — fewer than its 12+ lines)
```

`tests/whimsy/signTarotBank.test.ts` guards the structure (every sign present, card matches
`majorArcana.ts`, each line opens with its own sign and names no other, no duplicates, length) and
the boundary/clinical/spelling rules above.

#### Retired: hot-sauce register (never shipped; unwired 2026-12-10)

A second directive voice mixed into the same whimsy posts (`src/whimsy/hotSauceDirectives.ts`,
`WHIMSY_HOT_SAUCE_POOL`, ~30% of posts): a **guardian goddess who just had two margaritas and has
absolutely no patience left** — protective, impatient, a little cosmic menace. Example: *"Libra,
protect your peace like it's the last chicken wing ✨"*.

```
Tone:      spicier, not edgier — bossy-protective and deadpan, on the reader's side; the
           "menace" is aimed at nuisances in general (drama, red flags, bad meetings), never at
           the reader and never at an identifiable person
Register:  same shape as any whimsy directive — one short imperative, lowercase-first, no
           terminal punctuation in the source (compose appends it), sign chosen independently,
           ✨ close; an internal ". " second beat ("leave the group chat. I'll hold the door") is fine
Punchline: never — each is already a complete bit, so it skips Pool B punchlines
Forbidden: everything in the list above, plus profanity, anything sexual, wishing real harm on
           anyone, and instructions to drink or do anything physically risky — the margaritas
           are implied by the voice, never prescribed
```

The pool is authored and audited against §9.7 the same way Pools A and B are, and
`tests/whimsy/whimsyFragments.test.ts` guards against duplicates, trailing punctuation, and
profanity/violence/drinking wording.

### 9.8 Phenomena Post Content

Phenomena posts are a third, feature-complete autonomous-posting axis (§2.2), voice-distinct
from both the oracular reading voice (§9.5) and whimsy's register (§9.7): **plain factual
register, no synthesis, no ✨ — each post closes with a 🔮 instead.** They report real, mathematically-verifiable astrological
events as they actually occur, rather than personalizing anything to a user's chart — there
is no `AseContext` and no relationship-type mechanic. Only the decan crossing (below) names tarot
cards: a plain headline naming the card a body enters, then a short reading for that body in that card.

**Event types (5), detected by `src/phenomena/`:**

| Event                 | Detection                                                                                      | Coverage                                                         |
| ---------------------- | ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| Retrograde station     | State diff: `isRetrograde` flips between the previous tick's stored state and the current tick | The 8 retrograde-capable planets — all `PLANETS` except Sun/Moon |
| Sign ingress           | State diff: stored `sign` differs from the current tick's sign                                 | All 10 tracked bodies, Sun and Moon included                     |
| Decan crossing         | State diff: stored `decan` (0-35, `floor(longitude / 10)`) differs from the current tick's, with a 0.1° margin past the boundary before it counts | All 10 tracked bodies, Sun and Moon included; also fires (after the ingress, quoting it) when the crossing is a sign change. Always a two-post thread: headline, then a reading reply |
| Eclipse (lunar/solar)  | Forward search (`sweph`'s `lun_eclipse_when`/`sol_eclipse_when_glob`) + lookahead-window guard  | Any lunar or solar eclipse, of any type                          |
| Principal moon phase   | State diff on the joint Sun+Moon-derived phase, against a single persisted phase value          | New Moon, First Quarter, Full Moon, Last Quarter only            |

Moon phase deliberately excludes the other 5 `MoonPhase` values (waxing/waning
crescent/gibbous, dark_moon) — those are gradual descriptive states with no one precise
culminating moment, unlike a sign ingress or these 4 phases' exact conjunction/quadrature
instants. Lunar Nodes, Chiron, Lilith, and asteroids are not covered — the astro engine's
`PLANETS` list (§5.1) tracks only the 10 bodies above.

**State & dedup:** stations/ingresses and moon phase both use the diff-against-last-known-state
pattern (§13.4 `phenomena_state`, §13.6 `moon_phase_state`) — a cold start (`previous === null`,
no row ever written) never fires an event, so a fresh deploy doesn't treat every planet's
current position as a false "event." Eclipses instead use `phenomena_posted_log` (§13.5), keyed
by `(event_type, event_date)`: a plain forward search always returns the *next* eclipse from
now, however far out, so without a lookahead-window guard the very first tick after deploy
would post about an eclipse months away. An eclipse is only claimed/posted once its maximum
falls inside the current check tick's window (`PHENOMENA_CHECK_INTERVAL_HOURS`).

**Decan crossings (added 2026-11-28).** A decan is 10° of a sign, 36 per zodiac, and each carries a
Minor Arcana card (§15.4), so crossing one changes the body's card. The detector
(`src/phenomena/decanCrossings.ts`) diffs the stored `decan` against the fresh longitude each tick.
Details that matter:

- **0.1° margin.** The stored decan only moves once the body is 0.1° past the boundary (about 11
  minutes for the Moon, about an hour for Mercury at its fastest). A body parked on a boundary near a
  station would otherwise cross back and forth between two 2-hour checks and post every time.
- **No false posts on deploy.** `phenomena_state.decan` is nullable (§13.4); a null decan is a first
  sighting and is only recorded, so the first tick after the migration posts nothing.
- **Direction** is the shorter way round the 36-decan wheel, so Pisces' 3rd decan to Aries' 1st is
  forward. A retrograde body crossing back gets the "slips back" wording.
- **Sign change = two threads, the second's root a quote post.** The ingress and stations post first, then the
  decan crossing, so the Moon entering Leo reads "Moon enters Leo." then "The Moon enters the Five of
  Wands." quoting it (`app.bsky.embed.record`, via `postStandalonePost`'s
  optional `quote`). User decisions: two posts, not one merged post (2026-11-28), and the second quotes
  the first (2026-12-02), because a card pair across a sign boundary changes suit and reads as a jump
  without it. A crossing inside a sign, or one with no remembered ingress post for the sign it entered,
  quotes nothing. The ingress post is remembered in `phenomena_state` (§13.4) rather than held within
  the tick: an ingress fires at the sign line but a decan registers 0.1° past it, so for every body
  slower than the Moon (the Sun by about 2.4 hours, Neptune by about 10 days) the decan post lands in a
  later tick. The ref is matched on the sign, quoted once, and dropped after 30 days unquoted.
- **Volume, measured** on the real ephemeris over a year from 2026-11-28 and confirmed by replaying
  the real 2-hour tick loop: 628 crossings a year, about 12 a week or 1.7 a day (Moon 481, Mercury 45,
  Venus 43, Sun 36, Mars 16, Jupiter 5, Saturn 2, the outer three 0; 7 of them backward). Every day
  of the year has at least one, because of the Moon. They are not subject to the whimsy daily cap.
- **A reading thread (2026-12-17).** The crossing post is only the headline ("The Moon enters the Five of
  Swords 🔮"; "slips back into" for a body moving backward; the card left is no longer named, since the
  previous post already said it). Its one reply is that body's reading for the card, a
  `Record<cardKey, string>` per body in `src/phenomena/decanReadings/` (all ten bodies are authored: 10 x 36 = 360, one
  per body and card, no two alike). A body with no readings, or a card missing for it, would still fall back to the
  card's horoscope gloss (`MINOR_CARD_GLOSS`) as a safety net.
  - **A reading is the card's meaning, never its picture (rewritten for 1.7.1).** Each line is the card's upright
    divinatory meaning from Waite's *Pictorial Key*, put in the body's voice: no figures, objects or scenery. The
    first version described the pictures, and a live post ("resting on a hoe") read as slang. The guard test fails on
    picture words (hoe, staves, cups, garden, bridge and so on) for every body.
  - **Impersonal.** A line states a theme and never addresses the reader (no "you", "your" or "one's"): a line
    aimed at one person reads as a prediction and often will not fit them.
  - **Plain words.** Simple, gently poetic, with the feeling named outright; no vague figures of speech, no coaching,
    no predictive or moralizing endings. Lines vary in shape (noun lists, gerund lists, short statements).
  - **One voice and time scale per body.** Moon: mood and feeling, the only body that may say "today" (it stays about
    18 hours). Sun: identity and vitality. Mercury: mind and words. Venus: affection and what is valued. Mars: drive and
    will. Jupiter: growth, "a season". Saturn: structure and endurance, "a long stretch". Uranus: the unexpected,
    "these years". Neptune: dreams and compassion, "a long tide". Pluto: depth, power and roots. None of the others
    says today, tonight, tomorrow or this week (tested), and each line must read true whether the body "enters" or
    "slips back into" the card, so wording that implies a first arrival is avoided.
  - **Two of Wands.** Waite's meaning is plenty beside sadness. Every body except the Moon uses the modern reading
    instead (planning, possibilities, courage to step past the comfortable), the user's own example wording, approved
    with each body's batch; the Moon keeps Waite's. The user never ruled on this for all bodies, so it is a choice
    to revisit if it ever reads wrong.
  - **Limits.** At most 200 graphemes, no em-dash, no emoji, ends in . ! or ?, no 🔮 (the headline carries it), under
    the same voice rules as every card meaning (§9.5: no clinical, Victorian-moralizing or religious wording, enforced
    by `tests/phenomena/decanReadings.test.ts` and `tests/data/religiousTone.test.ts`).

  A transit has no orientation, so only the upright side of a card applies. The reply is posted with
  `postThreadReply` (`reply.root` and `reply.parent` both the headline). State is stored before posting, so a reply
  that fails is logged and not retried; it never stops the rest of the tick, and the headline stands alone.
- **Quote-post pairs are not built.** The plan to follow each crossing with a whimsy post quoting it
  is parked; the event already carries what that second post would need.

**Templates** (`src/phenomena/phenomenaTemplates.ts`) — 8 small hand-written entries, one per
event/direction, in the same lightweight pattern as `/reading`'s connector library (§9.6)
rather than `/divine`'s large JSON/fallback-chain system (§9.1-9.3):

```
{{planet}} turns retrograde in {{sign}}.
{{planet}} turns direct in {{sign}}.
{{planet}} enters {{sign}}.
{{planet}} enters the {{to}}.
{{planet}} slips back into the {{to}}.
Lunar eclipse in {{sign}} on {{date}}.
Solar eclipse in {{sign}} on {{date}}.
{{phase}} today.
```

The output formatter (`src/output/formatPhenomenon.ts`) drops the template's trailing full stop and appends a space and a **🔮** to the
rendered sentence — e.g. `Mercury turns retrograde in Virgo 🔮` — so phenomena posts are
recognizable at a glance (and distinct from whimsy's ✨). The 🔮 lives in the formatter, not the
templates above.

Always a single sentence, single post, no threading, with one exception: a decan crossing adds one
reading reply (above). Unlike `/divine`'s and `/reading`'s multi-post output (§10.1, §10.1b), that thread
is always exactly two posts.

**Scheduling:** a single BullMQ repeatable job (`upsertJobScheduler`, idempotent across
restarts) ticks every `PHENOMENA_CHECK_INTERVAL_HOURS` (default 2 — a separate env var from
`EPHEMERIS_CACHE_TTL_HOURS`, since nothing requires the two to match). Worker concurrency is
fixed at 1: there is exactly one global check to run per tick, not per-user parallel work, and
concurrency 1 also guards against two overlapping ticks racing each other's state diff.

---

## 10. Output Format

All replies must fit within **Bluesky's 300-character post limit** for the primary reply, with thread continuation for longer content.

### 10.1 `/divine` Output

```
♌ Leo Sun  ·  ♓ Pisces Moon  ·  ♐ Sag Rising

TODAY'S CARD
Seven of Wands · Upright
Mars in Leo · 3rd Decan

[2–3 sentence synthesis narrating the interplay between the natal placements,
 the active transit, and the card's meaning in Hottie's voice]

[Single-line actionable closing — a question or invitation to reflect]
```

Post as a **thread** if the content exceeds 300 characters (it usually will):

- Post 1: natal placements + card header
- Post 2: synthesis narration
- Post 3: actionable closing

### 10.1b `/reading` Output (Sun/Moon/Rising — distinct from `/divine`)

```
♋ Cancer Sun  ·  ♏ Scorpio Moon  ·  ♒ Aquarius Rising

THEME
The Hermit — Virgo season

[card's upright meaning, verbatim]. [Theme connector — §9.6]

MOOD
Moon in Pisces

[Mood connector — §9.6]

GROUND
Uranus in Taurus · 4th House — Home & Roots

[Ground domain blurb — §9.6]

[Single-line closing referencing the theme card]
```

No orientation label on the card line and no "· Major Arcana" tag — both are constant/
uninformative for this command (always upright, always a Major — §6.9). `GROUND` is omitted
entirely (not left blank) when the user has set neither Rising nor Sun. Threads on the same
section boundaries (natal+Theme header / Theme text / Mood / Ground / closing) when the combined
text exceeds 300 characters — in practice this is nearly always, given three sections instead of
`/divine`'s one.

### 10.2 `/draw` Output

```
🔮 [Card Name]
[Upright / Reversed]  ·  [Element or Archetype]

[2–3 sentence reading in Hottie's voice — pure tarot, no natal context]
```

Single post if it fits; thread if it doesn't.

### 10.3 `/daily` Output — Removed (v1.3.0)

`/daily` has been removed — see the v1.3.0 change note at the top of this document. This section
number is left as a stub (rather than renumbering §10.4 onward) since later section numbers are
referenced elsewhere in this document and in project notes outside it.

### 10.4 `/chart` Output

```
♌ SUN       Leo
♓ MOON      Pisces
♐ RISING    Sagittarius

ELEMENTS
🔥 Fire     ████████░░
⛲ Water    ████░░░░░░
🌬️ Air      ██░░░░░░░░
🌿 Earth    █░░░░░░░░░

Dominant energy: Fire
```

Element balance is computed from the three placements:

- Each placement contributes its sign's element
- Bar length = (count of that element / 3) × 10 blocks

### 10.4b `/check` Output

```
♄ Saturn · 13° Aries ℞

Structure, discipline, what you're building to last. Retrograde: a chance to
rebuild the foundation before building higher.
```

Pulled from the same cache-through ephemeris lookup `/moon` uses (`fetchTransitSnapshots`,
§10.5), for whichever of the 10 tracked planets (§4.1) the user named. Degree is floored, not
rounded. The retrograde glyph (℞) and second sentence only appear when `isRetrograde` is true;
Sun and Moon never carry either, since they don't retrograde from Earth's frame.

### 10.4c `/check all` Output

```
♄ Saturn · 13° Aries ℞

Structure, discipline, what you're building to last. Retrograde: a chance to
rebuild the foundation before building higher.

♃ Jupiter · 2° Cancer

Growth, luck, the urge to go bigger.
```

Threaded reply: one block per tracked planet, in §4.1's canonical `PLANETS` order (Sun through
Pluto), each block rendered identically to single-planet `/check` (§10.4b). Blocks are packed
greedily to fit as many as possible into each post within the 300-character limit, so most posts
hold more than one planet.

### 10.4d `/check retrograde` Output

```
♄ Saturn · 13° Aries ℞

Structure, discipline, what you're building to last. Retrograde: a chance to
rebuild the foundation before building higher.
```

Same block rendering as §10.4b/§10.4c, filtered to whichever of the 8 retrograde-capable planets
(all but Sun and Moon, which never retrograde from Earth's frame) are currently retrograde.
Threaded and packed the same way as `/check all` when more than one planet qualifies. When no
planet is currently retrograde, replies with a single post instead:

```
All clear — nothing's retrograde right now.
```

### 10.5 `/moon` Output

```
🌙 Moon in [Sign] · [Phase]

[1–2 sentence interpretation in Hottie's voice]
```

### 10.6 `/help` Output

Two-post thread (9 commands no longer fit the single-post form the original mockup assumed):

```
🧚🏾‍♀️ Hi, I'm Hottie, an astrology bot 🪐

All commands:

set sun [sign] moon [sign] rising [sign]
reading — for a Sun, Moon & Rising reading
chart — your element balance
draw — one card from the full deck
```
```
moon — current Moon sign & phase
check [planet] — sky position & retrograde
check all — every planet at once
check retrograde — which planets are retrograde right now
sign — your Sun sign
divine — a card drawn from today's sky
help — this message
```
```
🪐 Horoscopes: I post a thread daily, weekly & monthly, with a reply for every sign. Find yours in the replies.
```

The horoscope threads (§16) are automatic posts, not a command, so the full help describes them in a closing
third post rather than listing them among the commands. Every post is within 300 characters.

The bare `/help` (no `list-all`) reply is a shorter single-post getting-started summary, not the
full reference above:

```
🧚🏾‍♀️ Hi, I'm Hottie, an astrology bot 🪐

What's your sign?

Try '@hottie.tinylil.world draw' to draw a random card.

For more:

set sun [sign] e.g., set sun libra
reading — for a Sun sign reading
list all — to list all commands
```

The wording above is the user's (2026-11-27). Because it tells people to send `list all` on its own, the parser
treats a post that is just "list all" (or "list-all", any case, optional @mention and trailing punctuation) as
`help list-all` (§4.3), so the hint works exactly as written. It must be the whole post: "list all my signs" is
ordinary chat and is ignored. `help list all` and `help list-all` both open the full help too.

The greeting at the top of both helps was changed by the user on 2026-12-25: the first line is
"Hi, I'm Hottie, an astrology bot 🪐", then a blank line, then "What's your star sign?". On 2026-12-26 the user
shortened that question to "What's your sign?" and removed it, along with the draw example, from the full help
(`help list all`), which now goes straight from the greeting to "All commands:". The bare `help` keeps both lines.
The 2026-12-25 change also included a spelling, grammar and format pass over the whole text: sentences capitalized,
"e.g.," with its periods and comma, a closing period on the draw example, "Sun" and "Moon" capitalized, and no extra
spaces padding the command names into columns (Bluesky's font is proportional, so padded columns never line up).

---

## 11. AT Protocol Integration

### 11.1 Authentication

Use a **dedicated app password** for the Hottie bot account. Never use the account's primary password. Store credentials in environment variables only.

```
ASE_HANDLE=did:plc:xxxxxxxxxxxxxxxxxxxx   # login identifier — prefer the DID (survives handle renames)
ASE_APP_PASSWORD=xxxx-xxxx-xxxx-xxxx
```

`ASE_HANDLE` is the `createSession` identifier. A stale handle (e.g. the pre-rename
`ase.tinylil.world`) fails with `Invalid identifier or password`. Bluesky allows only ~10 logins
per 24h, so a rejected login must not become a fast crash-restart loop under
`restart: unless-stopped`: `src/atproto/authFailureBackoff.ts` makes startup wait 3h (or until the
server's `RateLimit-Reset`) before exiting on a 401/429, capping attempts at ~8/day.

### 11.2 Firehose Subscription

Subscribe to `com.atproto.sync.subscribeRepos` and filter for:

- Record type: `app.bsky.feed.post`
- Facet type: `app.bsky.richtext.facet#mention`
- Mentioned DID matches Hottie's own DID

**Do not parse `@hottie.tinylil.world` as a raw string.** Always use facets. The bot's DID is resolved once at startup and cached.

### 11.2b Firehose Connection Resilience

Three production-hardening measures beyond the basic subscription above, all added after live
incidents:

**Unauthenticated commits.** The subscription is created with `unauthenticatedCommits: true`,
skipping per-commit cryptographic signature verification. Verifying every commit's author DID
document requires a network resolution per commit; at full firehose scale (every post on the
network, not just mentions) this caused real timeouts and lag. A reply bot that only reacts to
a tiny fraction of traffic is not a security-critical indexer, so the tradeoff is accepted.

**Identity/account/sync event exclusion.** `excludeIdentity`, `excludeAccount`, and
`excludeSync` are all set to `true`. `@atproto/sync`'s Firehose client still performs a real
network DID resolution for these event types even with `unauthenticatedCommits` set (that flag
only covers commit *parsing*). Because the firehose's internal read loop processes events
strictly serially — one `await` per event, no concurrency — a single slow or hanging identity
resolution blocks delivery of every event queued behind it, mention commits included. None of
these three event types carry information the bot uses, so excluding them removes the blocking
path entirely.

**Stale-connection watchdog** (`src/atproto/firehoseWatchdog.ts`). A `FirehoseParseError` or
`FirehoseHandlerError` on a single event is already non-fatal by design in `@atproto/sync` —
caught internally, logged via `onError`, loop continues. The failure this guards against is
different: the underlying WebSocket to `wss://bsky.network` going stale without the library's
own reconnect logic recovering it, leaving the process alive with the firehose's `for await`
loop parked forever and no visible error. `handleEvent` calls `onActivity()` on every event
delivered (before any mention filtering); a timer checks every 60 seconds whether 5 minutes
have passed with zero activity. Because the raw, unfiltered network-wide firehose is extremely
high-volume, that much total silence is an unambiguous dead-connection signal, not a false
positive. On staleness, the stale `Firehose` instance is torn down and a fresh one created,
resubscribing automatically.

**Cursor-staleness bound** (`src/atproto/firehoseCursor.ts`). The persisted cursor is stored as
`{seq, savedAt}` rather than a bare sequence number, so its age can be judged. On read, a
cursor older than `MAX_CURSOR_AGE_MS` (10 minutes) is discarded — treated as absent — rather
than resumed from. Without this bound, a long outage (a stale connection lasting hours, e.g.
before the watchdog above existed) resumes the firehose from a cursor that can be hundreds of
thousands of sequence numbers behind "now"; because the network-wide firehose replays strictly
serially, catching up can take comparable-or-longer wall-clock time than the outage itself,
during which every new mention queues up behind unrelated backlog traffic instead of being
answered. Past the threshold, starting fresh from "now" — accepting that mentions sent during
the outage are missed — beats a silent, possibly multi-hour catch-up that looks identical to
"still broken" from outside. This is the same tradeoff already accepted for the no-cursor case
(mentions sent before any cursor exists are also not replayed).

### 11.3 Posting Replies

Use `com.atproto.repo.createRecord` with `app.bsky.feed.post`. For threaded replies, each post must include:

- `reply.root` — the CID and URI of the **root of the thread the mention is in**: the mention itself when it is a
  top-level post, otherwise the mention's own `reply.root` (read off the firehose record and carried on the job as
  `rootUri`/`rootCid`)
- `reply.parent` — the CID and URI of the immediate parent post in the thread (the mention for the first reply, then
  the previous reply)

**The root must be the real thread root (found in production, 2026-11-28).** Bluesky checks that a reply's declared
root matches its parent's, and hides replies that don't. When someone mentions the bot in a *reply* (a second command
in the same conversation), answering with `root = the mention` is stored on the PDS but never renders under the
thread. The first spec wording ("the original mention post") was wrong for that case. Confirmed on a live thread: the
bot's reply to the top-level `draw` rendered, while its three `list all` replies, declaring the nested mention as root,
were absent from the thread view even though the mention showed `replyCount=1`.

**Don't reply before the AppView has the mention (a precaution, 2026-11-28; NOT what caused the missing replies above).**
This was first built as the fix for replies that didn't render, on the guess that it was a race. It wasn't: production
logs showed the AppView already had the mention at the very first look in every case (about 2.1s, which is just the
floor plus the settle beat). The wait is kept as cheap insurance against the race that can in principle happen, at the
cost of about 2s per reply; it can be removed if that latency is unwanted. The bot hears about a mention on
the firehose the instant it is written, and a simple command ("help") is answered in milliseconds. Bluesky's AppView
(what bsky.app and the apps read) indexes posts a moment later, from a different pipeline. A reply created before the
AppView knows its parent is stored fine on the PDS but is **orphaned in the AppView**: it doesn't render under the
mention and isn't back-filled. So `replyToMention` (`src/atproto/replyToMention.ts`) holds the reply: a 1.5s floor,
then it polls `app.bsky.feed.getPosts` for the mention every 0.5s until the AppView returns it, then a 0.5s settle
beat, then posts the thread. It gives up after 15s and replies anyway (late and possibly orphaned beats no answer),
and a failing lookup counts as "not visible yet", not as an error. A missing post comes back from `getPosts` as
HTTP 200 with an empty list (checked against the public AppView), so the wait can't mistake absence for failure.
Each reply logs how long the AppView took (`Mention … visible to the AppView after Nms`), which is the data for
tuning the numbers. Only replies to mentions need this: the horoscope, whimsy and phenomena posts are written to the
bot's own repo, which the AppView ingests in order, so a thread there can't outrun its own parent.

### 11.4 Custom Lexicon: `app.ase.profile`

Store user natal data as a structured record in the user's own PDS. This requires the user to authorize Hottie to write to their repo.

```json
{
  "lexicon": 1,
  "id": "app.ase.profile",
  "defs": {
    "main": {
      "type": "record",
      "description": "User natal placements for Hottie bot personalization.",
      "key": "literal:self",
      "record": {
        "type": "object",
        "required": ["sunSign"],
        "properties": {
          "sunSign": { "type": "string", "maxLength": 12 },
          "moonSign": { "type": "string", "maxLength": 12 },
          "risingSign": { "type": "string", "maxLength": 12 },
          "setAt": { "type": "string", "format": "datetime" }
        }
      }
    }
  }
}
```

**v1 fallback:** If PDS write authorization is not yet implemented, store all profile data in Hottie's own PostgreSQL `user_profiles` table only. The lexicon write is a progressive enhancement.

---

## 12. Queue & Worker Architecture

### 12.1 Queue Setup

Use **BullMQ + Redis** for the job queue.

```
Queue: "ase-readings"
Concurrency: 5 workers max
Job TTL: 30 seconds (stale mentions are discarded)
Retry: 2 attempts with exponential backoff
```

### 12.2 Job Payload

```typescript
interface ReadingJob {
  mentionUri: string; // AT URI of the post that mentioned Hottie
  mentionCid: string;
  authorDid: string;
  authorHandle: string;
  command: string; // raw command string extracted from post text
  enqueuedAt: string; // ISO timestamp
}
```

### 12.3 Worker Steps (in order)

1. Parse command from `job.command`
2. Resolve user profile (cache → PDS → bio → prompt `/set`)
3. If command requires transit data: fetch cached ephemeris (or refresh if stale)
4. Compute Impact Score, select Anchor Transit
5. Route to Decan Matrix → card selection
6. Evaluate aspects → compute orientation
7. Build `AseContext` object
8. Pass `AseContext` to Template Renderer → select template by `card × orientation × relationship_type`; interpolate slots → final post text
9. Format output per command type (thread splitting if > 300 chars)
10. Post reply thread via XRPC
11. Update `last_reading_at` / `last_pull_at` in `user_profiles`

### 12.4 Phenomena, Whimsy & Horoscope Queues

The autonomous posting pipelines (§2.2) each run on their own BullMQ queue/worker pair,
separate from `ase-readings` above and its rate limits (§14) — none is triggered by a
mention, so none goes through the Command Queue or the Worker Steps above.

| Queue           | Trigger                                                                       | Concurrency |
| --------------- | ------------------------------------------------------------------------------ | ----------- |
| `ase-phenomena` | `upsertJobScheduler`, fixed interval (`PHENOMENA_CHECK_INTERVAL_HOURS`) — §9.8 | 1           |
| `ase-whimsy`    | Self-rescheduling delay chain, random cadence — §9.7                          | 1           |
| `ase-horoscope` | `upsertJobScheduler`, fixed 5-min poll; each tick decides what is due — §16   | 1           |

`ase-phenomena` uses a fixed-interval repeatable schedule since its checks are genuinely
periodic. `ase-whimsy` instead re-adds its own next job (`queue.add(..., { delay })`) after
every tick, success or failure, since its cadence is randomized rather than fixed — a
self-rescheduling chain needs its own restart-safety (seed a job only if the chain isn't
already running) and failure-resilience (reschedule in a `finally` block) that a fixed
schedule gets for free from `upsertJobScheduler`.

---

## 13. Data Models

### 13.1 `user_profiles` — see Section 3.4

### 13.2 `reading_log`

```sql
CREATE TABLE reading_log (
  id            BIGSERIAL PRIMARY KEY,
  did           TEXT NOT NULL,
  command       TEXT NOT NULL,
  card          TEXT NOT NULL,
  orientation   TEXT NOT NULL,
  anchor_planet TEXT,
  anchor_degree NUMERIC,
  context_json  JSONB,          -- full AseContext for debugging
  created_at    TIMESTAMPTZ DEFAULT NOW()
);
```

**Status: unwired.** The table exists via migration but nothing in the codebase currently inserts
into it — no worker step writes a `reading_log` row. Documented here as the intended shape for
when that logging is added, not as a description of current runtime behavior.

### 13.3 `ephemeris_cache`

```sql
CREATE TABLE ephemeris_cache (
  id           SERIAL PRIMARY KEY,
  cached_at    TIMESTAMPTZ NOT NULL,
  expires_at   TIMESTAMPTZ NOT NULL,
  positions    JSONB NOT NULL    -- keyed by planet name; values are { sign, degree, isRetrograde }
);
```

Only the most recent non-expired row is used. Insert a new row every 2 hours.

### 13.4 `phenomena_state`

```sql
CREATE TABLE phenomena_state (
  planet         TEXT PRIMARY KEY,
  sign           TEXT NOT NULL,
  is_retrograde  BOOLEAN NOT NULL,
  decan          SMALLINT,          -- migration 010; 0-35, null until first recorded
  ingress_post_uri  TEXT,           -- migration 011: the last ingress post, until a decan post quotes it
  ingress_post_cid  TEXT,
  ingress_post_sign TEXT,           -- the sign that ingress post announced
  ingress_post_at   TIMESTAMPTZ,
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

The `ingress_post_*` columns (migration 011) remember each body's last ingress post so a later decan post
can quote it (§9.8); `takeIngressPost` clears them once quoted.

Last-known sign + retrograde status + decan per tracked planet (one row per planet in the 10-planet
`PLANETS` list; Sun/Moon rows always carry `is_retrograde = false`), diffed on every
phenomena-check tick to detect sign ingresses, retrograde stations and decan crossings (§9.8). Backs a standalone-post
feature (station retrograde/direct, sign ingress alerts) not otherwise described in this
document yet — see the note in this document's own maintenance history for scoping status.

### 13.5 `phenomena_posted_log`

```sql
CREATE TABLE phenomena_posted_log (
  id          SERIAL PRIMARY KEY,
  event_type  TEXT NOT NULL,
  event_date  DATE NOT NULL,
  posted_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  post_uri    TEXT,
  post_cid    TEXT,
  UNIQUE (event_type, event_date)
);
```

`post_uri` / `post_cid` (migration 012) hold the ref of the post made for a moon-phase event, so the weekly or
monthly horoscope thread that opens on that phase can quote it (§16). Nullable: older rows and eclipse rows have none.

Records which eclipse events have already been posted, keyed by `(event_type, event_date)` at day
granularity. Stations/ingresses don't need this table — the `phenomena_state` diff itself is
their dedup mechanism — but eclipses are detected via a forward search that would otherwise keep
matching the same future eclipse on every tick until its lookahead window is hit.

### 13.6 `moon_phase_state`

```sql
CREATE TABLE moon_phase_state (
  id          BOOLEAN PRIMARY KEY DEFAULT TRUE CHECK (id),
  phase       TEXT NOT NULL,
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

Singleton table (the `id`/`CHECK` trick guarantees at most one row) tracking the last-known moon
phase, diffed on every phenomena-check tick to detect transitions into one of the 4 principal
phases (New/First Quarter/Full/Last Quarter). Separate from `phenomena_state` because phase is a
joint Sun+Moon property, not a single planet's own state.

### 13.7 `whimsy_post_log`

```sql
CREATE TABLE whimsy_post_log (
  id         SERIAL PRIMARY KEY,
  sign       TEXT NOT NULL,
  directive  TEXT NOT NULL,
  punchline  TEXT,
  posted_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

Repeat-avoidance log for whimsy posts (§9.7) — uses the fragment text itself as the key rather
than a synthetic id, since the Pool A/B fragment libraries are plain string arrays with no id
column of their own. Repeat-avoidance queries always pull the N most recent rows.

### 13.8 `horoscope_posted_log` and `horoscope_headline_log`

Migration `009_horoscope_log.sql` (§16). `horoscope_posted_log` is one row per (cadence, period)
thread — `UNIQUE (cadence, period_key)`, claimed before the first post — carrying the real
`period_start`/`period_end`, `status` (`in_progress` / `complete`), thread progress (`root_uri`/
`root_cid`, `replies_done`, `last_uri`/`last_cid` = the next reply's parent), a worker `lease_until`,
and `updated_at` (the reference for the minimum gap between threads). `horoscope_headline_log` holds
the headline (planet + kind) each sign got per posted thread, `UNIQUE (cadence, period_key, sign)`,
and is what the §16 repeat penalty reads (last 3 per sign + cadence).

---

## 14. Rate Limiting & Anti-Spam

Rate limits are enforced **before** a job enters the worker (checked in the queue consumer).

| Rule                                                    | Limit            |
| -------------------------------------------------------| ---------------- |
| Minimum gap between any two interactions                | 30 seconds       |
| Max readings (`/reading`, `/divine`) per hour           | 5                |
| Max readings per day                                    | 20               |
| Max draws (`/draw`) per hour                            | 10               |
| `/help`, `/chart`, `/sign`, `/moon`, `/check`           | Not rate-limited |

`/divine` shares the same bucket as `/reading` — it's the same live-ephemeris
computation the limit was originally sized for, just under its post-redesign name.

**On rate limit hit:** Reply with a short message noting when the user can request again — e.g.
`"Hey! Slow down a little — try again in {n}s."` for the 30-second minimum-gap case. Do not
silently discard.

**Opt-in only:** Hottie never interacts with a user unless explicitly mentioned via a facet. No proactive DMs, no scanning for keywords.

---

## 15. Correspondence Tables

### 15.1 Major Arcana — Zodiac Sign Correspondences

| Sign           | Major Arcana      |
| -------------- | ----------------- |
| ♈ Aries       | IV. The Emperor   |
| ♉ Taurus      | V. The Hierophant |
| ♊ Gemini      | VI. The Lovers    |
| ♋ Cancer      | VII. The Chariot  |
| ♌ Leo         | VIII. Strength    |
| ♍ Virgo       | IX. The Hermit    |
| ♎ Libra       | XI. Justice       |
| ♏ Scorpio     | XIII. Death       |
| ♐ Sagittarius | XIV. Temperance   |
| ♑ Capricorn   | XV. The Devil     |
| ♒ Aquarius    | XVII. The Star    |
| ♓ Pisces      | XVIII. The Moon   |

### 15.2 Major Arcana — Planetary Correspondences

| Planet    | Major Arcana           |
| --------- | ---------------------- |
| ☉ Sun     | XIX. The Sun           |
| ☽ Moon    | II. The High Priestess |
| ☿ Mercury | I. The Magician        |
| ♀ Venus   | III. The Empress       |
| ♂ Mars    | XVI. The Tower         |
| ♃ Jupiter | X. Wheel of Fortune    |
| ♄ Saturn  | XXI. The World         |
| ♅ Uranus  | 0. The Fool            |
| ♆ Neptune | XII. The Hanged Man    |
| ♇ Pluto   | XX. Judgement          |

### 15.3 Minor Arcana — Element Correspondences

| Suit         | Element | Signs                    |
| ------------ | ------- | ------------------------ |
| 🔥 Wands     | Fire    | Aries, Leo, Sagittarius  |
| ⚔️ Swords    | Air     | Gemini, Libra, Aquarius  |
| ⛲ Cups      | Water   | Cancer, Scorpio, Pisces  |
| 🪙 Pentacles | Earth   | Taurus, Virgo, Capricorn |

### 15.4 The 36 Decan Matrix (Complete)

This table is the canonical data seed for the Decan Matrix Router. All degree ranges are inclusive on both ends at the arcminute level.

| Sign           | Decan | Degrees    | Chaldean Ruler | Minor Arcana    | Upright Meaning                                | Reversed Meaning                                 |
| -------------- | ----- | ---------- | -------------- | --------------- | ---------------------------------------------- | ------------------------------------------------ |
| ♈ Aries       | 1st   | 0°–9°59'   | ♂ Mars         | 2 of Wands      | Visionary planning, bold initiative            | Over-deliberation, fear of launching             |
| ♈ Aries       | 2nd   | 10°–19°59' | ☉ Sun          | 3 of Wands      | Expansion, foresight, ventures returning       | Delays, disappointment, looking backward         |
| ♈ Aries       | 3rd   | 20°–29°59' | ♀ Venus        | 4 of Wands      | Celebration, home harmony, stable foundation   | Domestic tension, internalized peace, transition |
| ♉ Taurus      | 1st   | 0°–9°59'   | ☿ Mercury      | 5 of Pentacles  | Scarcity mindset, external loss                | Spiritual renewal, structural recovery           |
| ♉ Taurus      | 2nd   | 10°–19°59' | ☽ Moon         | 6 of Pentacles  | Balanced giving, reciprocity                   | Power dynamics in generosity, strings attached   |
| ♉ Taurus      | 3rd   | 20°–29°59' | ♄ Saturn       | 7 of Pentacles  | Patient assessment, long-term investment       | Impatience, wasted effort, short-termism         |
| ♊ Gemini      | 1st   | 0°–9°59'   | ♃ Jupiter      | 8 of Swords     | Feeling boxed in, limits of your own making    | A mental unlock, seeing the alternatives         |
| ♊ Gemini      | 2nd   | 10°–19°59' | ♂ Mars         | 9 of Swords     | A racing mind, worry that won't let you rest   | Fear loosening its grip, a clearer look at what's real |
| ♊ Gemini      | 3rd   | 20°–29°59' | ☉ Sun          | 10 of Swords    | A hard ending, nowhere left to fall            | Overdue reinvention, early healing               |
| ♋ Cancer      | 1st   | 0°–9°59'   | ♀ Venus        | 2 of Cups       | Alchemical bond, mutual partnership            | Misaligned values, broken contracts              |
| ♋ Cancer      | 2nd   | 10°–19°59' | ☿ Mercury      | 3 of Cups       | Communal celebration, collaborative milestone  | Overindulgence, superficial ties                 |
| ♋ Cancer      | 3rd   | 20°–29°59' | ☽ Moon         | 4 of Cups       | Introspection, dynamic stagnation              | Renewed motivation, noticing unseen options      |
| ♌ Leo         | 1st   | 0°–9°59'   | ♄ Saturn       | 5 of Wands      | Creative friction, competition, growth-testing | Chaotic infighting, bypassing necessary struggle |
| ♌ Leo         | 2nd   | 10°–19°59' | ♃ Jupiter      | 6 of Wands      | Public victory, hard-won validation            | Fall from grace, hollow confidence               |
| ♌ Leo         | 3rd   | 20°–29°59' | ♂ Mars         | 7 of Wands      | Defending your position, high ground           | Exhaustion, yielding under pressure              |
| ♍ Virgo       | 1st   | 0°–9°59'   | ☉ Sun          | 8 of Pentacles  | Relentless craft, skill-building               | Perfectionism stalling output, rushed work       |
| ♍ Virgo       | 2nd   | 10°–19°59' | ♀ Venus        | 9 of Pentacles  | Material sovereignty, solitary abundance       | Overspending for status, gilded cage             |
| ♍ Virgo       | 3rd   | 20°–29°59' | ☿ Mercury      | 10 of Pentacles | Generational legacy, permanent architecture    | Cracks in the foundation, short-term thinking    |
| ♎ Libra       | 1st   | 0°–9°59'   | ☽ Moon         | 2 of Swords     | Strategic stalemate, objective ceasefire       | Forced choice, exposure of hidden truth          |
| ♎ Libra       | 2nd   | 10°–19°59' | ♄ Saturn       | 3 of Swords     | Separation, structural purge of illusion       | Unresolved grief, denial of loss                 |
| ♎ Libra       | 3rd   | 20°–29°59' | ♃ Jupiter      | 4 of Swords     | Enforced rest, a body and mind that need to heal | Returning too soon, running on empty           |
| ♏ Scorpio     | 1st   | 0°–9°59'   | ♂ Mars         | 5 of Cups       | Grief, focus on what was lost                  | Moving past sorrow, reclaiming what remains      |
| ♏ Scorpio     | 2nd   | 10°–19°59' | ☉ Sun          | 6 of Cups       | Ancestral memory, nostalgic gifts              | Clinging to the past, nostalgic distortion       |
| ♏ Scorpio     | 3rd   | 20°–29°59' | ♀ Venus        | 7 of Cups       | Overwhelm of options, illusion                 | Resolving illusion, grounding a vision           |
| ♐ Sagittarius | 1st   | 0°–9°59'   | ☿ Mercury      | 8 of Wands      | Swift movement, rapid alignment                | Miscalculated speed, scattered energy            |
| ♐ Sagittarius | 2nd   | 10°–19°59' | ☽ Moon         | 9 of Wands      | Resilience, fortress mentality, final push     | Dropping guard, boundary fatigue                 |
| ♐ Sagittarius | 3rd   | 20°–29°59' | ♄ Saturn       | 10 of Wands     | Heavy burdens, duty, overextension             | Collapse, delegation, releasing the load         |
| ♑ Capricorn   | 1st   | 0°–9°59'   | ♃ Jupiter      | 2 of Pentacles  | Dynamic balance, constant adaptation           | Chaotic juggling, dropping responsibilities      |
| ♑ Capricorn   | 2nd   | 10°–19°59' | ♂ Mars         | 3 of Pentacles  | Elite collaboration, masterful design          | Poor teamwork, misaligned blueprints             |
| ♑ Capricorn   | 3rd   | 20°–29°59' | ☉ Sun          | 4 of Pentacles  | Financial control, protecting reserves         | Holding on too tightly, fear masquerading as caution |
| ♒ Aquarius    | 1st   | 0°–9°59'   | ♀ Venus        | 5 of Swords     | A win that costs more than it's worth, conflict with no real winner | Empty resolution, long-term cost of winning |
| ♒ Aquarius    | 2nd   | 10°–19°59' | ☿ Mercury      | 6 of Swords     | Moving toward calmer waters                    | Stuck in transition, baggage weighing you down   |
| ♒ Aquarius    | 3rd   | 20°–29°59' | ☽ Moon         | 7 of Swords     | A quiet advantage, working around the obstacle | A plan unraveling, the truth coming to light     |
| ♓ Pisces      | 1st   | 0°–9°59'   | ♄ Saturn       | 8 of Cups       | Conscious departure, walking away              | Reluctance to leave, staying for a safety that's stopped serving you |
| ♓ Pisces      | 2nd   | 10°–19°59' | ♃ Jupiter      | 9 of Cups       | Wish fulfillment, self-contained abundance     | Dissatisfaction despite success, overindulgence  |
| ♓ Pisces      | 3rd   | 20°–29°59' | ♂ Mars         | 10 of Cups      | Emotional legacy, family harmony               | Fractured bonds, illusion of harmony             |

### 15.5 Court Card Modality Correspondences

| Court Rank | Modality              | Examples                                                   |
| ---------- | --------------------- | ---------------------------------------------------------- |
| Queens     | Cardinal (initiation) | Queen of Swords = Libra; Queen of Cups = Cancer            |
| Kings      | Fixed (mastery)       | King of Cups = Scorpio; King of Wands = Leo                |
| Knights    | Mutable (movement)    | Knight of Pentacles = Virgo; Knight of Wands = Sagittarius |
| Pages      | Pure element          | Page of Wands = Earth of Fire (unmanifested)               |

_Court cards appear in `/draw` draws only in v1. They are not produced by the decan engine (which covers only pips 2–10)._

### 15.6 Ruling Planet Table (new `/reading`'s Ground axis, §6.9)

Modern rulerships — chosen for consistency with §15.2's existing use of the outer planets
(Pluto/Uranus/Neptune already appear there), not the traditional 7-visible-planet system.

| Sign | Ruler | Sign | Ruler |
|---|---|---|---|
| ♈ Aries | ♂ Mars | ♎ Libra | ♀ Venus |
| ♉ Taurus | ♀ Venus | ♏ Scorpio | ♇ Pluto |
| ♊ Gemini | ☿ Mercury | ♐ Sagittarius | ♃ Jupiter |
| ♋ Cancer | ☽ Moon | ♑ Capricorn | ♄ Saturn |
| ♌ Leo | ☉ Sun | ♒ Aquarius | ♅ Uranus |
| ♍ Virgo | ☿ Mercury | ♓ Pisces | ♆ Neptune |

### 15.7 The 12 Whole Sign House Life Domains (new `/reading`'s Ground axis, §6.9)

Content adapted (not copied) from a user-supplied reference source, trimmed to this project's
established short-and-warm register and checked against §9.5's voice rules.

| House | Domain | Blurb |
|---|---|---|
| 1 | Self & Identity | This is playing out through your own sense of self — how you show up, not how others see you. |
| 2 | Money & Value | This is playing out in what you own, earn, and consider worth having. |
| 3 | Communication & Community | This is playing out through conversations, ideas, and the people nearby. |
| 4 | Home & Roots | This is playing out in your foundations — home, family, the private ground you stand on. |
| 5 | Creativity & Romance | This is playing out through what you make and who you love. |
| 6 | Work & Routines | This is playing out in the daily grind — habits, health, the small systems holding everything else up. |
| 7 | Partnerships | This is playing out between you and one other person — a mirror, not a solo project. |
| 8 | Transformation & Shared Resources | This is playing out beneath the surface — what's shared, owed, or quietly being let go of. |
| 9 | Philosophy & Travel | This is playing out through the bigger picture — beliefs, distance, whatever's pulling your view wider. |
| 10 | Career & Legacy | This is playing out in public — your work, your name, what people see when they look up. |
| 11 | Community & Hopes | This is playing out through your wider circle — the people you're building toward something with. |
| 12 | Rest & the Subconscious | This is playing out somewhere quiet — rest, dreams, whatever's working itself out beneath your notice. |

---

## 16. Version Roadmap

### v1 (This Spec)

**Commands:** `/help`, `/set`, `/sign`, `/draw`, `/reading`, `/divine`, `/moon`, `/chart`, `/check` (9 — `/divine` added when `/reading` was redesigned, §6.7-6.9; `/daily` removed in v1.3.0, §6.5; `/check` added post-v1.3.0 for live per-planet position + retrograde lookups)

**Engine:** Decan-based card selection for `/divine` (Minor Arcana 2–10) · Sun/Moon/Rising Big Three formula for `/reading` (§6.7-6.9) · `/draw` with 65% Major Arcana weighting (full 78 cards) · Aspect-based orientation logic for `/divine` (`/reading` never reverses, §6.9) · Static template library for `/divine` (432 synthesis blocks) plus a 26-entry connector/domain library for `/reading` (§9.6) · Bio parsing fallback · BullMQ queue · PostgreSQL profile cache · No LLM dependency

**Not in v1:** Birth time/location input, *Placidus* house calculation (`/reading`'s Whole Sign House placement in §6.9 needs no birth time and is in scope — it's a different, simpler system from the v3 item below), `/draw 3`, multi-card spreads, `/compat`, PDS lexicon writes (optional enhancement)

### v2

- `/draw 3` and named spreads (`/draw love`, `/draw career`, `/draw week`)
- Major Arcana card appearances in `/divine` (via the sign/planet major arcana table, §15.1-15.2)
  — **already satisfied for the new `/reading`**, whose card is always a Major Arcana drawn from
  §15.1 (§6.7); `/divine`'s decan engine still only ever yields the 36 Minor Arcana pips (§6.1)
- Venus, Mercury, Mars bio extraction (beyond Sun/Moon/Rising)
- Element relationship depth in Reading Composer
- `/chart` element bar with planetary ruler annotations
- `/compat @handle`
- PDS lexicon write for `app.ase.profile` (decentralized storage)

### v3

- Birth date/time/location input → full calculated natal chart
- House calculation (Placidus — a different, time-of-birth-dependent system from `/reading`'s
  already-shipped Whole Sign House placement, §6.9/§15.7, which needs no birth time)
- Planetary transits to natal houses
- Personalized tarot spreads
- Weekly digest (`/weekly`)
- Custom AT Protocol application records beyond the bot

### Planned — Horoscope upgrade (decisions recorded 2026-11-27; sessions 1-2 of 8 shipped, horoscope posts NOT yet built)

Design decisions agreed in a planning session. Work items 2-3 below and session 1 are **done**
(shipped 2026-11-27, 546/546 tests passing); the horoscope pipeline itself is not built. Implement as a dedicated
design pass, the way `/reading`'s redesign and phenomena were scoped. Check this list at the
start of each session and mark items done as they ship.

**Scoped work items**

1. **Horoscope posts** (new autonomous pipeline, §2.2 axis #3 → would become the fourth) — daily,
   weekly and monthly, broadcast per Sun sign (12 signs), closing with **🪐**.
2. ✅ **DONE — Rename `pull` → `draw`** — `draw` is the documented command; `pull` is a **silent
   alias** resolved in `parser.ts` (`COMMAND_ALIASES`), so the router, rate limiter and job
   processor only ever see `draw`. `commands/pull.ts` → `commands/draw.ts` (`handleDraw`); help
   text and spec wording updated. Deliberately **unchanged**: `src/tarot/pullDraw.ts` /
   `pullOrientation.ts` / `formatPull.ts` / `renderPull.ts` identifiers, the `last_pull_at` DB
   column, and the `ratelimit:pulls:<did>` Redis key (kept so in-flight counters survive).
3. ✅ **DONE — Whimsy 6 → 3 posts/day (later 2)** — `POSTS_PER_DAY` was 3 in `src/whimsy/whimsyCadence.ts`,
   with its tests updated. The 6am–6pm PST window is unchanged. **Cut again to 2/day on 2026-11-27**
   (`POSTS_PER_DAY` = 2), and **no whimsy at all on a New Moon day** — see "Post volume" below.
   **Restored to 6/day on 2026-12-10** (`POSTS_PER_DAY` = 6) with the sign-tarot content; the
   6am–6pm window, the New Moon rule and the horoscope-clearance rule are unchanged.
   **Set to 3/day on 2026-12-11** (`POSTS_PER_DAY` = 3).
3b. ✅ **DONE — Monochrome sign glyphs in readings** — new `monochromeGlyph(sign)` /
   `TEXT_PRESENTATION_SELECTOR` (U+FE0E) in `src/data/zodiac.ts`, used by the natal line of
   `/reading` only (`formatBigThreeReading.ts`). **`/divine` was deliberately kept as it was**
   (bare glyphs — decided 2026-11-27 after briefly extending it), as are `/chart`, `/sign` and
   `/check`'s planet glyphs. `ZODIAC[sign].glyph` stays bare because the bio parser matches
   user-typed glyphs against it. **Still to verify on a live Bluesky post** that clients honour
   U+FE0E. (Confirmed on a live post 2026-11-27, but see §16 "Session 8 notes": the **horoscope** headers did NOT end up
   using `monochromeGlyph`; the user chose the coloured emoji for those, via `emojiGlyph`. `/reading` is unchanged.)
4. **Grounding — no change.** `/reading`'s Ground axis already anchors on
   `natal.rising ?? natal.sun` (§6.9, `bigThreeSelection.ts`); the Moon drives the separate Mood
   axis (§6.8). The "use Rising instead of Moon" request was confirmed to be based on a
   misreading and dropped. Horoscope posts, being a Sun-sign broadcast with no per-user chart,
   have no Ground axis.

**Horoscope design decisions**

| Question | Decision |
| --- | --- |
| Post shape | **One thread per cadence**: a top-level post per day / week / month with one reply per sign (12 replies each ≤ 300 chars). Not 12 standalone posts. Uses `postStandalonePost` for the root plus reply-chaining for the signs. |
| Trigger model | **Always post, event-driven content.** Every sign gets a horoscope every cadence; the *content* comes from the strongest live transit / retrograde / ingress / aspect touching that sign (or its ruling planet). Quiet periods fall back to the Sun's current season or the Moon's current sign. |
| Voice | **Warm oracular** (§9.5's reading voice — including the no-clinical/no-moralizing rule), closing with **🪐**. Distinct from phenomena's 🔮 and whimsy's ✨. |
| Reply layout (decided) | Per-sign reply = **sign header → headline line → one supporting line → tarot line + 🪐**, ≤ 300 graphemes. The supporting line is the next-ranked candidate (§16 ranking below), so the content library must be combinable lines, not one block per sign. Illustrative (not live) example, 236 graphemes: `♊︎ Gemini` / `Mercury, your ruling planet, turns retrograde in Sagittarius, your house of partnerships. Say it twice, slowly, and let them answer.` / `Meanwhile the Moon in Taurus keeps your mornings quiet and your lists short.` / `The Magician · 8 of Wands 🪐` |
| Wording rule — don't over-shorten (decided) | Write **"your ruling planet"**, never the clipped "your ruler"; in general, don't trade meaning for brevity in horoscope copy — the 300-grapheme budget is already comfortable, so spell terms out. Applies to template authoring and its audit. |
| Sign glyphs (decided) | **Monochrome** zodiac glyphs: the sign character followed by the text-presentation selector **U+FE0E** (e.g. `♊︎`). The bare glyphs in `src/data/zodiac.ts` (U+2648–2653) default to *colour emoji* on most platforms, so the selector must be added; whether Bluesky clients honour it must be **verified on a live post/screenshot** before shipping (same lesson as the proportional-font bug). Scope (decided 2026-11-27): horoscopes **and `/reading`** get monochrome glyphs. `/divine`, `/chart`, `/sign` and `/check` keep their current glyphs (user confirmed `/divine` stays as it was). |
| Planet weights (approved 2026-11-27) | The cadence-weight table in the ranking proposal below is approved as written, including Moon = 0 for monthly. |
| Tarot enhancement | **Major + Minor.** Major Arcana = the sign's own card (§15.1) or the headline transiting planet's card (§15.2); Minor Arcana = the decan card for that planet's exact degree (existing `/divine` decan engine, §15.4). Both shown in each sign's horoscope. |
| Tailoring | **Sun-sign broadcast only.** No per-user data. A personalised `horoscope` mention command (using Sun + Rising) is an explicit **later phase**, not in this scope. |
| Timing | **Tied to astro events**, not fixed clock times. **Monthly = one lunar cycle, New Moon → New Moon** (decided). Weekly/daily anchors: see open questions. |
| Weekly anchor (decided) | **Lunar phases**: a weekly horoscope starts at each of the 4 principal phases (New → First Quarter → Full → Last Quarter, ~7.4 days apart — the same four events phenomena detects, §9.8). Same real-instant, claim-before-post mechanism as monthly; `period_key` = the phase's date. |
| Daily anchor (decided) | The daily horoscope posts **from 7:00am PST** (`America/Los_Angeles`, same timezone as whimsy's cadence). 7am is the earliest it may go out, not an exact-minute promise: a late tick posts it late within the grace window. |
| Same-day collisions (decided) | When daily, weekly and monthly all fall due on the same day (e.g. a New Moon), post **three separate threads, in the order monthly → weekly → daily** (big picture first), each **at least 30–45 minutes after the previous** — the gap is a **minimum**, not a target. No roll-up or replacement. The scheduler enforces the gap itself (delays the later job), and it must also hold across a restart or a late catch-up post. Because the daily goes last on a collision day, it can land well after 7am (earliest ~8:00–8:30am PST on a day where all three are due). |
| Monthly anchor | The period starts at the **real New Moon instant** (the existing exact-phase search, `src/astro/moonPhaseExact.ts`), *not* a fixed 29.5-day timer. The mean synodic month is ~29.53 days but individual cycles run roughly 29.2–29.8, so a fixed timer would drift off the actual New Moon by up to ~half a day and accumulate. Use ~29.5 only as a lookahead/sanity bound. |
| Dedup / catch-up rule (decided) | Same **claim-before-post** pattern as eclipses (`claimPhenomenaPost`, §13.5): a `horoscope_posted_log` row keyed `UNIQUE (cadence, period_key)` is inserted `ON CONFLICT DO NOTHING` *before* posting; losing the race means skip. `period_key` = the period's start instant (New Moon date for monthly, phase date for weekly, calendar date for daily). **Missed tick:** a tick that finds a period whose start has passed and is unclaimed posts it late, within a grace window (cadence-sized: e.g. hours for daily, a day or two for weekly/monthly); beyond the window it is skipped, never posted stale. **No double-post:** the claim row makes a restart or overlapping tick a no-op. **Failed post:** because a claim-before-post would otherwise lose a period for good on a transient Bluesky error, the claim records thread progress (root URI + replies done) and a failure leaves it resumable, so a retry continues the thread rather than reposting it. |

**Proposed headline ranking (DRAFT 2026-11-27 — not approved; numbers are starting points to tune)**

`impactScore.ts` (§6.3) scores a transit against one *user's natal chart*. A sign broadcast has no
natal degrees, so the proposal keeps its **100/80/60/40 scale, ×1.25 retrograde multiplier and
deterministic tie-break style** but swaps the inputs: the "natal point" becomes the **sign itself**,
compared by **whole-sign** relationship (the same sign-offset logic as §6.9's `houseOf`, no degree
needed). For each sign S and period window W (daily = the day from 7am PST, weekly = this phase →
next phase, monthly = this New Moon → next), candidates are scored and the top one is the
**headline**; the next one or two become supporting lines.

| Candidate event inside W | Base | Analogue in §6.3 |
| --- | --- | --- |
| Planet **ingresses into S**, or **stations** (Rx/direct) while in S | 100 | exact conjunction to Rising |
| **Ruling planet of S** ingresses or stations (anywhere) — `rulingPlanetOf(S)`, §15.6 | **110 — ranks highest (decided 2026-11-27)** | — (the "personal planet" boost) |
| **New/Full Moon or an eclipse in S** (quarter phases in S: 70) | 90 | — (phenomena events, §9.8) |
| Planet **occupies S** for part of W | 80 | conjunction to Rising |
| Planet in a **whole-sign aspect to S** (sextile 2 / square 3 / trine 4 / opposition 6 signs away) | 60 | any aspect to Sun |
| **Moon in S** (daily only) | 40 | any aspect to Moon |

Composite: `score = base × planetWeight[cadence] × (retrograde ? 1.25 : 1) × repeatPenalty`

- **`planetWeight` by cadence** (so the headline matches the timescale — Moon is the daily story,
  the outer planets the monthly one): Moon 1.0 / 0.3 / 0 · Mercury, Venus, Mars 0.9 / 0.9 / 0.7 ·
  Sun 0.6 / 0.8 / 1.0 · Jupiter, Saturn 0.5 / 0.7 / 1.0 · Uranus, Neptune, Pluto 0.4 / 0.6 / 1.0
  (daily / weekly / monthly).
- **Slow-planet occupancy is background, not news.** Saturn/Uranus/Neptune/Pluto *occupying* a
  sign lasts years and would otherwise headline that sign every post; their occupancy (80) and
  aspect (60) bases only win when nothing fresher exists. Their **ingress and station** events
  (100) still win normally.
- **`repeatPenalty` = ×0.5** if the same (planet, event kind) was that sign's headline in the last
  3 posts of the same cadence — a small log (like `whimsy_post_log`, §13.7) so a sign doesn't hear
  the same headline day after day.
- **Tie-break** (fully deterministic, mirrors `isBetterAnchor`): higher score → ruling-planet
  event → slower planet → stable `PLANETS` order.
- **Never empty — fallback chain:** if a sign has no candidate, use the **ruler's house
  placement**: `houseOf(S, rulerSign)` → the §15.7 domain blurb (existing `/reading` Ground
  machinery, `houseDomains.ts`) — always exists for all 12 signs. Quiet periods therefore still
  yield a real, specific line rather than filler.
- **Tarot from the headline:** Major = the headline planet's card (§15.2), or the sign's own card
  (§15.1) when the headline is a Moon/ruler-house fallback. Minor = the decan card
  (`decanRouter`) for the headline planet's degree **at the event time** (ingress → 0°, station →
  its station degree, occupancy → degree at period start).

*Implementation consequence:* horoscopes post at the *start* of their window, so ingresses,
stations and phases must be found **forward in time**. `computePlanetPosition(jdUt, …)` already
takes an arbitrary Julian Day, so a window scan (sampled positions → detect sign change /
retrograde flip) fits the existing engine; it is new code, though, since `phenomena/` only diffs
the *current* state against the last stored one.

**Session 2 implementation notes (shipped 2026-11-27 in `src/horoscope/`)**

Code map: `windowScanner.ts` (`scanWindow` → start snapshot + time-ordered ingress / station / phase /
eclipse events; `planetSegments`), `candidates.ts` (§16 table → scored candidates per sign),
`ranking.ts` (**every number lives here**: `BASE_SCORE`, `PLANET_WEIGHT`, multipliers, comparator),
`selectHoroscopes.ts` (headline, supporting, Major + Minor card as pure data), `recentHeadlines.ts`
(`RecentHeadlinesLookup` + in-memory fake). No posting, DB or copy yet.

Where the draft table was silent, the engine decided as follows — **all open for the user's
sign-off**:

- **Sampling:** every body is sampled hourly and consecutive samples are diffed with the existing
  `detectStationsAndIngresses`, then each event is bisected to ~10 s (a 30-day window is ~7 200
  ephemeris calls, well under 100 ms). A station's degree is the exact station degree.
- **Window edges:** `[start, end)`. Phases/eclipses use a 2-minute slack on *both* edges so the
  phase a weekly/monthly window is anchored on is never lost to the ~1-minute resolution of
  `moonPhaseExact.ts`, while adjacent windows still partition events with no double-count.
- **Phases and eclipses score at a flat 1.0 weight**, not the Moon's cadence weight (which would
  zero them monthly). A New Moon that is also a solar eclipse (or Full Moon + lunar eclipse) is
  reported once, as the eclipse. A phase counts for the **Moon's** sign.
- **Anchor boost (agreed 2026-11-27):** the phase a window *opens on* (a weekly thread's principal
  phase, a monthly thread's New Moon) scores **×1.15** (New/Full 103.5, quarters 80.5); an eclipse
  that stands in for the anchor New/Full Moon inherits it. Without it the anchor tied a Mercury/
  Venus/Mars ingress or station at 90 and lost on "slower planet". 103.5 still sits below a
  retrograde station (112.5) and a full-weight ruler event (110). Composite is now
  `base × planetWeight × retrograde × anchor × repeat`.
- **The Moon** forms no aspect candidates and has no generic "occupancy 80": its only state-based
  candidate is "Moon in S" (40, daily only). Its ingresses, ruler events (Cancer) and phases still
  apply on any cadence the weight table allows.
- **Slow-planet aspects are a tier, not a discount:** Saturn–Pluto whole-sign *aspects* sort below
  *every* non-background candidate regardless of score, and are used only when nothing else
  scored. **Softened 2026-11-27:** their *occupancy of the sign itself* ("Saturn is in your sign")
  is **not** background — it competes on its ordinary score (daily 40, weekly 56, monthly 80), so
  e.g. Saturn/Neptune in Aries can headline Aries weekly/monthly instead of being buried under
  passing aspects. Ingresses and stations were never affected. Moon aspects stay **off** (decided
  2026-11-27).
- **Retrograde ×1.25 skips plain occupancy (2026-11-27):** it applies to retrograde stations,
  ingresses and aspects from a retrograde body, not to a planet merely sitting in S. Otherwise
  retrograde Uranus/Neptune/Saturn/Pluto in a sign (≈40% of the year) would score 100 monthly and
  outrank a Full Moon in that sign (90).
- **Ingress-created occupancy is not double-counted:** a planet that *enters* S already has an
  ingress candidate; it gets no extra occupancy candidate for S (so the repeat penalty can't be
  dodged by the same planet reappearing as "occupying").
- **Supporting line = next-ranked candidate by a different *planet*** (stricter than "different
  event"); `null` only if nothing else scored, which never happens on real skies (tested).
- **Retrograde re-entry:** a retrograde planet slipping back into the previous sign is an ingress
  with `isRetrograde = true` and `degreeInSign ≈ 30°` (decan 3 of the old sign), not 0°, so it
  also earns ×1.25. The copy frames (sessions 4-6) will want a "slips back into" variant.
- **Ties** resolve by: non-background → score → ruler event → slower planet (Pluto … Mercury,
  Moon) → `PLANETS` order → kind → time → a stable discriminator; scores are rounded to 6 d.p.
  so 100 × 0.9 and 90 × 1.0 are a genuine tie.
- **Fallback chain:** no scoring candidate → `house_fallback` for the sign's ruling planet's
  position at window start (`houseOf`), Major = the sign's own card; Moon-in-sign headlines also
  use the sign's own Major.

**Session 3 implementation notes (shipped 2026-11-27)**

Code map: `src/horoscope/periods.ts` (anchors, windows, grace — pure), `schedule.ts` (the whole
"what goes out now" decision as one pure function), `horoscopePostedLog.ts` (claim + progress +
lease, DB), `headlineLog.ts` (the real `RecentHeadlinesLookup`), `postThread.ts` (resumable
root + 12 replies), `placeholderCopy.ts` (the `HoroscopeComposer` seam sessions 4-7 replace);
`src/queue/` `horoscopeQueue` / `horoscopeWorker` / `processHoroscopeTick` / `startHoroscope`;
`src/atproto/postThreadReply.ts`; migration `009_horoscope_log.sql`; flag `HOROSCOPE_ENABLED`
(default false; `startHoroscope` warns loudly if it is switched on while the composer is still the
placeholder).

- **Polling tick, not a delay chain.** `ase-horoscope` is an `upsertJobScheduler` fixed poll
  (every 5 min, concurrency 1) like phenomena — restart-safe and failure-proof for free. Every tick
  recomputes what is due from the clock + the database, so a restarted or late process rebuilds the
  exact same decision. **At most one thread per tick**, which is itself what spaces threads apart.
- **Release time.** Daily: 7:00am `America/Los_Angeles`. Weekly/monthly: the phase instant, at any hour
  (**user, 2026-11-27: the 7:00am Pacific floor they first had was dropped**, so a 3am New Moon posts at
  3am; `lunarReleaseAt` is gone). A collision with the daily is now the exception: only a phase within
  roughly 90 minutes before 7:00am (monthly 6:30 → weekly 7:15 → daily 8:00), or a morning the daily
  was missed, makes all three due together. A phase after 7am can post after that day's daily already
  went out (the monthly → weekly → daily order only governs periods that are due *together*).
- **Grace (missed tick).** Daily 6h (wide enough for 7:00 / 7:45 / 8:30 plus a retry); weekly and
  monthly 36h. Measured from the release time. Past it, the period is skipped and logged, never posted stale.
- **Collision gap = 45 min minimum**, measured from the previous thread's last *database* activity
  (`MAX(updated_at)`), so it holds across a restart and a late catch-up (a monthly caught up at
  9:00 puts the weekly at 9:45, not 7:45). If serving the gap would push a thread past its own
  deadline it is skipped and the next one is considered. A half-finished thread is resumed
  immediately, ignoring the gap (same thread, not a new one).
- **Claim.** `acquireThread` inserts the `horoscope_posted_log` row (`INSERT … ON CONFLICT DO
  NOTHING`) before the first post, under a per-cadence advisory lock, and judges "same period" on
  `period_start` ±6h rather than only the `period_key` string: the exact-phase search resolves to ~1
  minute and can disagree about the UTC date of a phase near midnight, which would otherwise give
  one New Moon two keys and a double post. `UNIQUE (cadence, period_key)` stays as the backstop.
  Verified by a concurrent-claim test (6 racers → 1 winner, including racers whose keys disagree).
- **Resumable thread.** Progress (root, `replies_done`, newest post as the next parent) is
  checkpointed after every single post; a worker also holds a 10-min lease so an overlapping
  process can't post the same replies. A failure releases the lease and keeps the progress, so the
  next tick continues the same thread — it never reposts the root or a sign already up. An
  unfinished thread past its deadline is abandoned, not resumed stale. Remaining edge: a crash
  *between* Bluesky accepting one reply and its checkpoint write would repost that one sign.
- **Headline log.** `recordReply` writes the reply checkpoint and that sign's headline
  (`horoscope_headline_log`, `UNIQUE (cadence, period_key, sign)`) in one transaction;
  `loadRecentHeadlines` returns each sign's last 3 for the cadence, newest first.
- **Post volume — decided 2026-11-27.** Whimsy is **2 posts/day, anywhere in its 6am–6pm Pacific
  window** (`POSTS_PER_DAY` = 2), and **none on a New Moon day**: `isNewMoonDay()` in
  `whimsyCadence.ts` is true for the whole Pacific calendar date of the exact New Moon instant, and
  `nextWhimsyDelayMs` rolls past such a day (the whimsy tick also skips posting on one, as a backstop,
  and keeps its chain alive). A horoscope thread was designed as ~13 posts (root + 12 signs), so a normal
  day was 13 (daily) + 2 whimsy; a New Moon day was 39 horoscope posts and zero whimsy; the weekly adds
  another thread about every 7 days. Averaged: ~17 posts/day plus phenomena events.
  **Superseded by the session 4 card layer (2026-11-27): each sign's reply is now 2 posts, so a thread is
  25 posts (root + 12 × 2).** A normal day is 25 (daily) + 2 whimsy; a New Moon day is **75** horoscope
  posts (monthly + weekly + daily all start that day: 3 × 25) and zero whimsy; a thread is ~every 7.4 days
  for the weekly. Averaged: ~31 posts/day (daily 25 + weekly ~3.4 + monthly ~0.85 + whimsy 2) plus
  phenomena events.
  **Superseded 2026-12-10: whimsy is back to 6 posts/day** (`POSTS_PER_DAY` = 6, same window, same
  New Moon rule) — ~35 posts/day averaged (daily 25 + weekly ~3.4 + monthly ~0.85 + whimsy 6). The
  New Moon day is unchanged: 75 horoscope posts, zero whimsy.
  **Superseded 2026-12-11: whimsy is 3 posts/day** (`POSTS_PER_DAY` = 3) — ~32 posts/day averaged.
- **Whimsy never posts beside a horoscope thread (hard guarantee, 2026-11-27).** While
  `HOROSCOPE_ENABLED` is on, `processWhimsyPost` asks `isClearOfHoroscope` (`whimsy/horoscopeClearance.ts`)
  before posting; whimsy yields, the horoscope scheduler is untouched. It is clear only if (a) no thread
  has posted anything in the last 30 min, and (b) the planner, evaluated 30 min ahead, has nothing to
  post — so a thread due to start within 30 min, a half-finished thread awaiting resume, and a thread
  held back by the 45-min gap all block it, on both sides of the thread. A period that has passed its
  grace window is skipped, so it stops blocking. A held-back tick logs nothing (it doesn't eat the
  daily cap) and retries in 5 min if the 6am–6pm window and quota allow (`retryAfterMs`). With the
  flag off the check isn't wired in (otherwise "a daily thread is due" would block whimsy forever).

**Session 4 implementation notes (shipped 2026-11-27, signed off)**

Code map: `src/horoscope/copy/frames.ts` (frames, time-slots, house phrases, `renderEventFrame`),
`stations.ts` (8 Rx + 8 direct), `ingresses.ts` (10), `types.ts` (`AdviceLine { headline, supporting }`).
Pure data + a pure renderer; nothing is wired into the placeholder composer yet (session 7).

- **Ingress lines cover 10 bodies, not 9.** The Moon is the tenth: the engine treats "Moon enters S"
  as an ordinary ingress, and it is Cancer's ruling-planet event.
- **10 frame kinds, each with a full and a short form.** Full = `{When}, {subject} … {sign}, {tail}.`;
  short = `Meanwhile, {subject} … {sign}.` (no time-slot, no house tail: the headline already placed the
  reader). Kinds: ingress, **ingress_retrograde ("slips back into")**, station Rx / direct, occupancy,
  aspect, phase, eclipse, moon_in_sign, house_fallback. Time-slot: Today / This week / This lunar cycle.
  Frames for occupancy, aspect, phase, eclipse, Moon-in-sign and house fallback exist already so the
  sentence layer is reviewable in one place; their *advice lines* are sessions 5-6.
- **House phrases are dedicated, not `houseDomain().name`** ("&" and up to 34 chars read badly in a
  sentence): "your house of partnerships", "…of shared resources", "…of rest and dreams", etc. House 1 is
  **"your own sign"** ("Venus enters Gemini, your own sign").
- **Ruler subject:** "your ruling planet Mars enters Gemini"; the Sun/Moon read "your ruling body the
  Moon". The engine knows whose ruler it is (every reply is addressed to one sign and `isRulerEvent` is
  per sign); a non-ruler planet is bare ("Mars enters Virgo").
- **Retrograde headlines reuse `PLANET_RETROGRADE_NOTE`**, minus the "Retrograde:" label, capitalised,
  em-dash → semicolon. No em-dashes in any horoscope copy; advice lines use semicolons.
- **Lines are combinable:** they name no sign, house, time or cadence, so one line serves all 12 signs,
  12 houses and 3 cadences. A test forbids any shared stock 3-word phrase between any two lines.
- **Reply layout (decided 2026-11-27, supersedes the earlier "one post when it fits"): every sign's
  reply is a thread of 2 posts.** Post 1 = `♍︎ Virgo` / headline / supporting. Post 2 = the card layer
  (`src/horoscope/copy/cards.ts`, `renderCardsPost`), closing with 🪐:
  ```
  🪄 The Magician · Mercury's card
  Focused will and clear intent turn ideas into action.
  🔥 Eight of Wands · Mercury at 3°15' Sagittarius, 1st decan
  Swift movement and quick alignment. 🪐
  ```
  (A divider line of 14 em-dashes now sits between the two cards, and the header glyph is the coloured emoji; see
  "Session 8 notes".)
  Why always 2: card meanings are long. Measured over every real combination (~5.3M, sign → ruling
  planet and house tied together): a names-only tarot line overflowed one post 0.06% of the time, +emoji
  and degree ~8%, +a short meaning ~33%, +meaning for both cards ~98%. Each post is proven ≤ 300
  graphemes in every combination (`copy.test.ts` for post 1, `cards.test.ts` for post 2).
- **Card layer.** Major = emoji + name + owner label + one warm gloss; Minor = suit emoji + name + *where
  the planet actually is* (exact degree to the arcminute, truncated, whole degrees drop the minutes: "0°",
  "14°31'") + decan ordinal + gloss. 22 Major glosses (all 22 appear: 10 via a planet, 12 via a sign) and 36
  decan glosses, authored fresh in horoscope voice (upright only; the `/draw` meanings are too heavy for a
  broadcast). Owner label = "Mars' card" / "the Moon's card" / "Virgo's card" (sign card on Moon-in-sign and
  ruler-house fallbacks), **dropped when it would repeat the card's own name** (The Sun). Card emoji are a
  deliberate, user-requested exception to §9.5's "prefer glyphs over pictographic emoji", scoped to card
  lines only. Major emoji: 🃏 🪄 🔮 🌹 🏛️ 📜 💞 🛡️ 🦁 🏮 🎡 ⚖️ 🙃 🌈 🏺 😈 🗼 ⭐ 🌙 ☀️ 📯 🌍 (Fool → World);
  suits 🔥 Wands · ⛲ Cups · ⚔️ Swords (was 🪶, changed 2026-11-27; §15.3 updated) · Cups was 💧, Death was 💀 (both changed 2026-12-10; the `/chart` water-element glyph too, §10.4) · 🪙 Pentacles.
- **Consequences for session 7:** the assembler posts 2 per sign, so the session-3 resumable-thread
  progress (`replies_done`, one post per sign today) and `postThread.ts` must tolerate 2 posts per sign
  (checkpoint after each post; a half-posted sign resumes at its second post). Thread volume roughly
  doubles: see "Post volume" in the session 3 notes (updated).

**Session 5 implementation notes (shipped 2026-11-27, signed off)**

Code map: `src/horoscope/copy/` `occupancies.ts`, `aspects.ts`, `lunations.ts` (phases + eclipses),
`moonInSign.ts`, and `adviceLine.ts` (`adviceLineFor(candidate)`: one switch over every candidate kind;
`house_fallback` still throws "session 6" until its line is authored).

- **45 headline + supporting pairs:** occupancy 9 (the Moon has none), aspect 18 (2 tones × 9), phases 4,
  eclipses 2, Moon-in-sign 12 (the only lines keyed by sign).
- **Aspects stay a two-tone split** (user liked it): sextile + trine = *harmonious*, square + opposition =
  *challenging* (`aspectTone` in ranking.ts). The frame names the exact aspect, so the advice doesn't.
  Challenging lines keep "a little honest tension" ("Pressure sharpens who you are…", "A firm limit offers
  structure…") but never read as a warning.
- **Voice (user, 2026-11-27): positive, present-tense, permission-giving invitations** ("Allow yourself to
  shine", "Welcome a fresh start"). A test rejects negations and doom words in batch B. Batch A (stations,
  ingresses) was **not** re-voiced; the Rx headlines are the reused /check notes.
- **Supporting connector rotates between "Meanwhile," and "Alongside this,"** (supersedes the single
  "Meanwhile" of session 4; "Elsewhere" was tried and dropped). `pickConnector(seed)` is a pure FNV-1a hash,
  never random, so a resumed thread rebuilds the same post; suggested seed `${cadence}|${periodKey}|${sign}`.
  The renderer takes the connector as its 4th argument (default "Meanwhile"); budget tests price the longer one.
- **Cross-batch guards** (`adviceLines.test.ts`, over batches A + B together): no duplicate line, no shared
  stock **four**-word phrase between any two lines, and no shared **three**-word phrase between any headline
  and any supporting line the engine could pair (different planets). Phrases that clash are reworded, not
  whitelisted.
- **Post-1 budget is now exact over every candidate kind** (header + headline + supporting ≤ 300, every
  sign × candidate × cadence × supporting), with the real linkages: a non-ruler planet's ingress/station only
  reaches the sign it enters; occupancy / phase / eclipse / Moon-in-sign are always in the reader's own sign;
  an aspect needs a sign 2, 3, 4 or 6 away. This replaced the batch-A-only budget test.

**Session 6 implementation notes (shipped 2026-11-27, signed off)**

Code map: `src/horoscope/copy/houseFallbacks.ts` (ruler-house fallback lines), `threadRoot.ts` (root openers +
helpers); `adviceLine.ts` now returns a line for every candidate kind (the "session 6" throw is gone);
`frames.ts` exports `seededIndex(seed, count)`, the FNV-1a hash `pickConnector` was already using.

- **Ruler-house fallback: 10 headline + supporting pairs, keyed by planet only** (every body rules some sign:
  Moon = Cancer, Sun = Leo, Pluto = Scorpio, ...). They describe the planet's *style*, never its sign or house,
  so one line serves all 12 houses ("Today, your ruling planet Mercury is in Scorpio, your house of work and
  routines. Your mind is alert and curious; follow its best questions."). The fallback only fires when nothing
  else scored, so there is no supporting candidate and the `supporting` text is **not rendered today**; it
  exists so the line has the same shape as every other. Guards cover it like batches A + B (cross-batch
  four-word / three-word phrase checks, positive-voice check, exact post-1 budget over all 12 × 12 placements).
- **Thread roots: 4 variants per cadence**, slots `{date}` (day or span), `{moon}` ("a Waxing Gibbous Moon in
  Virgo") and `{sun}` ("the Sun in Sagittarius"). Every variant carries a date and the Moon, speaks to the whole
  zodiac, points down the thread ("below" / "thread" / "replies") and closes with 🪐. The daily's first opener is
  "Hello horoscope hotties." (was "Hello hotties.", changed 2026-12-10) (user). One post, longest ≈ 175 graphemes; a test prices every variant on every date of the year.
- **Weekly and monthly roots quote the moon-phase post (user, 2026-12-16).** A weekly opens on a principal phase and a
  monthly on a New Moon, and the phenomena job already posts that phase (§9.8) up to one check interval (2h) before the
  instant, so the root embeds that post as a quote post (`app.bsky.embed.record`, same mechanism as a decan crossing quoting
  its ingress). The ref comes from `phenomena_posted_log.post_uri/post_cid` (§13.5), matched on phase and UTC date ±1 day
  (the two jobs root-find the instant separately). On a New Moon morning the monthly and the weekly both quote the same
  post. **A daily never quotes.** No kept ref (the job was down, an older row) means a plain root, never a blocked thread.
  The root's text is unchanged, so it still names the phase the quote card announces; whether to trim it is a copy call to
  make after seeing a real thread. The quote is only looked up when the root is first posted, so a resumed thread keeps its root.
- **Dates (user): three-letter abbreviations on the Pacific calendar**: "Fri, Nov 27" for a daily; "Nov 27 to
  Dec 4" for a span, with the month said once when both ends share it ("Dec 8 to 16").
- **Variant choice is a pure function of the window, never random** (a resumed thread rebuilds the same root).
  Dailies rotate by day number, so each opener returns every 4th day and consecutive days never repeat (user
  confirmed). Weekly and monthly windows are irregular, so they hash their start date via `seededIndex`; the same
  opener can occasionally land twice in a row.
- **Sky summary:** `rootSkyFrom(cadence, sun, moon)` turns two positions (the scan's `startPositions` carry them)
  into `{ sunSign, moonSign, moonPhase }`. A daily uses the ordinary 8-phase table; weekly and monthly windows open
  *on* a principal phase but the exact-phase search is only good to ~1 minute, so their elongation snaps to the
  nearest principal phase (otherwise 359.99° would read "Dark Moon"). The root renders from that struct, so
  the session 7 composer owes `composeRoot` one ephemeris lookup at `window.start`.
- **Done in session 7:** `composeRoot` now renders `renderThreadRoot` from the scan's `startPositions` (see
  "Session 7 implementation notes").
- **Follow-ups (user, 2026-11-27, after sign-off):** (1) the 7:00am Pacific floor on weekly and monthly release
  times is **dropped** (see "Release time" in the session 3 notes). (2) The **positive voice now covers batch A**
  (ingress + direct-station lines; the retrograde headlines stay the reused /check notes). Only two lines broke
  the rule and were reworded ("Try something delightfully new." for Uranus ingress; "Follow the gentle pull
  inside you." for Neptune direct); the negation test now covers every line except those retrograde headlines.

**Session 7 implementation notes (built 2026-11-27, awaiting sign-off)**

Code map: `src/horoscope/copy/assemble.ts` (the pure assembler: `renderSignHeader`, `renderSignPost`,
`renderSignReply`, `POSTS_PER_SIGN`), `src/horoscope/composer.ts` (the `HoroscopeComposer` interface, moved here
from `placeholderCopy.ts`, plus the real `horoscopeComposer`), `postThread.ts` (2-posts-per-sign resume),
`tests/horoscope/assemble.test.ts`, `tests/horoscope/candidateSpace.ts` (the shared candidate generator).
`main.ts` now wires `horoscopeComposer`; **`HOROSCOPE_ENABLED` stays off** until session 8's live dry-run.

- **Composer interface changed.** `composeRoot(cadence, window, sky)` takes the Sun and Moon `{sign, longitude}`
  (the window scan's `startPositions` already hold them, so the composer needs no ephemeris call of its own);
  `composeReply(selection, periodKey)` returns **`string[]` of exactly 2** posts. The period key seeds the
  supporting connector (`${cadence}|${periodKey}|${sign}`), so a resumed thread rebuilds the same post.
- **Post 1** = `♍︎ Virgo` / headline sentence + headline advice / supporting sentence + supporting advice (omitted
  when `selection.supporting` is null, always so for the ruler-house fallback). **Post 2** = `renderCardsPost`.
  **🪐 closes post 2 only** (as in the session 4 layout); post 1 carries no 🪐. The root carries its own.
- **Resume counts reply *posts*, not signs.** `replies_done` is now 0-24: sign = `floor(n / 2)`, part =
  `n % 2`. No migration: the column keeps its name (it still counts replies), and no live row can exist
  because the flag has never been on. A thread is **1 root + 24 replies = 25 posts**. A crash or failure between
  a sign's two posts resumes at that sign's *second* post, chained onto its first.
- **The headline is logged with a sign's LAST post, not its first.** `recordReply(…, headline | null)`. The
  repeat penalty reads `horoscope_headline_log`; logging after post 1 would let a resume re-select the sign
  against a history containing its own headline, and post 2's cards could then disagree with post 1. A test
  proves it: an interrupted thread's posts equal an uninterrupted thread's, text for text, whether interrupted
  between a sign's two posts or at a sign boundary.
- **Budget, through the real assembler.** `assemble.test.ts` renders post 1 for every sign × headline
  candidate × cadence × supporting candidate (different planet) × connector, plus the no-supporting case
  (~2.6M combinations; UTF-16 length is an upper bound on graphemes, so the segmenter only runs when a text could
  set a new worst) and asserts ≤ 300. Post 2 keeps the per-Major × decan × planet proof in `cards.test.ts`;
  `assemble.test.ts` adds every real selection from 8 skies × 3 cadences.
- **Voice lint on assembled sentences:** every distinct headline and supporting sentence the assembler can emit
  (all signs, cadences and connectors) passes `FORBIDDEN_PATTERNS`, no em-dash / stray slot / doubled
  punctuation, and every "your ruling …" is "planet" for planets and "body" for the Sun and Moon. Card *names* are
  exempt (proper nouns: "Wheel of Fortune" would trip the "fortune" pattern).

**Session 8 notes (2026-11-27; verification done, go-live decision pending)**

- **Dry run, production ephemeris (done).** One real daily (Fri Nov 27 2026), the latest real weekly (Full Moon
  Nov 24) and the latest real monthly (New Moon Nov 9) were built end to end with the real Swiss Ephemeris files
  (not the Moshier test flags), the real scanner and the real composer: **75 posts, worst 242 graphemes** (limit 300).
  The structure assertions (U+FE0E headers, no stray slots, 🪐 closers) live in `assemble.test.ts`; the dry run
  was read through by eye against them. A spot check of the
  daily's headline "your ruling body the Moon enters Leo" confirmed it against the raw ephemeris: the Moon
  really crosses into Leo at 11:20 UTC on Nov 28, inside the 7am-to-7am window (the Moon was running ~14.8°/day).
- **Live check (done 2026-11-27).** The first attempt failed with `Invalid identifier or password`, and I wrongly
  blamed a revoked app password. The real cause was the **stale handle**: `.env` still had the pre-rename
  `ASE_HANDLE=ase.tinylil.world` (see §11.1: a stale handle fails exactly this way). With `ASE_HANDLE=hottie.tinylil.world` and the
  user's refreshed app password it logged in (two rejected logins were spent first; Bluesky allows ~10 per 24h). One short
  thread per cadence went out on `@hottie.tinylil.world` (root + one sign's two posts = 9 posts: daily/Virgo,
  monthly/Aquarius, weekly/Cancer), was screenshotted on bsky.app, then **all 9 were deleted** (confirmed gone from the
  repo and from the AppView). Results:
  - **U+FE0E works:** `♍︎ Virgo` and `♒︎ Aquarius` rendered as monochrome text-style glyphs in the web client, not the
    coloured emoji form. (Checked on bsky.app web / Chrome on Windows only; the iOS and Android apps use their own
    fonts and were not checked.) **Decision (user, 2026-11-27): use the coloured emoji instead**, since they sit well
    beside the tarot card emoji. Horoscope headers now use `emojiGlyph(sign)` (glyph + U+FE0F, in `zodiac.ts`);
    `monochromeGlyph` stays for `/reading`, which is unchanged (that call is still open if the user wants both
    to match).
  - **Card emoji and 🪐 render in colour** (🗼 🪙 📯 ⚔️ and the planet), at the same size as the text; no line wrapped
    awkwardly in a ~700px column, and no post was rejected by the 300-grapheme limit.
  - **Threading is right:** Bluesky shows each as a 3-post thread (1/3, 2/3, 3/3), reply chain intact, each reply
    pointing at the root.
  - **The test posts were visible for ~1.5 minutes and a real account liked the weekly root**, so live checks on
    this account are not private; keep them to the minimum.
- **Card divider (user, 2026-11-27).** Post 2 now has a line between the two cards: `CARD_DIVIDER` in `cards.ts`, 14
  em-dashes. The user sketched 22, but Bluesky's font (Inter) sets an em-dash one em wide, so 22 is 352px at the 16px
  post size and would wrap on a phone, while 14 is 224px. Checked at a 290px phone-width column and on the live post:
  it stays one unbroken line. The em-dash ban applies to authored prose; the divider is the one deliberate exception,
  and the tests strip it before linting. Adds 15 graphemes to post 2; the every-combination budget still passes.
  **Superseded 2026-11-28 (user):** the divider is now `˙⋆⋆｡°✩⋆˚࿔✶⋆.˚✧.·.` (17 narrow glyphs, so no wrap risk, and
  no em-dashes left in it). Not yet deployed or checked live.
- **Real full-thread check (user-approved, 2026-11-27).** A complete real daily (root + 24 replies = 25 posts) was posted
  on `@hottie.tinylil.world` so the repeated cards could be seen live; Bluesky shows it as one thread, 1/25 to 25/25.
  Left up at the user's request until they have looked (delete with the throwaway script's `delete` mode).
- **Finding for the go-live decision: repeated card posts within one thread.** Cards come from the *headline planet*,
  and on a real day one transiting planet leads many signs: the Fri Nov 27 daily shows Mars' Tower + Eight of
  Pentacles post on 6 of 12 signs' replies, the weekly the same Mars cards on 8, the monthly the Sun's cards on 5.
  The copy is correct (each sign's card post is its own reply and reads fine alone) but a reader scrolling the whole
  thread sees the same two cards repeat. The ×0.5 repeat penalty only works across threads. Options if this reads
  as too repetitive live: (a) leave as is, (b) key post 2 on the *supporting* candidate when two signs share a
  headline planet, (c) vary the minor card by the sign's own decan placement. Not changed; user's call.
- **Daily time-slot dropped (user decision 2026-12-10; was "Today and tonight", 2026-11-27).** A daily headline now opens straight on the sky: "Mars in Libra, your house of partnerships, opposes your sign." / "Mercury enters Gemini, your own sign." `TIME_SLOT.daily` in `frames.ts` is the empty string, and `renderEventFrame` drops the orphaned comma and capitalises what now opens the sentence ("The Moon is in Gemini", "Your ruling planet Mars enters ..."). The full headline frame only, since the short supporting frame has no
  time-slot. (History: "Today and tonight" had replaced a plain "Today", which was wrong for events after midnight; a daily covers
  7:00am to 7:00am Pacific.)
  Weekly ("This week") and monthly ("This lunar cycle") keep their time-slot; the every-combination budget test still passes at ≤ 300.
  The Mercury harmonious-aspect supporting line "Send the message you drafted." is now "Share the words you've been saving."
- **`.env` handle.** `ASE_HANDLE` is now `hottie.tinylil.world` locally. §11.1 recommends setting it to the DID
  (`ASE_DID`) so a future rename can't break login again.
- **Still open for go-live:** (1) the repeated-cards finding above; (2) the user's decision to switch
  `HOROSCOPE_ENABLED` on (it is off); (3) the production `.env`/deploy env needs the same handle fix. The flag has
  not been touched.

**Proposed content library (DRAFT 2026-11-27 — shape agreed; supporting-line option decided as "richer")**

Goal: like `/reading`'s ~26-entry connector library (§9.6) rather than `/divine`'s 432 blocks —
a small set of *combinable* lines, since each sign's reply is assembled from the ranked candidates
(headline + one supporting line) plus a tarot line. Roughly **~125 new authored strings** with the
richer supporting lines (~80 before them), because most pieces already exist:

| Piece | Content | Source | New authoring |
| --- | --- | --- | --- |
| Header | `♊️ Gemini` (coloured emoji; was monochrome U+FE0E until the session 8 decision) | `zodiac.ts` glyph + U+FE0F (`emojiGlyph`) | 0 |
| Event frame | ~9 sentence templates, one per event kind: ruling-planet event (always the full words "your ruling planet"), ingress, station Rx/direct, occupancy, aspect, phase/eclipse, Moon-in-sign, ruler-house fallback — with a cadence time-slot ("today" / "this week" / "this lunar cycle") so one frame serves all 3 cadences | code | ~9 frames |
| House phrase | "…, your house of {partnerships}" — the 12 `houseOf(sign, planetSign)` domain names | `houseDomains.ts` names | 0 (reuse) |
| Headline advice line | one second-person action line per (planet × event kind) | Rx stations reuse `PLANET_RETROGRADE_NOTE` (8, re-audited); new: direct station 8, ingress 9, occupancy 9, aspect harmonious/challenging 9×2 | ~44 |
| Moon-in-sign (daily) | one line per sign | new (could reuse `SIGN_KEYWORDS` as a base) | 12 |
| Phase / eclipse in sign | New, First Quarter, Full, Last Quarter, lunar, solar | partly `moonPhaseInterpretations.ts` | ~6 |
| Supporting line (**richer — decided**) | "Meanwhile, {short event frame}." + a **dedicated short line per (planet × event kind)** — same grid as the headline advice, so it's roughly +44 strings, each a shorter/lighter companion to its headline line, in the same voice audit. `PLANET_MEANING` stays available as a last-resort fallback only. | frames above + new authored grid | ~44 + ~4 connector openers |
| Thread root post | one opener per cadence, with date and sky summary slots; ~4 variants each | new | ~12 |
| Tarot line | `The Magician · 8 of Wands 🪐` — names only, no meaning text | `majorArcana.ts` + `decans.ts` | 0 |

Why it stays small: the *house phrase* varies per sign automatically (the same Mercury-retrograde
event reads differently for each of the 12 signs), so one advice line per (planet × event kind)
yields 12 distinct headlines. Variants (2 per advice line) are only worth adding for the
repeat-prone fast planets (Moon, Mercury, Venus, Sun, Mars) — deferrable, since the repeat
penalty (above) already rotates headlines.

**Supporting line — decided 2026-11-27: richer.** A dedicated short line per (planet × event
kind) rather than the generic `PLANET_MEANING` tail. The extra authoring is accepted and will be
**split across several sessions** (see the session plan below).

**Guards (tests + process, per the §9.7/§9.5 discipline and the fragment-pool lesson):**
- Forbidden-word/voice lint: §9.5's list, plus clinical/diagnostic and Victorian-moralizing terms;
  and the **"your ruling planet" rule** (fail on any bare "ruler"; the Sun and Moon are
  "your ruling **body**" — they are luminaries, not planets — decided 2026-11-27); no em-dashes anywhere.
- **Enumerate every combination** — all sign × headline × supporting × cadence × tarot-line
  permutations — and assert ≤ 300 graphemes (`Intl.Segmenter`) at the worst case, not a sample.
- Seam checks: supporting line must be a *different* planet/event than the headline; no doubled
  connectors; no repeated stock phrase between headline and supporting line.
- Glyph check: every horoscope sign header carries U+FE0F (coloured emoji; changed from U+FE0E 2026-11-27); verified on a live Bluesky post.
- Process: author in batches → tone pass → user sign-off (as with `/pull` and `/divine`) →
  live-sample real output before calling it done.
- Cancer/Leo wrinkle — **agreed 2026-11-27, no change**: Cancer's ruling planet is the Moon and
  Leo's the Sun, so Cancer's ruler event (110) fires on every Moon sign change (~every 2.3 days;
  effectively daily cadence only, given the Moon's weekly 0.3 / monthly 0 weights). Intended.

**Proposed session plan (DRAFT — order is a suggestion; content batches are independent of each other)**

| # | Session | Delivers | Needs from user |
| --- | --- | --- | --- |
| 1 ✅ | Small shippable changes — **DONE 2026-11-27** | Whimsy 6→3/day (later 2/day, none on New Moon days); `pull`→`draw` with silent `pull` alias; U+FE0E glyphs in `/reading` only (`/divine` unchanged); tests + spec text (546/546 passing) | — |
| 2 ✅ | Event scanner + ranking engine — **DONE 2026-11-27** (numbers still awaiting sign-off, see "Session 2 implementation notes") | `src/horoscope/`: forward window scan (ingress/station/phase/eclipse + start snapshot); candidate scoring; headline + supporting + Major/Minor selection as data; `RecentHeadlinesLookup` interface + in-memory fake (real table = session 3); 606/606 tests passing | Sign-off on ranking numbers |
| 3 ✅ | Scheduler, queue & dedup — **DONE 2026-11-27** (see "Session 3 implementation notes") | `horoscope_posted_log` + `horoscope_headline_log` (migration 009), claim-before-post + resumable thread progress, 7am Pacific / lunar-phase anchors, 45 min collision spacing, `ase-horoscope` queue/worker, `HOROSCOPE_ENABLED` flag — all with **placeholder copy**; 665/665 tests passing | Decide the two open scheduling questions below |
| 4 ✅ | Content batch A + card layer — **DONE 2026-11-27** (see "Session 4 implementation notes") | `src/horoscope/copy/`: 10 event frames (full + short), 12 house phrases, 8 Rx + 8 direct station lines, 10 ingress lines (Moon included), `renderEventFrame`; **card layer** `cards.ts` (22 Major + 36 decan glosses, emoji, exact degree + decan, `renderCardsPost` = post 2 of each sign's reply); `tests/horoscope/{copy,cards}.test.ts` (voice lint + exact per-post budget enumeration) | Tone review (batch A done; card glosses awaiting sign-off) |
| 5 ✅ | Content batch B — **DONE 2026-11-27, signed off** (see "Session 5 implementation notes") | `src/horoscope/copy/`: occupancy (9), aspect (harmonious / challenging × 9), phases (4) + eclipses (2), Moon-in-sign (12) = 45 headline + supporting pairs; `adviceLineFor(candidate)` dispatcher; two-connector rotation; `tests/horoscope/adviceLines.test.ts` (168 horoscope tests, 746 overall, incl. cross-batch phrase guards + exact post-1 budget over every kind) | Tone review (done) |
| 6 ✅ | Content batch C — **DONE 2026-11-27, signed off** (see "Session 6 implementation notes") | `src/horoscope/copy/`: ruler-house fallback lines (10, planet-keyed) in `houseFallbacks.ts`; thread-root openers (4 × 3 cadences) + sky/date helpers in `threadRoot.ts`; connector openers were already done in session 5; `tests/horoscope/threadRoot.test.ts` (764 tests overall) | Tone review (done) |
| 7 ✅ | Assembler + tarot — **DONE 2026-11-27, signed off, committed `8662961`** (see "Session 7 implementation notes") | `copy/assemble.ts` (post 1 + post 2), real `horoscopeComposer` (`composer.ts`), 2-posts-per-sign resumable thread (`replies_done` counts posts 0-24, headline logged with a sign's last post), every-combination budget through the real assembler, voice lint on assembled output; 782/782 tests | Sign-off on real sample threads |
| 8 ✅ | Live verification — **DONE 2026-11-27, go-live decision pending** (see "Session 8 notes") | Real dry-run on the production ephemeris (75 posts); live check on Bluesky: U+FE0E monochrome glyph and card emoji confirmed on bsky.app web, threading confirmed, test posts deleted; daily wording | User's call on the repeated-cards finding and on switching `HOROSCOPE_ENABLED` on |

Sessions 1-3 need no authored content; 4-6 are pure authoring and can be done in any order or
interleaved with 2-3. Each session should end by ticking its row here and updating the memory
note.

**Open questions (unresolved — ask before building)**

- *(Cadence anchors, collision order, gap, daily-thread atomicity and the resumable-thread design are
  now all decided and built — see "Session 3 implementation notes".)* Still open:
  - *(Whimsy vs. horoscope threads is now a hard guarantee — see "Post volume" above.)*
- **Headline selection per sign — PROPOSAL drafted, awaiting approval** (see "Proposed headline
  ranking" below).
- **Content authoring.** Likely needs a template/fragment library per (sign × headline type ×
  cadence); size and the review process (§9.5 voice audit, as with `/pull`/`/divine` content)
  are unscoped.
- **New data:** done in session 3 — `horoscope_posted_log` + `horoscope_headline_log` (migration 009), the `ase-horoscope` queue/worker (§12.4), flag `HOROSCOPE_ENABLED`.

---

## 17. Environment & Dependencies

### 17.1 Environment Variables

```
# Bluesky credentials
ASE_HANDLE=did:plc:xxxxxxxxxxxxxxxxxxxx
ASE_APP_PASSWORD=xxxx-xxxx-xxxx-xxxx
ASE_DID=did:plc:xxxxxxxxxxxxxxxxxxxx

# Database
DATABASE_URL=postgresql://user:pass@localhost:5432/ase

# Redis
REDIS_URL=redis://localhost:6379

# Ephemeris
SWEPH_PATH=/path/to/ephe   # Swiss Ephemeris data files

# Config
EPHEMERIS_CACHE_TTL_HOURS=2
PHENOMENA_CHECK_INTERVAL_HOURS=2
WORKER_CONCURRENCY=5
DAILY_READINGS_LIMIT=20
HOURLY_READINGS_LIMIT=5
WHIMSY_ENABLED=false
HOROSCOPE_ENABLED=false    # §16 — the real copy is built and live-checked (v1.5.0); off by default, set true to go live
```

### 17.2 Core Dependencies

| Package                 | Purpose                                           |
| ----------------------- | ------------------------------------------------- |
| `@atproto/api`          | AT Protocol client (posting, profile fetch, XRPC) |
| `sweph` or `pyswisseph` | Swiss Ephemeris planetary position calculation    |
| `bullmq`                | Job queue                                         |
| `ioredis`               | Redis client                                      |
| `pg` / `postgres`       | PostgreSQL client                                 |
| `crypto` (stdlib)       | CSPRNG for seeded card draws                      |

### 17.3 Template Library

All authored content is static data bundled with the application. It requires no external service at runtime — this applies equally to `/divine`'s synthesis-block library and the new `/reading`'s connector/domain library, even though they're structured differently (§9.1 vs §9.6).

**`/divine`'s library** — `templates/readings.json`, an array of `ReadingTemplate` objects (§9.2). Requires 432 synthesis blocks (36 cards × 2 orientations × 6 relationship types). **Status: complete** — all 432 combos authored and voice-checked (§9.5); `npm run validate-templates` reports 0 missing.

**`/reading`'s content** (§9.6) — `src/reading/readingConnectors.ts` (14 entries: 7 Theme + 7 Mood connectors) and `src/data/houseDomains.ts` (12 house-domain entries), plus `src/data/rulingPlanet.ts` (12-entry data table, not prose). **Status: complete** — all 26 prose entries authored and voice-checked (§9.5).

**`/draw`'s content** (§9.4) — spread across `src/data/majorArcana.ts`, `src/data/courtCards.ts`, and `src/data/decans.ts`. 156 entries (78 cards × 2 orientations). **Status: complete.**

**Validation:** `npm run validate-templates` verifies every `/divine` `card × orientation × relationship_type` combination and every `/draw` `card × orientation` meaning has a corresponding entry; missing entries are reported as build errors. The fallback chain in §9.3 exists for `/divine` development only — tier 3 fallbacks must be treated as failing tests. The new `/reading`'s content has no fallback chain to validate this way, since its 26-entry library is small enough to be exhaustively enumerable by type (§9.6) rather than needing a coverage script.

---

_End of Specification. All tables, logic, and schemas in this document are implementation-ready. No design decisions remain open. `/divine` and `/reading` (§6.7-6.9, §9.6, §10.1b) are both fully implemented and tested, including `/divine`'s full 432-entry template library (§17.3), whimsy's voice guidelines (§9.7), phenomena's event/content model (§2.2, §9.8, §12.4), and the firehose's production resilience measures (§11.2b); `/daily` was removed in v1.3.0 (see the change note at the top). This document is the sole provenance record for the project — no external design-notes files are maintained alongside it._
