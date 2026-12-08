# Farewell Letters — Class 10 Keepsake Web App

A calm, tactile, mobile-first web app where Class 10 and Class 11 students exchange handwritten thank-you and farewell letters sealed in floating envelopes, powered by live Firebase Authentication and Cloud Firestore with installable PWA support.

---

## User Review & Critical Decisions

> [!IMPORTANT]
> The plan incorporates all preferences you confirmed during discovery. When you approve this plan, the first execution step will open the Firebase setup prompt so we can provision your live Firestore database and Google Sign-In project before wiring the app.

- **Confirmed — Live Firebase & Google Sign-In**: Users sign in with Google via popup authentication, stay signed in across visits, and confirm their display name (plus an optional section/house tag) on first login. All letters, stamps, and moderation reports persist live in Cloud Firestore with hardened security rules.
- **Confirmed — Upgraded Design & Richer Motion**: Evolves your attached Farewell Letters prototype onto a responsive React + Tailwind + Motion architecture with smoother 60fps GPU-composited envelope, flap, wax-seal, and sparkle animations while preserving the full 8-step touch flow.
- **Confirmed — Minimalist Keepsake Touches**: Keeps the interface serene and uncluttered while weaving in subtle cotton-paper grain textures, 3 muted heirloom wax-seal color variants, an optional short section/house tag on envelopes, and one-tap PNG keepsake card download for any letter.
- **Recommended Default — One Note Per Role**: Each student may post at most 1 Thank You note (Class 10) and 1 Farewell note (Class 11), with full ability to edit or delete their own sealed letter at any time.

---

## 1. Overview & Core Concept

- **What It Does**: Creates a shared digital letter-box for a graduating Class 10 batch. Students open a welcome envelope, sign in, browse a gently swaying two-column wall of sealed classmate envelopes, unfold letters to read full handwritten notes, press postage stamps onto favorites, write and wax-seal their own letters, download cherished letters as keepsake images, and follow a live Top 20 Most Stamped leaderboard.
- **Target Audience & Context**: Class 10 and Class 11 students using smartphones (360px–430px portrait viewports, often on variable mobile 4G networks) during farewell week and board exam season.
- **Key Value**: Transforms farewell messages from ephemeral chat texts into a calm, physical-feeling stationery keepsake that students can install to their home screen and revisit years later.

---

## 2. User Experience & Visual Design

### Key User Flows (8-Step Touch Journey)

1. **Welcome Card**: Opens with a gently rising warm paper card reading `"BEST OF LUCK FOR YOUR BOARD EXAMINATIONS ✨"` and `"Write a letter. Keep a memory."`, accompanied by a delicate 4-second golden progress bar and a `"Continue"` button for immediate dismissal.
2. **Home Screen — Single Sealed Envelope**: Reveals a single centered, gently floating cream envelope embossed with a warm gold wax seal and a soft `"Tap to open"` cue. Tapping smoothly unfolds the 3D flap, blooms a warm candlelight glow, peeks the stationery inside, and transitions into sign-in (or straight to the Notes Wall for returning signed-in students).
3. **Sign In & Keepsake Identity**: Presents a quiet stationery card with `"Continue with Google"` (loading spinner + friendly error states). On first sign-in, students confirm their handwritten display name and may add an optional short section or house tag (for example, `10-A` or `Tagore House`) that appears softly beneath their name on envelopes.
4. **Notes Wall (Main Screen)**: A 2-column scrollable grid of softly swaying envelopes with staggered organic float timings and tilts. Each envelope displays the writer's handwritten name, optional section/house line, subtle letter-type mark (`Thank You` or `Farewell`), chosen heirloom wax-seal tint, and corner postage-stamp count. Includes interactive filter tabs (`All`, `Thank You`, `Farewell`, `Mine`), lazy-loaded pagination, a subtle offline banner when disconnected, and a sticky thumb-friendly bottom bar (`Notes`, `Write`, `Leaderboard`).
5. **Open a Letter (Preview → Full Paper Reader)**: Tapping any envelope lifts its flap and glides a letter preview card upward out of the pocket showing the opening lines and quick stamp toggle. Tapping the preview expands it into a full-screen lined stationery reader with scrollable handwritten text, date, signature, close (`✕`) button, **touch swipe-down to dismiss**, one-tap **Save Keepsake Image** download, edit/delete actions for own notes, and a quiet `"Report note"` moderation option.
6. **Press a Postage Stamp**: Tapping `"Give Stamp"` drops and bounces the stamp emblem with a golden dust sparkle burst. Enforces one toggleable stamp per user per letter and blocks self-stamping on both client and database rules, updating counts immediately across the wall and leaderboard.
7. **Write, Fold & Wax-Seal**: Tapping `Write` opens a bottom sheet with two large touch choices (`"I'm in Class 10"` for a Thank You note; `"I'm in Class 11"` for a Farewell note, indicating if already posted so students can edit). Opens a lined writing sheet with a ≥16px handwritten textarea (preventing mobile auto-zoom), live 600-character counter, subtle 3-swatch wax-seal picker (Honey Gold, Antique Bronze, Dusty Rose-Brown), profanity filter check, and `"Seal & Send"`. Submitting plays a multi-stage fold → flap close → wax-seal press → upward float animation into the wall.
8. **Most Stamped Leaderboard**: `"Most Stamped Notes 🏆"` displays the live-updating Top 20 letters ranked by stamp count. Ranks 1–3 carry sculpted Gold, Silver, and Bronze-Brown wax-seal emblems; every row shows rank, handwritten name, letter type, tabular stamp total, and envelope affordance, opening the letter on tap.

