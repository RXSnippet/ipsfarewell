/**
 * Farewell Letters — Main Application Controller (ES Module)
 * Implements the complete 8-step mobile-first touch experience.
 */
import { getBackend } from "./firebase.js";

/* =========================================================================
   Basic Profanity Filter (keeps the keepsake wall kind & respectful)
   ========================================================================= */
const BLOCKED_WORDS = [
  "fuck", "shit", "bitch", "asshole", "bastard", "dick", "cunt",
  "slut", "whore", "idiot", "stupid", "moron", "dumbass", "chutiya",
  "madarchod", "bhenchod", "harami", "kamina", "bc", "mc"
];

function containsProfanity(text) {
  const lower = text.toLowerCase();
  return BLOCKED_WORDS.some((word) => {
    const pattern = new RegExp(`\\b${word}\\b`, "i");
    return pattern.test(lower);
  });
}

/* =========================================================================
   App State
   ========================================================================= */
const state = {
  backend: null,
  user: null,
  notes: [],
  stampsMap: {},
  filter: "all",
  visibleLimit: 8,
  activeTab: "notes",
  activeNoteId: null,
  composerType: "thankyou",
  editingNoteId: null,
  unsubscribe: null,
  welcomeTimer: null,
  toastTimer: null,
  dialogResolver: null
};

const $ = (id) => document.getElementById(id);

/* =========================================================================
   Ambient Golden Dust Particles
   ========================================================================= */
function initDustParticles() {
  const layer = $("dust-layer");
  if (!layer) return;
  const count = 14;
  const frag = document.createDocumentFragment();
  for (let i = 0; i < count; i++) {
    const dot = document.createElement("span");
    dot.className = "dust-dot";
    const size = 4 + (i % 4) * 2.5;
    dot.style.width = `${size}px`;
    dot.style.height = `${size}px`;
    dot.style.left = `${(i * 19 + 7) % 94}%`;
    dot.style.top = `${15 + ((i * 23) % 80)}%`;
    dot.style.setProperty("--dur", `${9 + (i % 5) * 2.2}s`);
    dot.style.setProperty("--delay", `${-(i * 1.1)}s`);
    dot.style.setProperty("--dx", `${(i % 2 === 0 ? 1 : -1) * (10 + (i % 4) * 5)}px`);
    dot.style.setProperty("--peak", `${0.28 + (i % 3) * 0.14}`);
    frag.appendChild(dot);
  }
  layer.appendChild(frag);
}

/* =========================================================================
   Toast & In-Page Dialog Helpers
   ========================================================================= */
function showToast(message) {
  const toast = $("toast");
  if (!toast) return;
  clearTimeout(state.toastTimer);
  toast.textContent = message;
  toast.hidden = false;
  requestAnimationFrame(() => toast.classList.add("is-visible"));
  state.toastTimer = setTimeout(() => {
    toast.classList.remove("is-visible");
    setTimeout(() => { toast.hidden = true; }, 280);
  }, 2600);
}

function openDialog({ title, message, confirmLabel = "Confirm", showReason = false }) {
  return new Promise((resolve) => {
    state.dialogResolver = resolve;
    $("dialog-title").textContent = title;
    $("dialog-message").textContent = message;
    $("dialog-confirm-btn").textContent = confirmLabel;
    const reasonWrap = $("dialog-reason-wrap");
    const reasonInput = $("dialog-reason");
    reasonWrap.hidden = !showReason;
    reasonInput.value = "";
    $("dialog-overlay").classList.add("is-active");
  });
}

function closeDialog(confirmed) {
  $("dialog-overlay").classList.remove("is-active");
  if (state.dialogResolver) {
    const reason = $("dialog-reason").value.trim();
    const resolve = state.dialogResolver;
    state.dialogResolver = null;
    resolve({ confirmed, reason });
  }
}

/* =========================================================================
   Screen Navigation
   ========================================================================= */
function showScreen(screenId) {
  ["screen-home", "screen-login", "screen-app"].forEach((id) => {
    const el = $(id);
    if (el) el.classList.toggle("is-active", id === screenId);
  });
}

function switchTab(tab) {
  state.activeTab = tab;
  $("view-notes").classList.toggle("is-active", tab === "notes");
  $("view-leaderboard").classList.toggle("is-active", tab === "leaderboard");
  $("nav-notes").classList.toggle("is-active", tab === "notes");
  $("nav-leaderboard").classList.toggle("is-active", tab === "leaderboard");

  if (tab === "notes") {
    $("nav-notes").setAttribute("aria-current", "page");
    $("nav-leaderboard").removeAttribute("aria-current");
    $("header-title").textContent = "Farewell Letters";
  } else if (tab === "leaderboard") {
    $("nav-leaderboard").setAttribute("aria-current", "page");
    $("nav-notes").removeAttribute("aria-current");
    $("header-title").textContent = "Leaderboard";
  }
}

/* =========================================================================
   STEP 1: WELCOME POPUP
   ========================================================================= */
function initWelcomePopup() {
  const overlay = $("welcome-overlay");
  const progressBar = $("welcome-progress-bar");
  const continueBtn = $("welcome-continue-btn");

  requestAnimationFrame(() => progressBar.classList.add("is-running"));

  const dismissWelcome = () => {
    if (!overlay.classList.contains("is-active")) return;
    clearTimeout(state.welcomeTimer);
    overlay.classList.add("is-leaving");
    setTimeout(() => {
      overlay.classList.remove("is-active", "is-leaving");
      showScreen("screen-home");
    }, 320);
  };

  continueBtn.addEventListener("click", dismissWelcome);
  state.welcomeTimer = setTimeout(dismissWelcome, 4000);
}

/* =========================================================================
   STEP 2: HOME SCREEN — SINGLE ENVELOPE TAP TO OPEN
   ========================================================================= */
function initHomeScreen() {
  const btn = $("hero-envelope-btn");
  const glow = $("hero-glow");

  btn.addEventListener("click", () => {
    if (btn.classList.contains("is-opening")) return;
    btn.classList.add("is-opening");
    glow.classList.add("is-lit");

    setTimeout(() => {
      if (state.user) {
        enterAuthenticatedWall();
      } else {
        showScreen("screen-login");
      }
      // Reset hero envelope if user signs out later
      setTimeout(() => {
        btn.classList.remove("is-opening");
        glow.classList.remove("is-lit");
      }, 450);
    }, 640);
  });
}

/* =========================================================================
   STEP 3: LOGIN WITH EMAIL
   ========================================================================= */
function initLoginScreen() {
  const form = $("login-form");
  const emailInput = $("login-email");
  const passInput = $("login-password");
  const nameInput = $("login-name");
  const errorEl = $("login-error");
  const submitBtn = $("login-submit-btn");
  const spinner = submitBtn.querySelector(".btn-spinner");
  const btnLabel = submitBtn.querySelector(".btn-label");
  const quickDemoBtn = $("login-demo-quick-btn");

  if (state.backend.isDemo) {
    $("demo-mode-pill").hidden = false;
    quickDemoBtn.hidden = false;
  }

  async function doLogin(email, password, displayName) {
    errorEl.hidden = true;
    submitBtn.disabled = true;
    spinner.hidden = false;
    btnLabel.textContent = "Opening wall…";

    try {
      const user = await state.backend.signInWithEmail(email, password, displayName);
      state.user = user;
      enterAuthenticatedWall();
      showToast(`Welcome, ${user.displayName}`);
    } catch (err) {
      errorEl.textContent = err.message || "Unable to sign in right now.";
      errorEl.hidden = false;
    } finally {
      submitBtn.disabled = false;
      spinner.hidden = true;
      btnLabel.textContent = "Continue";
    }
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    doLogin(emailInput.value, passInput.value, nameInput.value);
  });

  quickDemoBtn.addEventListener("click", () => {
    const sampleName = nameInput.value.trim() || "Riya Banerjee";
    doLogin("riya.class10@school.edu", "farewell2026", sampleName);
  });
}

function enterAuthenticatedWall() {
  $("user-name-display").textContent = state.user.displayName;
  showScreen("screen-app");
  switchTab("notes");

  if (state.unsubscribe) state.unsubscribe();
  state.unsubscribe = state.backend.subscribeNotes((notes, stampsMap) => {
    state.notes = notes;
    state.stampsMap = stampsMap || {};
    renderNotesWall();
    renderLeaderboard();
    syncOpenOverlays();
  });
}