### Visual Identity & Theme

- **Aesthetic Direction**: Heirloom stationery & warm nostalgia — tactile cotton paper, subtle ink linework, quiet whitespace, and understated golden highlights with zero visual clutter or neon accents.
- **Color Palette & Mood** (60-30-10 balance):
  - *Dominant Canvas (60%)*: Warm Parchment Cream (`#FFFBF2`) and Pure Cotton Paper (`#FFFFFF`), framed by soft antique linen (`#F3E8D8`) on desktop screens so the mobile keepsake viewport feels intentional and book-like.
  - *Structural Surfaces & Ink (30%)*: Soft Warm Paper Tint (`#F9EFE8`), Envelope Fold Shadow (`#DFC1A9`), Muted Sepia Ink (`#695C52`), and Deep Espresso Ink (`#5A3A1E`) ensuring ≥4.5:1 WCAG AA readability.
  - *Accent Budget (10%)*: Golden Brown (`#8B5E34`) and Warm Accent Gold (`#B8864B`) with soft satin-gold gradients reserved for primary actions, wax seals, and active navigation states.
- **Typography & Hierarchy**:
  - *Display / Headings*: `Cormorant Garamond` (600/700, balanced wrapping, airy editorial rhythm).
  - *Handwritten Letters & Names*: `Caveat` (400/600, generous line-height aligned to subtle stationery ruling).
  - *UI Labels & Controls*: `Poppins` (300/400/500, crisp legibility, `tabular-nums` on all stamp counts and character counters, ≥16px on all form inputs).
- **Layout, Touch Ergonomics & Restraint**:
  - Strictly tailored to 360px–430px mobile touch ergonomics (`100dvh`, `env(safe-area-inset-top/bottom)`, zero horizontal scroll, ≥48px touch targets on all buttons and rows, zero hover-dependent interactions).
  - Aggregate height of sticky top header + bottom navigation kept compact (≤15% of mobile viewport height), maximizing vertical reading space.
  - Clean unboxed metadata (subtle typographic marks and postage-corner stamps rather than heavy pill badge clusters).
- **Interactive Feedback & Motion**:
  - Ambient drifting golden dust motes in the background plus gentle envelope sway and tactile spring curves (`cubic-bezier(0.22, 1, 0.36, 1)`).
  - Strictly GPU-composited properties (`transform`, `opacity`) for 60fps performance on budget phones, with full `prefers-reduced-motion` compliance.
  - Non-intrusive bottom toasts, inline validation states, confirmation modals (no native browser alerts), loading skeletons, and clean empty states.