/* =========================================================================
   STEP 4: NOTES WALL (2-COLUMN FLOATING ENVELOPES + LAZY LOAD)
   ========================================================================= */
function getNoteById(id) {
  return state.notes.find((n) => n.id === id) || null;
}

function hasUserStamped(noteId) {
  if (!state.user) return false;
  return Boolean(state.stampsMap[noteId] && state.stampsMap[noteId][state.user.uid]);
}

function getBadgeLabel(type) {
  return type === "farewell" ? "Farewell" : "Thank You";
}

function renderNotesWall() {
  const grid = $("notes-grid");
  const empty = $("notes-empty");
  const loadMoreWrap = $("notes-load-more-wrap");

  const filtered = state.notes.filter((n) => {
    if (state.filter === "thankyou") return n.type === "thankyou";
    if (state.filter === "farewell") return n.type === "farewell";
    if (state.filter === "mine") return state.user && n.authorId === state.user.uid;
    return true;
  });

  grid.innerHTML = "";
  if (filtered.length === 0) {
    empty.hidden = false;
    loadMoreWrap.hidden = true;
    return;
  }
  empty.hidden = true;

  const visible = filtered.slice(0, state.visibleLimit);
  const frag = document.createDocumentFragment();

  visible.forEach((note, index) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "env-card";
    btn.dataset.noteId = note.id;
    btn.setAttribute(
      "aria-label",
      `Open ${getBadgeLabel(note.type)} letter from ${note.authorName}, ${note.stampCount} stamps`
    );

    // Subtle organic float offsets & tilts
    const tiltA = index % 2 === 0 ? "-1.3deg" : "1.1deg";
    const tiltB = index % 2 === 0 ? "1deg" : "-1.2deg";
    btn.style.setProperty("--tilt-a", tiltA);
    btn.style.setProperty("--tilt-b", tiltB);
    btn.style.setProperty("--sway-dur", `${4.8 + (index % 4) * 0.7}s`);
    btn.style.setProperty("--sway-delay", `${-(index * 0.65)}s`);

    const stamped = hasUserStamped(note.id);
    const isMine = state.user && note.authorId === state.user.uid;

    btn.innerHTML = `
      <div class="env-card-top">
        <span class="type-badge ${note.type === "farewell" ? "is-farewell" : "is-thankyou"}">${getBadgeLabel(note.type)}</span>
        <span class="env-stamp-corner ${stamped ? "is-stamped" : ""}" aria-hidden="true">✦ ${note.stampCount}</span>
      </div>
      <div class="env-card-center">
        <p class="env-author-name"></p>
        ${isMine ? '<span class="env-mine-tag">Your letter</span>' : ""}
      </div>
    `;
    btn.querySelector(".env-author-name").textContent = note.authorName;
    frag.appendChild(btn);
  });

  grid.appendChild(frag);
  loadMoreWrap.hidden = filtered.length <= state.visibleLimit;
}

/* =========================================================================
   STEP 5: OPEN A NOTE (PREVIEW SLIDE-UP -> FULL-SCREEN PAPER + SWIPE DOWN)
   ========================================================================= */
function openNotePreview(noteId) {
  const note = getNoteById(noteId);
  if (!note) return;
  state.activeNoteId = noteId;
  populatePreview(note);
  $("preview-overlay").classList.add("is-active");
}

function populatePreview(note) {
  const badge = $("preview-badge");
  badge.textContent = getBadgeLabel(note.type);
  badge.className = `type-badge ${note.type === "farewell" ? "is-farewell" : "is-thankyou"}`;

  $("preview-author").textContent = note.authorName;
  $("preview-excerpt").textContent = note.text;

  const isMine = state.user && note.authorId === state.user.uid;
  const stamped = hasUserStamped(note.id);
  const stampBtn = $("preview-stamp-btn");

  stampBtn.classList.toggle("is-stamped", stamped);
  stampBtn.disabled = isMine;
  $("preview-stamp-label").textContent = isMine
    ? "Your letter"
    : stamped
    ? "Stamped"
    : "Give Stamp";
  $("preview-stamp-count").textContent = String(note.stampCount);
}

function closeNotePreview() {
  $("preview-overlay").classList.remove("is-active");
}

function openFullReader(noteId) {
  const note = getNoteById(noteId);
  if (!note) return;
  state.activeNoteId = noteId;
  closeNotePreview();
  populateReader(note);
  $("reader-scroll").scrollTop = 0;
  $("reader-sheet").style.transform = "";
  $("reader-overlay").classList.add("is-active");
}

function populateReader(note) {
  const badge = $("reader-badge");
  badge.textContent = getBadgeLabel(note.type);
  badge.className = `type-badge ${note.type === "farewell" ? "is-farewell" : "is-thankyou"}`;

  const dateObj = new Date(note.createdAt || Date.now());
  $("reader-date").textContent = dateObj.toLocaleDateString(undefined, {
    day: "numeric",
    month: "long",
    year: "numeric"
  });

  $("reader-text").textContent = note.text;
  $("reader-author").textContent = note.authorName;

  const isMine = state.user && note.authorId === state.user.uid;
  const stamped = hasUserStamped(note.id);

  $("reader-edit-btn").hidden = !isMine;
  $("reader-delete-btn").hidden = !isMine;
  $("reader-report-btn").hidden = isMine;

  const stampBtn = $("reader-stamp-btn");
  stampBtn.classList.toggle("is-stamped", stamped);
  stampBtn.disabled = isMine;
  $("reader-stamp-text").textContent = isMine
    ? "Your own letter"
    : stamped
    ? "Stamped ✦ (Tap to remove)"
    : "Give Stamp";
  $("reader-stamp-count").textContent = String(note.stampCount);
}

function closeFullReader() {
  $("reader-overlay").classList.remove("is-active");
  $("reader-sheet").style.transform = "";
}

function syncOpenOverlays() {
  if (!state.activeNoteId) return;
  const note = getNoteById(state.activeNoteId);
  if (!note) {
    closeNotePreview();
    closeFullReader();
    state.activeNoteId = null;
    return;
  }
  if ($("preview-overlay").classList.contains("is-active")) {
    populatePreview(note);
  }
  if ($("reader-overlay").classList.contains("is-active")) {
    populateReader(note);
  }
}

/* Touch Swipe-Down Gesture on Full-Screen Reader */
function initReaderSwipeDown() {
  const sheet = $("reader-sheet");
  const scrollBox = $("reader-scroll");
  let startY = 0;
  let deltaY = 0;
  let dragging = false;

  sheet.addEventListener(
    "touchstart",
    (e) => {
      if (scrollBox.scrollTop > 0) return;
      startY = e.touches[0].clientY;
      deltaY = 0;
      dragging = true;
      sheet.style.transition = "none";
    },
    { passive: true }
  );

  sheet.addEventListener(
    "touchmove",
    (e) => {
      if (!dragging) return;
      deltaY = e.touches[0].clientY - startY;
      if (deltaY > 0) {
        sheet.style.transform = `translateY(${Math.min(deltaY, 260)}px)`;
      }
    },
    { passive: true }
  );

  sheet.addEventListener("touchend", () => {
    if (!dragging) return;
    dragging = false;
    sheet.style.transition = "";
    if (deltaY > 110) {
      closeFullReader();
    } else {
      sheet.style.transform = "";
    }
  });
}

/* =========================================================================
   STEP 6: STAMP A NOTE (DROP + INK BOUNCE + GOLDEN SPARKLES)
   ========================================================================= */
function triggerGoldenSparkles() {
  const host = $("sparkle-burst");
  if (!host) return;
  host.innerHTML = "";
  const particles = 12;
  for (let i = 0; i < particles; i++) {
    const sp = document.createElement("span");
    sp.className = "sparkle-particle";
    const angle = (Math.PI * 2 * i) / particles;
    const dist = 34 + (i % 3) * 18;
    sp.style.setProperty("--sx", `${Math.cos(angle) * dist}px`);
    sp.style.setProperty("--sy", `${Math.sin(angle) * dist - 10}px`);
    host.appendChild(sp);
  }
  setTimeout(() => { host.innerHTML = ""; }, 650);
}