---

## 3. Key Product Decisions & Trade-Offs

- **Google Sign-In with Editable Keepsake Identity**
  - *Chosen Approach*: Use Firebase Google Sign-In (`signInWithPopup`) paired with a lightweight first-visit profile step to confirm the student's display name and optional section/house tag.
  - *Why*: Provisioned automatically and securely inside this environment with zero password-reset friction for students, verified email status out of the box, and instant return-visit persistence.
  - *Alternatives Considered*: Email/password or passwordless email links require manual Firebase Console provider configuration and add friction on mobile classrooms.

- **Client-Side Canvas Keepsake Image Export**
  - *Chosen Approach*: Render any opened letter onto an offscreen high-DPI HTML5 Canvas styled like warm lined stationery with handwritten text, date, wax-seal emblem, and author signature, exporting directly as a PNG download.
  - *Why*: Works instantaneously offline, requires zero external servers or heavy DOM-screenshot libraries, keeps page weight tiny for slow 4G, and produces crisp shareable keepsake cards.
  - *Alternatives Considered*: Heavy HTML-to-image libraries add bundle weight and frequently misrender custom web fonts on mobile Safari.

- **Quota-Efficient Live Sync & Deterministic Note Ownership**
  - *Chosen Approach*: Give each user's note a deterministic ID combining user ID and note type (`{uid}_thankyou` or `{uid}_farewell`), enforce 1 note per type directly in Firestore rules, and mirror the current user's stamped note IDs under their private stamp index during the stamp transaction.
  - *Why*: Eliminates expensive per-envelope stamp lookups (saving dozens of Firestore reads per page load), keeps 4G loading snappy, and makes the one-note-per-type limit tamper-proof at the database layer.
  - *Alternatives Considered*: Fetching each envelope's stamp subcollection individually would waste reads and slow down mobile rendering.

- **Strict PII Isolation in Firestore**
  - *Chosen Approach*: Store email addresses only in the owner-private user profile document (`users/{uid}`) while public letters carry only the chosen display name and optional section/house tag.
  - *Why*: Classmates can enjoy the shared Notes Wall and Leaderboard without exposing any student's email address to other users.

---

## 4. Technical Architecture & Data Strategy *(Technical Reference)*