async function handleStampToggle(noteId, animateButton) {
  if (!state.user || !noteId) return;
  try {
    const res = await state.backend.toggleStamp(state.user, noteId);
    if (res.stamped && animateButton) {
      animateButton.classList.remove("is-stamping");
      void animateButton.offsetWidth; // restart keyframe
      animateButton.classList.add("is-stamping");
      triggerGoldenSparkles();
    }
    showToast(res.stamped ? "Stamp pressed with warmth ✨" : "Stamp removed");
  } catch (err) {
    showToast(err.message || "Could not update stamp.");
  }
}

/* =========================================================================
   STEP 7: WRITE A NOTE (BOTTOM SHEET -> PAPER -> FOLD & WAX SEAL)
   ========================================================================= */
function openWriteChooser() {
  const myThankYou = state.notes.find(
    (n) => state.user && n.authorId === state.user.uid && n.type === "thankyou"
  );
  const myFarewell = state.notes.find(
    (n) => state.user && n.authorId === state.user.uid && n.type === "farewell"
  );

  const tyStatus = $("choice-status-thankyou");
  const fwStatus = $("choice-status-farewell");

  if (myThankYou) {
    tyStatus.textContent = "Already sealed · Tap to edit your note";
    tyStatus.hidden = false;
  } else {
    tyStatus.hidden = true;
  }

  if (myFarewell) {
    fwStatus.textContent = "Already sealed · Tap to edit your note";
    fwStatus.hidden = false;
  } else {
    fwStatus.hidden = true;
  }

  $("write-sheet-overlay").classList.add("is-active");
}

function closeWriteChooser() {
  $("write-sheet-overlay").classList.remove("is-active");
}

function openComposer(type, existingNote = null) {
  closeWriteChooser();
  state.composerType = type;
  state.editingNoteId = existingNote ? existingNote.id : null;

  const isThankYou = type === "thankyou";
  $("composer-title").textContent = existingNote
    ? `Edit ${isThankYou ? "Thank You" : "Farewell"} Note`
    : isThankYou
    ? "Thank You Note"
    : "Farewell Note";

  const badge = $("composer-badge");
  badge.textContent = isThankYou ? "Class 10 · Thank You" : "Class 11 · Farewell";
  badge.className = `type-badge ${isThankYou ? "is-thankyou" : "is-farewell"}`;

  const textarea = $("composer-textarea");
  textarea.placeholder = isThankYou
    ? "Thank your teachers, friends and school…"
    : "Say goodbye and wish the seniors luck…";
  textarea.value = existingNote ? existingNote.text : "";

  $("composer-author-tag").textContent = `— ${state.user.displayName}`;
  $("composer-send-label").textContent = existingNote ? "Update & Reseal" : "Seal & Send";
  $("composer-error").hidden = true;
  $("paper-pad").classList.remove("is-folding");
  $("seal-anim-stage").hidden = true;
  updateCharCounter();

  $("composer-overlay").classList.add("is-active");
  setTimeout(() => textarea.focus(), 220);
}

function closeComposer() {
  $("composer-overlay").classList.remove("is-active");
  state.editingNoteId = null;
}

function updateCharCounter() {
  const len = $("composer-textarea").value.length;
  const counter = $("composer-counter");
  counter.textContent = `${len} / 600`;
  counter.classList.toggle("is-near-limit", len >= 560);
}

async function playFoldAndSealAnimation() {
  const pad = $("paper-pad");
  const stage = $("seal-anim-stage");
  const actor = $("seal-env-actor");
  const caption = $("seal-anim-caption");

  pad.classList.add("is-folding");
  await new Promise((r) => setTimeout(r, 260));

  actor.className = "seal-env-actor";
  caption.textContent = "Folding your letter…";
  stage.hidden = false;

  requestAnimationFrame(() => actor.classList.add("phase-appear"));
  await new Promise((r) => setTimeout(r, 340));

  actor.classList.add("phase-fold");
  caption.textContent = "Sealing with gold wax…";
  await new Promise((r) => setTimeout(r, 420));

  actor.classList.add("phase-stamp");
  caption.textContent = "Sending to the Notes Wall ✨";
  await new Promise((r) => setTimeout(r, 520));

  actor.classList.add("phase-float-away");
  await new Promise((r) => setTimeout(r, 640));

  stage.hidden = true;
  pad.classList.remove("is-folding");
}

async function handleSealAndSend() {
  const textarea = $("composer-textarea");
  const errorEl = $("composer-error");
  const sendBtn = $("composer-send-btn");
  const text = textarea.value.trim();

  errorEl.hidden = true;

  if (text.length < 10) {
    errorEl.textContent = "Write a few warm words (at least 10 characters) before sealing.";
    errorEl.hidden = false;
    return;
  }

  if (containsProfanity(text)) {
    errorEl.textContent = "Please keep your farewell letter kind and respectful.";
    errorEl.hidden = false;
    return;
  }

  sendBtn.disabled = true;
  try {
    await state.backend.saveNote(state.user, {
      id: state.editingNoteId,
      type: state.composerType,
      text
    });
    await playFoldAndSealAnimation();
    closeComposer();
    switchTab("notes");
    showToast(state.editingNoteId ? "Letter updated & resealed ✨" : "Your letter joined the wall ✨");
  } catch (err) {
    errorEl.textContent = err.message || "Could not seal your note.";
    errorEl.hidden = false;
  } finally {
    sendBtn.disabled = false;
  }
}

/* =========================================================================
   STEP 8: LEADERBOARD (TOP 20 BY STAMPS, GOLD/SILVER/BRONZE WAX SEALS)
   ========================================================================= */
function renderLeaderboard() {
  const list = $("leaderboard-list");
  const empty = $("leaderboard-empty");

  const ranked = [...state.notes]
    .sort((a, b) => b.stampCount - a.stampCount || b.createdAt - a.createdAt)
    .slice(0, 20);

  list.innerHTML = "";
  if (ranked.length === 0) {
    empty.hidden = false;
    return;
  }
  empty.hidden = true;

  const frag = document.createDocumentFragment();
  ranked.forEach((note, idx) => {
    const rank = idx + 1;
    const li = document.createElement("li");
    const rowBtn = document.createElement("button");
    rowBtn.type = "button";
    rowBtn.className = "lb-row";
    rowBtn.dataset.noteId = note.id;
    rowBtn.setAttribute(
      "aria-label",
      `Rank ${rank}, ${note.authorName}, ${getBadgeLabel(note.type)}, ${note.stampCount} stamps. Tap to read.`
    );

    const rankClass = rank <= 3 ? `rank-${rank}` : "";
    rowBtn.innerHTML = `
      <span class="lb-rank ${rankClass}">${rank}</span>
      <span class="lb-info">
        <span class="lb-name"></span>
        <span class="lb-meta">
          <span class="type-badge ${note.type === "farewell" ? "is-farewell" : "is-thankyou"}">${getBadgeLabel(note.type)}</span>
        </span>
      </span>
      <span class="lb-right">
        <span class="lb-stamps">✦ ${note.stampCount}</span>
        <span class="lb-env-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <rect x="3" y="5" width="18" height="14" rx="2" />
            <path d="M3 7l9 6 9-6" />
          </svg>
        </span>
      </span>
    `;
    rowBtn.querySelector(".lb-name").textContent = note.authorName;
    li.appendChild(rowBtn);
    frag.appendChild(li);
  });

  list.appendChild(frag);
}

/* =========================================================================
   Event Wiring & Bootstrap
   ========================================================================= */