### System & Component Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                     PWA Shell (360–430px Mobile Frame)                  │
│   Service Worker (Offline Cache) · Manifest (#8B5E34) · Dust Particles  │
└───────────────────────────────────┬─────────────────────────────────────┘
                                    │
┌───────────────────────────────────▼─────────────────────────────────────┐
│                    App Controller & Auth Readiness Gate                 │
│   Firebase Connection Check · Auth Session · Real-Time Notes Listener   │
│   Personal Stamp Index Listener · Toast & Confirm Dialog State          │
└──────────┬────────────────────────┬────────────────────────┬────────────┘
           │                        │                        │
           ▼                        ▼                        ▼
┌─────────────────────┐  ┌──────────────────────┐  ┌──────────────────────┐
│  Onboarding Screens │  │   Authenticated App  │  │  Interactive Layers  │
│  ─────────────────  │  │  ──────────────────  │  │  ──────────────────  │
│  • Welcome Popup    │  │  • Compact Header    │  │  • Envelope Preview  │
│    (4s auto-fade)   │  │    + PWA Install CTA │  │    (Flap + Slide-Up) │
│  • Hero Envelope    │  │  • Notes Wall Grid   │  │  • Full Paper Reader │
│    (3D Flap + Glow) │  │    (Filters, Lazy    │  │    (Swipe-Down,      │
│  • Google Sign-In   │  │     Load, 2-Col)     │  │     Stamp Sparkles,  │
│    + Name & Tag     │  │  • Leaderboard View  │  │     PNG Keepsake,    │
│    Confirmation     │  │    (Live Top 20 +    │  │     Edit/Delete,     │
│                     │  │     Wax Rank Seals)  │  │     Report Modal)    │
│                     │  │  • Sticky Bottom Nav │  │  • Write Role Sheet  │
│                     │  │    (Notes/Write/Top) │  │  • Lined Composer    │
│                     │  │                      │  │    (Profanity Check, │
│                     │  │                      │  │     Wax Swatches,    │
│                     │  │                      │  │     Fold+Seal Anim)  │
└──────────┬──────────┘  └──────────┬───────────┘  └──────────┬───────────┘
           │                        │                         │
           └────────────────────────┼─────────────────────────┘
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                 Firebase Auth + Cloud Firestore Backend                 │
│  • users/{uid} (private profile & email)                                │
│  • users/{uid}/stamps/{noteId} (user's live stamped index)              │
│  • notes/{noteId} (shared letters, stampCount, waxColor, authorTag)     │
│  • notes/{noteId}/stamps/{uid} (1 stamp/user, no self-stamp, atomic tx) │
│  • reports/{reportId} (moderation queue, create-only)                   │
└─────────────────────────────────────────────────────────────────────────┘
```

### Data Model & Security Rules Strategy

- **User Profile (`users/{uid}`)**: Stores `displayName` (1–32 chars), optional `sectionTag` (0–20 chars), `email`, `createdAt`, and `updatedAt`. Strictly owner-only read and write (no cross-user PII exposure).
- **Shared Letters (`notes/{noteId}`)**: Deterministic ID (`{uid}_thankyou` or `{uid}_farewell`). Stores `authorId`, `authorName`, optional `authorTag`, `type` (`"thankyou" | "farewell"`), `waxColor` (`"gold" | "bronze" | "rose"`), `text` (10–600 chars), `stampCount` (integer ≥ 0), `createdAt`, and `updatedAt`.
  - *Rules*: Verified signed-in users can read/list bounded notes; authors can create their own note (with `stampCount == 0`), edit only `text`, `authorName`, `authorTag`, `waxColor`, and `updatedAt`, or delete their own note; non-authors may only increment/decrement `stampCount` by ±1 atomically alongside creating/deleting their stamp document.
- **Stamps (`notes/{noteId}/stamps/{uid}` & `users/{uid}/stamps/{noteId}`)**: Updated together in a single Firestore transaction. Security rules block self-stamping (`authorId != request.auth.uid`), guarantee strict 1-stamp-per-user ownership, and verify atomic sync with `stampCount`.
- **Moderation Reports (`reports/{reportId}`)**: Stores `noteId`, `reporterId`, optional `reason` (≤ 160 chars), and server `createdAt`. Create-only for signed-in verified users; unreadable and unmodifiable from clients.

### Interactive Component & State Mapping

- **Auth & Profile Setup**: `signInWithPopup` → checks `users/{uid}` → if new or missing name, displays inline Name + optional Section/House confirmation → persists profile and unlocks real-time `notes` (bounded `limit(50)` + Load More) and `users/{uid}/stamps` subscriptions.
- **Note Reading & Stamping**: Tapping any wall envelope or leaderboard row opens the Envelope Preview overlay → tapping the card transitions cleanly to the Full Paper Reader (listening for touch `touchstart`/`touchmove`/`touchend` vertical drag when scrolled to top to swipe-close) → tapping `"Give Stamp"` executes the atomic stamp transaction, triggers the bounce + sparkle burst, and synchronizes all views instantly.
- **Keepsake Image Download**: Tapping `"Save Keepsake"` waits for `document.fonts.ready`, draws the letter onto a 1080×1440 stationery canvas with lined texture, wax emblem, handwritten message, author signature, and optional section tag, and triggers a clean client-side PNG download.
- **Composer & Moderation**: Client-side profanity filter validates message text before write; `"Seal & Send"` saves to Firestore and runs the 4-stage fold/seal/float sequence; `"Report note"` opens an in-app confirmation modal with optional reason input and writes to `reports`.
- **PWA & Resilience**: `vite-plugin-pwa` generates the service worker with font/asset caching and `#8B5E34` manifest + proper 192px, 512px, maskable, and 180px iOS PNG icons; an in-app install button handles Android/Chrome `beforeinstallprompt` and iOS Safari instructions while suppressing itself when already installed; a subtle offline notice surfaces if connectivity drops.