function wireEvents() {
  // Filter bar
  document.querySelectorAll(".filter-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      state.filter = chip.dataset.filter;
      state.visibleLimit = 8;
      document.querySelectorAll(".filter-chip").forEach((c) => {
        const active = c === chip;
        c.classList.toggle("is-active", active);
        c.setAttribute("aria-selected", String(active));
      });
      renderNotesWall();
    });
  });

  // Lazy load more notes
  $("notes-load-more-btn").addEventListener("click", () => {
    state.visibleLimit += 8;
    renderNotesWall();
  });

  // Tap envelope on wall -> open preview
  $("notes-grid").addEventListener("click", (e) => {
    const card = e.target.closest(".env-card");
    if (card) openNotePreview(card.dataset.noteId);
  });

  // Tap row on leaderboard -> open full note directly
  $("leaderboard-list").addEventListener("click", (e) => {
    const row = e.target.closest(".lb-row");
    if (row) openNotePreview(row.dataset.noteId);
  });

  // Bottom navigation
  $("nav-notes").addEventListener("click", () => switchTab("notes"));
  $("nav-leaderboard").addEventListener("click", () => switchTab("leaderboard"));
  $("nav-write").addEventListener("click", () => openWriteChooser());

  // Sign out
  $("signout-btn").addEventListener("click", async () => {
    const { confirmed } = await openDialog({
      title: "Sign out?",
      message: "You can sign back in anytime with your email to read or edit your letters.",
      confirmLabel: "Sign out"
    });
    if (!confirmed) return;
    if (state.unsubscribe) state.unsubscribe();
    await state.backend.signOut();
    state.user = null;
    showScreen("screen-home");
    showToast("Signed out");
  });

  // Preview overlay actions
  $("preview-close-btn").addEventListener("click", closeNotePreview);
  $("preview-read-btn").addEventListener("click", () => openFullReader(state.activeNoteId));
  $("preview-note-card").addEventListener("click", (e) => {
    if (e.target.closest("#preview-stamp-btn")) return;
    openFullReader(state.activeNoteId);
  });
  $("preview-stamp-btn").addEventListener("click", (e) => {
    e.stopPropagation();
    handleStampToggle(state.activeNoteId, e.currentTarget);
  });

  // Full reader overlay actions
  $("reader-close-btn").addEventListener("click", closeFullReader);
  $("reader-stamp-btn").addEventListener("click", (e) => {
    handleStampToggle(state.activeNoteId, e.currentTarget);
  });
  $("reader-edit-btn").addEventListener("click", () => {
    const note = getNoteById(state.activeNoteId);
    if (!note) return;
    closeFullReader();
    openComposer(note.type, note);
  });
  $("reader-delete-btn").addEventListener("click", async () => {
    const note = getNoteById(state.activeNoteId);
    if (!note) return;
    const { confirmed } = await openDialog({
      title: "Delete this letter?",
      message: "This will permanently remove your letter and its stamps from the wall.",
      confirmLabel: "Delete"
    });
    if (!confirmed) return;
    await state.backend.deleteNote(state.user, note.id);
    closeFullReader();
    showToast("Letter deleted");
  });
  $("reader-report-btn").addEventListener("click", async () => {
    const note = getNoteById(state.activeNoteId);
    if (!note) return;
    const { confirmed, reason } = await openDialog({
      title: "Report this letter",
      message: "Let the moderators know if this note is unkind or inappropriate.",
      confirmLabel: "Submit Report",
      showReason: true
    });
    if (!confirmed) return;
    await state.backend.reportNote(state.user, note.id, reason);
    showToast("Report submitted. Thank you for keeping the wall kind.");
  });

  // Write chooser sheet
  $("choice-class10-btn").addEventListener("click", () => {
    const existing = state.notes.find(
      (n) => state.user && n.authorId === state.user.uid && n.type === "thankyou"
    );
    openComposer("thankyou", existing || null);
  });
  $("choice-class11-btn").addEventListener("click", () => {
    const existing = state.notes.find(
      (n) => state.user && n.authorId === state.user.uid && n.type === "farewell"
    );
    openComposer("farewell", existing || null);
  });
  $("write-sheet-cancel-btn").addEventListener("click", closeWriteChooser);

  // Composer actions
  $("composer-back-btn").addEventListener("click", closeComposer);
  $("composer-textarea").addEventListener("input", updateCharCounter);
  $("composer-send-btn").addEventListener("click", handleSealAndSend);

  // Backdrop dismissals
  document.querySelectorAll(".overlay-backdrop").forEach((bg) => {
    bg.addEventListener("click", () => {
      const target = bg.dataset.close;
      if (target === "preview") closeNotePreview();
      if (target === "write-sheet") closeWriteChooser();
      if (target === "dialog") closeDialog(false);
    });
  });

  // Dialog buttons
  $("dialog-cancel-btn").addEventListener("click", () => closeDialog(false));
  $("dialog-confirm-btn").addEventListener("click", () => closeDialog(true));

  initReaderSwipeDown();
}

async function bootstrap() {
  initDustParticles();
  state.backend = await getBackend();
  state.user = await state.backend.getCurrentUser();
  initWelcomePopup();
  initHomeScreen();
  initLoginScreen();
  wireEvents();
}

bootstrap();
