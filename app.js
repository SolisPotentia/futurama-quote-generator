const MS_PER_DAY = 24 * 60 * 60 * 1000;
const BASE_DATE_LABEL = "January 1, 2026";
const BASE_DATE_UTC = Date.UTC(2026, 0, 1);

const STORAGE_KEYS = {
  favorites: "futurama_favorites_v2",
  reactions: "futurama_reactions_v2",
  settings: "futurama_settings_v2",
  stats: "futurama_stats_v2",
  streak: "futurama_streak_v2",
};

const FALLBACK_QUOTES = [
  {
    id: 1,
    character: "Fry",
    image: "./assets/characters/promo-png/fry.png",
    quote: "Shut up and take my money!",
    season: 6,
    episode: 3,
    episodeCode: "S06E03",
    episodeTitle: "Attack of the Killer App",
    airDate: "July 1, 2010",
    imageCreditName: "Wikipedia - Philip J. Fry",
    imageCreditUrl: "https://en.wikipedia.org/wiki/Philip_J._Fry",
  },
  {
    id: 2,
    character: "Bender",
    image: "./assets/characters/promo-png/bender.png",
    quote: "Bite my shiny metal ass!",
    season: 1,
    episode: 1,
    episodeCode: "S01E01",
    episodeTitle: "Space Pilot 3000",
    airDate: "March 28, 1999",
    imageCreditName: "Wikipedia - Bender",
    imageCreditUrl: "https://en.wikipedia.org/wiki/Bender_(Futurama)",
  },
  {
    id: 3,
    character: "Leela",
    image: "./assets/characters/promo-png/leela.png",
    quote: "You can't just have your characters announce how they feel.",
    season: 5,
    episode: 16,
    episodeCode: "S05E16",
    episodeTitle: "The Devil's Hands Are Idle Playthings",
    airDate: "August 10, 2003",
    imageCreditName: "Wikipedia - Turanga Leela",
    imageCreditUrl: "https://en.wikipedia.org/wiki/Leela_(Futurama)",
  },
];

const REACTION_LABELS = {
  laugh: "LOL",
  mindblown: "Mindblown",
  savage: "Savage",
};

const ACHIEVEMENTS = [
  {
    id: "first_contact",
    title: "First Contact",
    description: "View your first quote.",
    check: (state) => state.stats.totalViews >= 1,
  },
  {
    id: "explorer",
    title: "Explorer",
    description: "Discover 25 unique quotes.",
    check: (state) => state.stats.uniqueViewedIds.length >= 25,
  },
  {
    id: "superfan",
    title: "Superfan",
    description: "Discover 75 unique quotes.",
    check: (state) => state.stats.uniqueViewedIds.length >= 75,
  },
  {
    id: "collector",
    title: "Collector",
    description: "Save 10 favorites.",
    check: (state) => state.favorites.size >= 10,
  },
  {
    id: "reactor",
    title: "Reaction Engine",
    description: "Drop 50 reactions.",
    check: (state) => state.stats.totalReactions >= 50,
  },
  {
    id: "mind_reader",
    title: "Mind Reader",
    description: "Get 10 speaker guesses correct.",
    check: (state) => state.stats.guessesCorrect >= 10,
  },
  {
    id: "streak_3",
    title: "3-Day Streak",
    description: "Return for 3 straight days.",
    check: (state) => state.streak.current >= 3,
  },
  {
    id: "streak_7",
    title: "7-Day Streak",
    description: "Return for 7 straight days.",
    check: (state) => state.streak.current >= 7,
  },
  {
    id: "share_master",
    title: "Share Master",
    description: "Copy a date link 3 times.",
    check: (state) => state.stats.shares >= 3,
  },
  {
    id: "party_core",
    title: "Party Core",
    description: "Enable party mode 3 times.",
    check: (state) => state.stats.partyActivations >= 3,
  },
];

const quoteDateInput = document.getElementById("quoteDate");
const characterImage = document.getElementById("characterImage");
const displayDate = document.getElementById("displayDate");
const quoteText = document.getElementById("quoteText");
const speakerText = document.getElementById("speakerText");
const episodeText = document.getElementById("episodeText");
const imageCreditText = document.getElementById("imageCreditText");
const metaText = document.getElementById("metaText");
const prevBtn = document.getElementById("prevBtn");
const todayBtn = document.getElementById("todayBtn");
const nextBtn = document.getElementById("nextBtn");
const randomBtn = document.getElementById("randomBtn");
const downloadBtn = document.getElementById("downloadBtn");
const copyLinkBtn = document.getElementById("copyLinkBtn");
const speakBtn = document.getElementById("speakBtn");
const audioBtn = document.getElementById("audioBtn");
const partyBtn = document.getElementById("partyBtn");
const favoriteBtn = document.getElementById("favoriteBtn");
const surpriseBtn = document.getElementById("surpriseBtn");
const themeSelect = document.getElementById("themeSelect");
const searchInput = document.getElementById("searchInput");
const characterFilter = document.getElementById("characterFilter");
const whatifAskBtn = document.getElementById("whatifAskBtn");
const whatifDisplay = document.getElementById("whatifDisplay");
const whatifResult = document.getElementById("whatifResult");
const reactionRow = document.getElementById("reactionRow");
const reactionSummary = document.getElementById("reactionSummary");
const guessOptions = document.getElementById("guessOptions");
const guessResult = document.getElementById("guessResult");
const streakText = document.getElementById("streakText");
const favoritesList = document.getElementById("favoritesList");
const achievementList = document.getElementById("achievementList");
const confettiCanvas = document.getElementById("confettiCanvas");
const characterProfileModal = document.getElementById("characterProfileModal");
const profileCloseBtn = document.getElementById("profileCloseBtn");
const profileImage = document.getElementById("profileImage");
const profileNameHeading = document.getElementById("profileNameHeading");
const profileAliasText = document.getElementById("profileAliasText");
const profileSpecies = document.getElementById("profileSpecies");
const profileOccupation = document.getElementById("profileOccupation");
const profileHomeworld = document.getElementById("profileHomeworld");
const profileAffiliation = document.getElementById("profileAffiliation");
const profileVoice = document.getElementById("profileVoice");
const profileSources = document.getElementById("profileSources");

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  year: "numeric",
  month: "long",
  day: "numeric",
});

const airDateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

const state = {
  quotes: [],
  activeQuotes: [],
  allCharacters: [],
  characterProfiles: [],
  characterProfileById: {},
  characterProfileIndex: {},
  selectedCharacters: new Set(),
  searchQuery: "",
  favorites: new Set(),
  reactions: {},
  stats: {
    totalViews: 0,
    totalReactions: 0,
    guessesCorrect: 0,
    guessesTotal: 0,
    shares: 0,
    downloads: 0,
    speech: 0,
    partyActivations: 0,
    surprises: 0,
    uniqueViewedIds: [],
    unlockedAchievements: [],
  },
  streak: {
    lastVisitDate: "",
    current: 0,
    best: 0,
  },
  theme: "planet",
  partyMode: false,
  partyTimer: null,
  currentQuoteInfo: null,
  loadWarning: "",
  guess: {
    answered: false,
    correctCharacter: "",
  },
  lastViewKey: "",
  notice: "",
  confettiParticles: [],
  confettiRunning: false,
  activeProfileId: "",
  audio: {
    enabled: true,
    primed: false,
    bootPlayed: false,
    bootstrapArmed: false,
    ctx: null,
    master: null,
  },
  whatifRunning: false,
};

function toInputDateString(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function utcMsToInputDateString(utcMs) {
  const date = new Date(utcMs);
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function fromInputToUTC(dateString) {
  const [year, month, day] = dateString.split("-").map(Number);
  return Date.UTC(year, month - 1, day);
}

function dayOffsetFromDate(dateString) {
  return Math.floor((fromInputToUTC(dateString) - BASE_DATE_UTC) / MS_PER_DAY);
}

function mod(value, divisor) {
  return ((value % divisor) + divisor) % divisor;
}

function normalizeCharacterKey(value) {
  return String(value || "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "");
}

function hydrateCharacterProfiles() {
  const rawProfiles = Array.isArray(globalThis.FUTURAMA_CHARACTER_PROFILES)
    ? globalThis.FUTURAMA_CHARACTER_PROFILES
    : [];

  state.characterProfiles = rawProfiles.filter(
    (profile) => profile && typeof profile === "object" && typeof profile.id === "string",
  );
  state.characterProfileById = {};
  state.characterProfileIndex = {};

  state.characterProfiles.forEach((profile) => {
    state.characterProfileById[profile.id] = profile;
    const keys = [
      profile.id,
      profile.canonicalName,
      ...(Array.isArray(profile.quoteAliases) ? profile.quoteAliases : []),
      ...(Array.isArray(profile.aliases) ? profile.aliases : []),
    ];
    keys.forEach((candidate) => {
      const normalized = normalizeCharacterKey(candidate);
      if (normalized && !state.characterProfileIndex[normalized]) {
        state.characterProfileIndex[normalized] = profile.id;
      }
    });
  });
}

function getCharacterProfileByName(name) {
  const normalized = normalizeCharacterKey(name);
  if (!normalized) {
    return null;
  }
  const profileId = state.characterProfileIndex[normalized];
  if (!profileId) {
    return null;
  }
  return state.characterProfileById[profileId] || null;
}

function getCharacterProfileById(profileId) {
  if (!profileId) {
    return null;
  }
  return state.characterProfileById[profileId] || null;
}

function safeParseStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      return fallback;
    }
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function saveStorage(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function shuffle(array) {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function normalizeQuote(item, index) {
  const season = Number(item.season) || 1;
  const episode = Number(item.episode) || index + 1;
  return {
    id: Number(item.id) || index + 1,
    character: String(item.character || "Unknown Character"),
    image: String(item.image || "./assets/characters/promo-png/fry.png"),
    quote: String(item.quote || "Good news, everyone!"),
    season,
    episode,
    episodeCode: String(item.episodeCode || `S${String(season).padStart(2, "0")}E${String(episode).padStart(2, "0")}`),
    episodeTitle: String(item.episodeTitle || "Unknown Episode"),
    airDate: String(item.airDate || "Unknown Date"),
    imageCreditName: String(item.imageCreditName || ""),
    imageCreditUrl: String(item.imageCreditUrl || ""),
  };
}

async function loadQuotes() {
  const embeddedQuotes = globalThis.FUTURAMA_QUOTES_DATA;
  if (Array.isArray(embeddedQuotes) && embeddedQuotes.length > 0) {
    state.loadWarning = "";
    return embeddedQuotes.map(normalizeQuote);
  }

  try {
    const response = await fetch("./data/quotes.json", { cache: "no-store" });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const raw = await response.json();
    if (!Array.isArray(raw) || raw.length === 0) {
      throw new Error("JSON is empty or invalid");
    }
    return raw.map(normalizeQuote);
  } catch {
    state.loadWarning = "Using fallback quotes. Start a local web server to load the full JSON library.";
    return FALLBACK_QUOTES.map(normalizeQuote);
  }
}

function initializePersistentState() {
  const favorites = safeParseStorage(STORAGE_KEYS.favorites, []);
  state.favorites = new Set(Array.isArray(favorites) ? favorites.map(Number) : []);

  const reactions = safeParseStorage(STORAGE_KEYS.reactions, {});
  state.reactions = reactions && typeof reactions === "object" ? reactions : {};

  const settings = safeParseStorage(STORAGE_KEYS.settings, {});
  state.searchQuery = typeof settings.searchQuery === "string" ? settings.searchQuery : "";
  state.theme = typeof settings.theme === "string" ? settings.theme : "planet";
  state.partyMode = Boolean(settings.partyMode);
  state.audio.enabled = settings.audioEnabled !== false;

  const stats = safeParseStorage(STORAGE_KEYS.stats, state.stats);
  state.stats = {
    ...state.stats,
    ...stats,
    uniqueViewedIds: Array.isArray(stats.uniqueViewedIds) ? stats.uniqueViewedIds.map(Number) : [],
    unlockedAchievements: Array.isArray(stats.unlockedAchievements) ? stats.unlockedAchievements : [],
  };

  const streak = safeParseStorage(STORAGE_KEYS.streak, state.streak);
  state.streak = {
    ...state.streak,
    ...streak,
  };
}

function saveFavorites() {
  saveStorage(STORAGE_KEYS.favorites, [...state.favorites]);
}

function saveReactions() {
  saveStorage(STORAGE_KEYS.reactions, state.reactions);
}

function saveSettings() {
  saveStorage(STORAGE_KEYS.settings, {
    searchQuery: state.searchQuery,
    theme: state.theme,
    partyMode: state.partyMode,
    audioEnabled: state.audio.enabled,
    selectedCharacters: [...state.selectedCharacters],
  });
}

function getAudioContextCtor() {
  return window.AudioContext || window.webkitAudioContext || null;
}

function updateAudioButton() {
  if (!audioBtn) {
    return;
  }
  audioBtn.classList.toggle("active", state.audio.enabled);
  audioBtn.setAttribute("aria-pressed", state.audio.enabled ? "true" : "false");
  audioBtn.textContent = state.audio.enabled ? "Audio: On" : "Audio: Off";
}

function ensureAudioReady(playBoot = false) {
  if (!state.audio.enabled) {
    return false;
  }

  const AudioContextCtor = getAudioContextCtor();
  if (!AudioContextCtor) {
    return false;
  }

  if (!state.audio.ctx) {
    state.audio.ctx = new AudioContextCtor();
    state.audio.master = state.audio.ctx.createGain();
    state.audio.master.gain.value = 0.08;
    state.audio.master.connect(state.audio.ctx.destination);
  }

  if (state.audio.ctx.state === "suspended") {
    state.audio.ctx.resume().catch(() => {});
  }

  state.audio.primed = true;

  if (playBoot && !state.audio.bootPlayed) {
    playTerminalBootChime();
    state.audio.bootPlayed = true;
  }

  return true;
}

function playTerminalTone(frequency, duration, options = {}) {
  if (!state.audio.enabled || !ensureAudioReady(false) || !state.audio.ctx || !state.audio.master) {
    return;
  }

  const ctx = state.audio.ctx;
  const oscillator = ctx.createOscillator();
  const gainNode = ctx.createGain();
  const start = ctx.currentTime + (options.delay || 0);
  const attack = options.attack ?? 0.005;
  const release = options.release ?? 0.06;
  const peakGain = options.gain ?? 0.08;
  const end = start + duration;

  oscillator.type = options.type || "square";
  oscillator.frequency.setValueAtTime(frequency, start);

  gainNode.gain.setValueAtTime(0.0001, start);
  gainNode.gain.linearRampToValueAtTime(peakGain, start + attack);
  gainNode.gain.exponentialRampToValueAtTime(0.0001, Math.max(end - release, start + attack + 0.01));
  gainNode.gain.exponentialRampToValueAtTime(0.0001, end);

  oscillator.connect(gainNode);
  gainNode.connect(state.audio.master);
  oscillator.start(start);
  oscillator.stop(end + 0.01);
}

function playTerminalBootChime() {
  const tones = [
    { frequency: 196, duration: 0.08, delay: 0.0, gain: 0.05, type: "square" },
    { frequency: 246.94, duration: 0.1, delay: 0.08, gain: 0.06, type: "square" },
    { frequency: 329.63, duration: 0.12, delay: 0.16, gain: 0.06, type: "square" },
    { frequency: 440, duration: 0.2, delay: 0.26, gain: 0.055, type: "triangle" },
  ];

  tones.forEach((tone) => {
    playTerminalTone(tone.frequency, tone.duration, tone);
  });
}

function playUiBlip(kind = "tap") {
  if (!state.audio.enabled) {
    return;
  }

  if (kind === "success") {
    playTerminalTone(523.25, 0.06, { gain: 0.05, type: "triangle" });
    playTerminalTone(659.25, 0.08, { delay: 0.06, gain: 0.05, type: "triangle" });
    return;
  }

  if (kind === "error") {
    playTerminalTone(220, 0.08, { gain: 0.05, type: "sawtooth" });
    playTerminalTone(164.81, 0.1, { delay: 0.06, gain: 0.05, type: "sawtooth" });
    return;
  }

  if (kind === "party") {
    playTerminalTone(392, 0.05, { gain: 0.05, type: "square" });
    playTerminalTone(523.25, 0.05, { delay: 0.05, gain: 0.05, type: "square" });
    playTerminalTone(659.25, 0.07, { delay: 0.1, gain: 0.05, type: "triangle" });
    return;
  }

  playTerminalTone(370, 0.05, { gain: 0.04, type: "square" });
}

function setAudioEnabled(enabled) {
  state.audio.enabled = enabled;
  updateAudioButton();
  saveSettings();

  if (!state.audio.enabled) {
    if (state.audio.ctx && state.audio.ctx.state === "running") {
      state.audio.ctx.suspend().catch(() => {});
    }
    return;
  }

  ensureAudioReady(true);
  playUiBlip("success");
}

function runWhatIfMachine() {
  if (!whatifAskBtn || !whatifResult || !whatifDisplay) {
    return;
  }

  if (state.whatifRunning || !state.activeQuotes.length) {
    return;
  }

  state.whatifRunning = true;
  whatifAskBtn.disabled = true;
  whatifDisplay.classList.add("active");
  whatifResult.textContent = "Scanning probability cloud...";
  playUiBlip("party");

  const startDate = quoteDateInput.value || toInputDateString(new Date());
  const targetJumpDays = 7 + Math.floor(Math.random() * 720);
  const targetUtc = fromInputToUTC(startDate) + targetJumpDays * MS_PER_DAY;
  const targetDate = utcMsToInputDateString(targetUtc);

  let steps = 0;
  const maxSteps = 9;
  const timer = setInterval(() => {
    steps += 1;
    const sampleDate = pickRandomFutureDate();
    quoteDateInput.value = sampleDate;
    renderDate(sampleDate);
    playUiBlip("tap");
    whatifResult.textContent = `Simulating timeline branch ${steps}/${maxSteps}...`;

    if (steps >= maxSteps) {
      clearInterval(timer);
      quoteDateInput.value = targetDate;
      renderDate(targetDate);
      playUiBlip("success");
      launchConfetti(110);
      whatifResult.textContent = `Prediction locked: ${state.currentQuoteInfo.formattedDate} - ${state.currentQuoteInfo.data.character}`;
      whatifDisplay.classList.remove("active");
      whatifAskBtn.disabled = false;
      state.whatifRunning = false;
    }
  }, 150);
}

function armAudioBootstrap() {
  if (state.audio.bootstrapArmed) {
    return;
  }

  const onFirstInteraction = () => {
    if (state.audio.enabled) {
      ensureAudioReady(true);
    }
    window.removeEventListener("pointerdown", onFirstInteraction, true);
    window.removeEventListener("keydown", onFirstInteraction, true);
    state.audio.bootstrapArmed = false;
  };

  state.audio.bootstrapArmed = true;
  window.addEventListener("pointerdown", onFirstInteraction, true);
  window.addEventListener("keydown", onFirstInteraction, true);
}

function saveStats() {
  saveStorage(STORAGE_KEYS.stats, state.stats);
}

function saveStreak() {
  saveStorage(STORAGE_KEYS.streak, state.streak);
}

function hydrateSelectedCharacters() {
  const settings = safeParseStorage(STORAGE_KEYS.settings, {});
  const stored = Array.isArray(settings.selectedCharacters) ? settings.selectedCharacters : [];
  const validStored = stored.filter((name) => state.allCharacters.includes(name));

  // Normalize old mixed-selection states from earlier filter behavior.
  if (validStored.length === 1 || validStored.length === state.allCharacters.length) {
    state.selectedCharacters = new Set(validStored);
  } else {
    state.selectedCharacters = new Set(state.allCharacters);
  }
}

function applyTheme() {
  document.body.dataset.theme = state.theme;
  themeSelect.value = state.theme;
}

function updateStreakForToday() {
  const today = toInputDateString(new Date());

  if (!state.streak.lastVisitDate) {
    state.streak.current = 1;
    state.streak.lastVisitDate = today;
    state.streak.best = Math.max(state.streak.best, state.streak.current);
    saveStreak();
    return;
  }

  const diff = Math.floor((fromInputToUTC(today) - fromInputToUTC(state.streak.lastVisitDate)) / MS_PER_DAY);
  if (diff === 1) {
    state.streak.current += 1;
    state.streak.lastVisitDate = today;
  } else if (diff > 1) {
    state.streak.current = 1;
    state.streak.lastVisitDate = today;
  }

  state.streak.best = Math.max(state.streak.best, state.streak.current);
  saveStreak();
}

function renderCharacterFilters() {
  const allOn = state.selectedCharacters.size === state.allCharacters.length;
  const chips = [
    `<button type="button" class="filter-chip ${allOn ? "on" : ""}" data-character="__all">All</button>`,
    ...state.allCharacters.map((character) => {
      const isOn = state.selectedCharacters.has(character);
      return `<button type="button" class="filter-chip ${isOn ? "on" : ""}" data-character="${character}">${character}</button>`;
    }),
  ];
  characterFilter.innerHTML = chips.join("");
}

function matchesSearch(quote) {
  if (!state.searchQuery) {
    return true;
  }
  const q = state.searchQuery.toLowerCase();
  return (
    quote.quote.toLowerCase().includes(q) ||
    quote.character.toLowerCase().includes(q) ||
    quote.episodeTitle.toLowerCase().includes(q) ||
    quote.episodeCode.toLowerCase().includes(q)
  );
}

function getQuoteById(quoteId) {
  return state.quotes.find((quote) => quote.id === quoteId) || null;
}

function applyFilters(shouldRender = true) {
  state.activeQuotes = state.quotes.filter(
    (quote) => state.selectedCharacters.has(quote.character) && matchesSearch(quote),
  );

  renderCharacterFilters();
  renderFavoritesList();

  if (!shouldRender) {
    return;
  }

  if (state.activeQuotes.length === 0) {
    renderEmptyState();
    return;
  }

  const dateValue = quoteDateInput.value || toInputDateString(new Date());
  renderDate(dateValue);
}

function quoteForDate(dateString) {
  const dayOffset = dayOffsetFromDate(dateString);
  const index = mod(dayOffset, state.activeQuotes.length);
  return {
    dayOffset,
    index,
    data: state.activeQuotes[index],
  };
}

function setQueryDate(dateString) {
  const url = new URL(window.location.href);
  url.searchParams.set("date", dateString);
  window.history.replaceState({}, "", url);
}

function formatAirDate(dateText) {
  const parsed = new Date(dateText);
  if (Number.isNaN(parsed.getTime())) {
    return dateText;
  }
  return airDateFormatter.format(parsed);
}

function trackView(quoteId, dateString) {
  const viewKey = `${quoteId}:${dateString}:${state.activeQuotes.length}:${state.searchQuery}`;
  if (viewKey === state.lastViewKey) {
    return;
  }
  state.lastViewKey = viewKey;

  state.stats.totalViews += 1;
  if (!state.stats.uniqueViewedIds.includes(quoteId)) {
    state.stats.uniqueViewedIds.push(quoteId);
  }
  saveStats();
  evaluateAchievements();
}

function renderReactionSummary(quoteId) {
  const counts = state.reactions[quoteId] || { laugh: 0, mindblown: 0, savage: 0 };
  const total = counts.laugh + counts.mindblown + counts.savage;
  if (total === 0) {
    reactionSummary.textContent = "No reactions yet. Be the first.";
    return;
  }

  const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
  reactionSummary.textContent = `Total reactions: ${total} | Top mood: ${REACTION_LABELS[top[0]]} (${top[1]})`;
}

function renderFavoritesList() {
  const entries = [...state.favorites]
    .map((id) => getQuoteById(id))
    .filter(Boolean)
    .reverse();

  if (entries.length === 0) {
    favoritesList.innerHTML = '<p class="panel-hint">No favorites yet. Tap "Favorite" on a quote you love.</p>';
    return;
  }

  favoritesList.innerHTML = entries
    .slice(0, 40)
    .map(
      (quote) => `
        <article class="favorite-item">
          <button type="button" data-favorite-id="${quote.id}">"${quote.quote}"</button>
          <small>${quote.character} | ${quote.episodeCode}</small>
        </article>
      `,
    )
    .join("");
}

function renderStreak() {
  streakText.innerHTML = [
    `Current streak: ${state.streak.current} day(s) | Best streak: ${state.streak.best} day(s)`,
    `Views: ${state.stats.totalViews} | Reactions: ${state.stats.totalReactions} | Favorites: ${state.favorites.size}`,
    `Guesses: ${state.stats.guessesCorrect}/${state.stats.guessesTotal} correct | Shares: ${state.stats.shares} | Downloads: ${state.stats.downloads}`,
  ].join("<br>");
}

function renderAchievements() {
  achievementList.innerHTML = ACHIEVEMENTS.map((achievement) => {
    const unlocked = state.stats.unlockedAchievements.includes(achievement.id);
    return `
      <article class="achievement-item ${unlocked ? "unlocked" : ""}">
        <strong>${unlocked ? "Unlocked" : "Locked"}: ${achievement.title}</strong>
        <p>${achievement.description}</p>
      </article>
    `;
  }).join("");
}

function evaluateAchievements() {
  const unlocked = new Set(state.stats.unlockedAchievements);
  const newlyUnlocked = [];

  ACHIEVEMENTS.forEach((achievement) => {
    if (!unlocked.has(achievement.id) && achievement.check(state)) {
      unlocked.add(achievement.id);
      newlyUnlocked.push(achievement.title);
    }
  });

  if (newlyUnlocked.length > 0) {
    state.stats.unlockedAchievements = [...unlocked];
    saveStats();
    state.notice = `Achievement unlocked: ${newlyUnlocked.join(", ")}`;
    launchConfetti(180);
  }

  renderAchievements();
}

function resetGuessGame(correctCharacter) {
  state.guess.answered = false;
  state.guess.correctCharacter = correctCharacter;
  guessResult.textContent = "Pick one option:";

  const characterPool = [...new Set(state.quotes.map((quote) => quote.character))].filter(
    (character) => character !== correctCharacter,
  );
  const distractors = shuffle(characterPool).slice(0, 3);
  const options = shuffle([correctCharacter, ...distractors]);

  guessOptions.innerHTML = options
    .map(
      (character) =>
        `<button type="button" class="guess-option" data-guess-character="${character}">${character}</button>`,
    )
    .join("");
}

function updateFavoriteButton() {
  if (!state.currentQuoteInfo) {
    favoriteBtn.classList.remove("active");
    favoriteBtn.textContent = "Favorite";
    favoriteBtn.disabled = true;
    return;
  }

  favoriteBtn.disabled = false;
  const quoteId = state.currentQuoteInfo.data.id;
  const isFavorite = state.favorites.has(quoteId);
  favoriteBtn.classList.toggle("active", isFavorite);
  favoriteBtn.textContent = isFavorite ? "Favorited" : "Favorite";
}

function renderSpeakerProfileLink(characterLabel, profile) {
  speakerText.textContent = "";
  const prefix = document.createTextNode("- ");
  const button = document.createElement("button");
  button.type = "button";
  button.className = "speaker-link";
  button.textContent = characterLabel;
  if (profile?.id) {
    button.setAttribute("data-profile-id", profile.id);
    button.setAttribute("aria-label", `Open character profile for ${profile.canonicalName}`);
  } else {
    button.setAttribute("data-character-name", characterLabel);
    button.setAttribute("aria-label", `Open character profile for ${characterLabel}`);
  }
  speakerText.append(prefix, button);
}

function setProfileFact(element, value) {
  if (!element) {
    return;
  }
  element.textContent = value || "Unknown";
}

function renderProfileSources(profile) {
  if (!profileSources) {
    return;
  }
  profileSources.textContent = "";
  const hasPage = Boolean(profile?.image?.sourcePageUrl);
  const hasImage = Boolean(profile?.image?.sourceImageUrl);
  if (!hasPage && !hasImage) {
    return;
  }

  const label = document.createTextNode("Sources: ");
  profileSources.appendChild(label);

  if (hasPage) {
    const pageLink = document.createElement("a");
    pageLink.href = profile.image.sourcePageUrl;
    pageLink.target = "_blank";
    pageLink.rel = "noopener noreferrer";
    pageLink.textContent = "profile page";
    profileSources.appendChild(pageLink);
  }

  if (hasPage && hasImage) {
    profileSources.appendChild(document.createTextNode(" | "));
  }

  if (hasImage) {
    const imageLink = document.createElement("a");
    imageLink.href = profile.image.sourceImageUrl;
    imageLink.target = "_blank";
    imageLink.rel = "noopener noreferrer";
    imageLink.textContent = "image reference";
    profileSources.appendChild(imageLink);
  }
}

function renderCharacterProfile(profile, matchedAlias = "") {
  if (!profile) {
    return;
  }

  if (profileImage) {
    profileImage.src = profile.image?.localPath || "";
    profileImage.alt = `${profile.canonicalName} profile portrait`;
  }
  if (profileNameHeading) {
    profileNameHeading.textContent = profile.canonicalName || "Unknown Character";
  }
  if (profileAliasText) {
    const aliases = Array.isArray(profile.quoteAliases) ? profile.quoteAliases : [];
    const aliasLabel = aliases.length > 0 ? aliases.join(", ") : "No aliases available";
    const matchedSuffix =
      matchedAlias && normalizeCharacterKey(matchedAlias) !== normalizeCharacterKey(profile.canonicalName)
        ? ` | matched from: ${matchedAlias}`
        : "";
    profileAliasText.textContent = `Quote aliases: ${aliasLabel}${matchedSuffix}`;
  }

  const info = profile.info || {};
  setProfileFact(profileSpecies, info.species);
  setProfileFact(profileOccupation, info.occupation);
  setProfileFact(profileHomeworld, info.homeworld);
  setProfileFact(profileAffiliation, info.affiliation);
  setProfileFact(profileVoice, info.voicedBy);
  renderProfileSources(profile);
}

function openCharacterProfile(profile, matchedAlias = "") {
  if (!characterProfileModal || !profile) {
    return;
  }

  renderCharacterProfile(profile, matchedAlias);
  state.activeProfileId = profile.id;

  if (typeof characterProfileModal.showModal === "function") {
    if (!characterProfileModal.open) {
      characterProfileModal.showModal();
    }
  } else {
    characterProfileModal.setAttribute("open", "true");
  }
}

function closeCharacterProfile() {
  if (!characterProfileModal) {
    return;
  }
  state.activeProfileId = "";
  if (typeof characterProfileModal.close === "function" && characterProfileModal.open) {
    characterProfileModal.close();
  } else {
    characterProfileModal.removeAttribute("open");
  }
}

function renderMeta(info) {
  const offsetLabel = info.dayOffset >= 0 ? `+${info.dayOffset}` : `${info.dayOffset}`;
  const warningSuffix = state.loadWarning ? ` | ${state.loadWarning}` : "";
  const noticeSuffix = state.notice ? ` | ${state.notice}` : "";
  metaText.textContent = `Schedule anchor: ${BASE_DATE_LABEL} | Day offset: ${offsetLabel} | Slot ${info.index + 1} of ${state.activeQuotes.length}${warningSuffix}${noticeSuffix}`;
}

function renderDate(dateString) {
  if (!state.activeQuotes.length) {
    renderEmptyState();
    return;
  }

  const info = quoteForDate(dateString);
  const profile = getCharacterProfileByName(info.data.character);
  const chosenDate = new Date(`${dateString}T12:00:00`);
  const airDate = formatAirDate(info.data.airDate);
  const imagePath = profile?.image?.localPath || info.data.image;
  const imageName = profile?.canonicalName || info.data.character;

  characterImage.src = imagePath;
  characterImage.alt = `${imageName} portrait`;
  displayDate.textContent = dateFormatter.format(chosenDate);
  quoteText.textContent = `"${info.data.quote}"`;
  renderSpeakerProfileLink(info.data.character, profile);
  episodeText.textContent = `Episode spotlight: ${info.data.episodeCode} - ${info.data.episodeTitle} (aired ${airDate})`;
  imageCreditText.textContent = "";
  const sourceName = "Futurama Wiki (Fandom)";
  if (profile?.image?.sourcePageUrl) {
    const prefix = document.createTextNode("Character image source: ");
    const pageLink = document.createElement("a");
    pageLink.href = profile.image.sourcePageUrl;
    pageLink.target = "_blank";
    pageLink.rel = "noopener noreferrer";
    pageLink.textContent = sourceName;
    imageCreditText.append(prefix, pageLink);
    if (profile.image.sourceImageUrl) {
      const separator = document.createTextNode(" | ");
      const imageLink = document.createElement("a");
      imageLink.href = profile.image.sourceImageUrl;
      imageLink.target = "_blank";
      imageLink.rel = "noopener noreferrer";
      imageLink.textContent = "Image URL";
      imageCreditText.append(separator, imageLink);
    }
  } else if (info.data.imageCreditName && info.data.imageCreditUrl) {
    const prefix = document.createTextNode("Character image source: ");
    const link = document.createElement("a");
    link.href = info.data.imageCreditUrl;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = info.data.imageCreditName;
    imageCreditText.append(prefix, link);
  }

  state.currentQuoteInfo = {
    dateString,
    formattedDate: dateFormatter.format(chosenDate),
    ...info,
    profileId: profile?.id || "",
  };

  renderReactionSummary(info.data.id);
  resetGuessGame(info.data.character);
  trackView(info.data.id, dateString);
  updateFavoriteButton();
  renderMeta(info);
  renderStreak();

  state.notice = "";
  setQueryDate(dateString);
}

function renderEmptyState() {
  characterImage.src = "./assets/characters/promo-png/fry.png";
  characterImage.alt = "Fry portrait";
  displayDate.textContent = "No matches found";
  quoteText.textContent = '"No quotes match this filter. Try enabling more characters or clearing search."';
  speakerText.textContent = "- Planet Express";
  episodeText.textContent = "";
  imageCreditText.textContent = "";
  reactionSummary.textContent = "";
  guessOptions.innerHTML = "";
  guessResult.textContent = "";
  state.currentQuoteInfo = null;
  updateFavoriteButton();
  metaText.textContent = "Tip: tap 'All' in character filters or clear the search box.";
}

function shiftDate(dateString, deltaDays) {
  const selected = new Date(`${dateString}T12:00:00`);
  selected.setDate(selected.getDate() + deltaDays);
  return toInputDateString(selected);
}

function pickRandomFutureDate() {
  const currentYear = new Date().getFullYear();
  const randomYear = 2026 + Math.floor(Math.random() * Math.max(currentYear + 30 - 2026, 1));
  const randomMonth = Math.floor(Math.random() * 12);
  const randomDay = Math.floor(Math.random() * 28) + 1;
  return toInputDateString(new Date(randomYear, randomMonth, randomDay, 12, 0, 0));
}

function getConfettiContext() {
  const dpr = Math.max(window.devicePixelRatio || 1, 1);
  const width = window.innerWidth;
  const height = window.innerHeight;
  confettiCanvas.width = Math.floor(width * dpr);
  confettiCanvas.height = Math.floor(height * dpr);
  confettiCanvas.style.width = `${width}px`;
  confettiCanvas.style.height = `${height}px`;
  const ctx = confettiCanvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}

function launchConfetti(amount = 120) {
  const colors = ["#ff006e", "#fb5607", "#ffbe0b", "#3a86ff", "#8338ec", "#06d6a0"];
  const centerX = window.innerWidth / 2;
  const centerY = window.innerHeight / 4;

  for (let i = 0; i < amount; i += 1) {
    state.confettiParticles.push({
      x: centerX + (Math.random() - 0.5) * 140,
      y: centerY + (Math.random() - 0.5) * 80,
      vx: (Math.random() - 0.5) * 9,
      vy: Math.random() * -8 - 2,
      gravity: 0.22 + Math.random() * 0.08,
      size: 4 + Math.random() * 6,
      color: colors[Math.floor(Math.random() * colors.length)],
      life: 70 + Math.floor(Math.random() * 50),
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.3,
    });
  }

  if (!state.confettiRunning) {
    state.confettiRunning = true;
    animateConfetti();
  }
}

function animateConfetti() {
  const ctx = getConfettiContext();
  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

  state.confettiParticles = state.confettiParticles.filter((particle) => particle.life > 0);

  state.confettiParticles.forEach((particle) => {
    particle.x += particle.vx;
    particle.y += particle.vy;
    particle.vy += particle.gravity;
    particle.rot += particle.vr;
    particle.life -= 1;

    ctx.save();
    ctx.translate(particle.x, particle.y);
    ctx.rotate(particle.rot);
    ctx.fillStyle = particle.color;
    ctx.fillRect(-particle.size / 2, -particle.size / 2, particle.size, particle.size);
    ctx.restore();
  });

  if (state.confettiParticles.length > 0) {
    requestAnimationFrame(animateConfetti);
  } else {
    state.confettiRunning = false;
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  }
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Failed to load ${src}`));
    image.src = src;
  });
}

function drawRoundedRect(ctx, x, y, width, height, radius, fillStyle) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
  ctx.fillStyle = fillStyle;
  ctx.fill();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(" ");
  const lines = [];
  let current = words[0] || "";

  for (let i = 1; i < words.length; i += 1) {
    const candidate = `${current} ${words[i]}`;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      lines.push(current);
      current = words[i];
    }
  }
  lines.push(current);
  return lines;
}

async function downloadCurrentCard() {
  if (!state.currentQuoteInfo) {
    return;
  }

  const originalLabel = downloadBtn.textContent;
  downloadBtn.disabled = true;
  downloadBtn.textContent = "Rendering...";

  try {
    const canvas = document.createElement("canvas");
    canvas.width = 1400;
    canvas.height = 860;
    const ctx = canvas.getContext("2d");

    const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    gradient.addColorStop(0, "#0d3b66");
    gradient.addColorStop(0.52, "#2a9d8f");
    gradient.addColorStop(1, "#f4a261");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    drawRoundedRect(ctx, 55, 55, 1290, 750, 28, "rgba(255, 253, 247, 0.96)");
    drawRoundedRect(ctx, 100, 115, 420, 630, 20, "#ffffff");

    const portrait = await loadImage(state.currentQuoteInfo.data.image);
    ctx.drawImage(portrait, 110, 125, 400, 610);

    ctx.fillStyle = "#12263a";
    ctx.font = "700 28px Nunito, sans-serif";
    ctx.fillText("Futurama Quote of the Day", 565, 125);

    ctx.fillStyle = "#475569";
    ctx.font = "600 24px Nunito, sans-serif";
    ctx.fillText(state.currentQuoteInfo.formattedDate, 565, 165);

    drawRoundedRect(ctx, 545, 195, 740, 330, 16, "#ffffff");
    ctx.strokeStyle = "#d7e3ea";
    ctx.lineWidth = 4;
    ctx.strokeRect(545, 195, 740, 330);

    ctx.fillStyle = "#1f2937";
    ctx.font = "800 44px Nunito, sans-serif";
    const quoteLines = wrapText(ctx, `"${state.currentQuoteInfo.data.quote}"`, 680);
    quoteLines.slice(0, 6).forEach((line, idx) => {
      ctx.fillText(line, 575, 260 + idx * 60);
    });

    ctx.fillStyle = "#b23a48";
    ctx.font = "800 34px Nunito, sans-serif";
    ctx.fillText(`- ${state.currentQuoteInfo.data.character}`, 565, 585);

    ctx.fillStyle = "#4b5563";
    ctx.font = "600 24px Nunito, sans-serif";
    const episodeLine = `${state.currentQuoteInfo.data.episodeCode} - ${state.currentQuoteInfo.data.episodeTitle}`;
    const metadataLine = `Aired ${formatAirDate(state.currentQuoteInfo.data.airDate)} | Calendar anchor ${BASE_DATE_LABEL}`;
    ctx.fillText(episodeLine, 565, 635);
    ctx.fillText(metadataLine, 565, 675);

    ctx.fillStyle = "#334155";
    ctx.font = "700 20px Nunito, sans-serif";
    ctx.fillText("Planet Express Daily Feed", 565, 730);

    const safeCharacter = state.currentQuoteInfo.data.character.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const filename = `futurama-quote-${state.currentQuoteInfo.dateString}-${safeCharacter}.png`;

    const link = document.createElement("a");
    link.download = filename;
    link.href = canvas.toDataURL("image/png");
    link.click();

    state.stats.downloads += 1;
    saveStats();
    state.notice = "Downloaded your quote card.";
    launchConfetti(120);
    renderMeta(state.currentQuoteInfo);
  } catch {
    alert("Could not render download card. Try again.");
  } finally {
    downloadBtn.disabled = false;
    downloadBtn.textContent = originalLabel;
  }
}

function setControlsDisabled(disabled) {
  [
    quoteDateInput,
    prevBtn,
    todayBtn,
    nextBtn,
    randomBtn,
    downloadBtn,
    copyLinkBtn,
    speakBtn,
    audioBtn,
    whatifAskBtn,
    partyBtn,
    favoriteBtn,
    surpriseBtn,
    themeSelect,
    searchInput,
  ]
    .filter(Boolean)
    .forEach((el) => {
    el.disabled = disabled;
    });
}

function copyDateLink() {
  const linkValue = window.location.href;
  const complete = () => {
    playUiBlip("success");
    state.stats.shares += 1;
    saveStats();
    evaluateAchievements();
    state.notice = "Date link copied.";
    if (state.currentQuoteInfo) {
      renderMeta(state.currentQuoteInfo);
    }
  };

  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(linkValue).then(complete).catch(() => {
      alert("Could not copy link.");
    });
    return;
  }

  const fallback = document.createElement("textarea");
  fallback.value = linkValue;
  document.body.appendChild(fallback);
  fallback.select();
  try {
    document.execCommand("copy");
    complete();
  } catch {
    alert("Could not copy link.");
  }
  document.body.removeChild(fallback);
}

function speakCurrentQuote() {
  if (!state.currentQuoteInfo || !("speechSynthesis" in window)) {
    return;
  }

  playUiBlip("tap");
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(
    `${state.currentQuoteInfo.data.quote}. Said by ${state.currentQuoteInfo.data.character}.`,
  );
  utterance.rate = 0.98;
  utterance.pitch = 1.02;
  window.speechSynthesis.speak(utterance);

  state.stats.speech += 1;
  saveStats();
}

function setPartyMode(enabled, countActivation = true) {
  state.partyMode = enabled;
  document.body.classList.toggle("party-on", enabled);
  partyBtn.setAttribute("aria-pressed", enabled ? "true" : "false");
  partyBtn.textContent = enabled ? "Party mode: ON" : "Party mode";
  playUiBlip(enabled ? "party" : "tap");

  if (enabled && !state.partyTimer) {
    state.partyTimer = setInterval(() => {
      if (!state.activeQuotes.length) {
        return;
      }
      const randomDate = pickRandomFutureDate();
      quoteDateInput.value = randomDate;
      renderDate(randomDate);
    }, 5000);
    if (countActivation) {
      state.stats.partyActivations += 1;
      saveStats();
      evaluateAchievements();
    }
    launchConfetti(90);
  }

  if (!enabled && state.partyTimer) {
    clearInterval(state.partyTimer);
    state.partyTimer = null;
  }

  saveSettings();
}

function surpriseBurst() {
  if (!state.activeQuotes.length) {
    return;
  }

  playUiBlip("party");
  surpriseBtn.disabled = true;
  let flips = 0;
  const maxFlips = 8;

  const timer = setInterval(() => {
    const randomDate = pickRandomFutureDate();
    quoteDateInput.value = randomDate;
    renderDate(randomDate);
    flips += 1;

    if (flips >= maxFlips) {
      clearInterval(timer);
      surpriseBtn.disabled = false;
      launchConfetti(200);
    }
  }, 180);

  state.stats.surprises += 1;
  saveStats();
}

function toggleFavoriteCurrent() {
  if (!state.currentQuoteInfo) {
    return;
  }
  const id = state.currentQuoteInfo.data.id;
  if (state.favorites.has(id)) {
    state.favorites.delete(id);
    playUiBlip("tap");
  } else {
    state.favorites.add(id);
    playUiBlip("success");
    launchConfetti(70);
  }
  saveFavorites();
  updateFavoriteButton();
  renderFavoritesList();
  evaluateAchievements();
}

function handleReaction(type) {
  if (!state.currentQuoteInfo) {
    return;
  }

  const id = state.currentQuoteInfo.data.id;
  const existing = state.reactions[id] || { laugh: 0, mindblown: 0, savage: 0 };
  existing[type] = (existing[type] || 0) + 1;
  state.reactions[id] = existing;
  saveReactions();

  state.stats.totalReactions += 1;
  saveStats();
  evaluateAchievements();
  renderReactionSummary(id);

  if (type === "mindblown") {
    playUiBlip("success");
    launchConfetti(50);
    return;
  }

  playUiBlip("tap");
}

function jumpToQuoteId(quoteId) {
  const target = getQuoteById(quoteId);
  if (!target) {
    return;
  }

  if (!state.selectedCharacters.has(target.character)) {
    state.selectedCharacters.add(target.character);
  }

  if (state.searchQuery && !matchesSearch(target)) {
    state.searchQuery = "";
    searchInput.value = "";
  }

  applyFilters(false);

  const index = state.activeQuotes.findIndex((quote) => quote.id === quoteId);
  if (index < 0) {
    return;
  }

  const currentDate = quoteDateInput.value || toInputDateString(new Date());
  const currentOffset = dayOffsetFromDate(currentDate);
  const delta = mod(index - currentOffset, state.activeQuotes.length);
  const targetOffset = currentOffset + delta;
  const targetUtc = BASE_DATE_UTC + targetOffset * MS_PER_DAY;
  const dateString = utcMsToInputDateString(targetUtc);

  quoteDateInput.value = dateString;
  renderDate(dateString);
  playUiBlip("success");
  launchConfetti(60);
  saveSettings();
}

function handleGuess(character) {
  if (!state.currentQuoteInfo || state.guess.answered) {
    return;
  }

  const correct = state.guess.correctCharacter;
  const isCorrect = character === correct;
  state.guess.answered = true;
  state.stats.guessesTotal += 1;

  if (isCorrect) {
    state.stats.guessesCorrect += 1;
    guessResult.textContent = "Correct. Brain level: 3000.";
    playUiBlip("success");
    launchConfetti(80);
  } else {
    guessResult.textContent = `Nice try. Correct answer: ${correct}.`;
    playUiBlip("error");
  }

  saveStats();
  evaluateAchievements();

  guessOptions.querySelectorAll("button").forEach((btn) => {
    const optionCharacter = btn.getAttribute("data-guess-character");
    btn.disabled = true;
    if (optionCharacter === correct) {
      btn.classList.add("good");
    } else if (optionCharacter === character && !isCorrect) {
      btn.classList.add("bad");
    }
  });
}

function handleCharacterChip(character, options = {}) {
  const shouldOpenProfile = options.openProfile !== false;
  playUiBlip("tap");
  if (character === "__all") {
    state.selectedCharacters = new Set(state.allCharacters);
    saveSettings();
    applyFilters();
    return;
  }

  state.selectedCharacters = new Set([character]);

  saveSettings();
  applyFilters();

  if (!shouldOpenProfile) {
    return;
  }

  const profile = getCharacterProfileByName(character);
  if (!profile) {
    return;
  }
  openCharacterProfile(profile, character);
}

function wireEvents() {
  quoteDateInput.addEventListener("change", () => {
    playUiBlip("tap");
    renderDate(quoteDateInput.value);
  });

  todayBtn.addEventListener("click", () => {
    playUiBlip("tap");
    const today = toInputDateString(new Date());
    quoteDateInput.value = today;
    renderDate(today);
  });

  prevBtn.addEventListener("click", () => {
    playUiBlip("tap");
    const previous = shiftDate(quoteDateInput.value, -1);
    quoteDateInput.value = previous;
    renderDate(previous);
  });

  nextBtn.addEventListener("click", () => {
    playUiBlip("tap");
    const next = shiftDate(quoteDateInput.value, 1);
    quoteDateInput.value = next;
    renderDate(next);
  });

  randomBtn.addEventListener("click", () => {
    playUiBlip("tap");
    const random = pickRandomFutureDate();
    quoteDateInput.value = random;
    renderDate(random);
  });

  downloadBtn.addEventListener("click", () => {
    playUiBlip("success");
    downloadCurrentCard();
  });
  copyLinkBtn.addEventListener("click", copyDateLink);
  speakBtn.addEventListener("click", speakCurrentQuote);
  audioBtn.addEventListener("click", () => {
    setAudioEnabled(!state.audio.enabled);
  });
  whatifAskBtn.addEventListener("click", runWhatIfMachine);
  favoriteBtn.addEventListener("click", toggleFavoriteCurrent);
  surpriseBtn.addEventListener("click", surpriseBurst);

  partyBtn.addEventListener("click", () => {
    setPartyMode(!state.partyMode);
  });

  themeSelect.addEventListener("change", () => {
    state.theme = themeSelect.value;
    applyTheme();
    saveSettings();
  });

  let searchTimer = null;
  searchInput.addEventListener("input", () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      state.searchQuery = searchInput.value.trim();
      saveSettings();
      applyFilters();
    }, 140);
  });

  characterFilter.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-character]");
    if (!button) {
      return;
    }
    const character = button.getAttribute("data-character");
    handleCharacterChip(character, {
      openProfile: character !== "__all",
    });
  });

  reactionRow.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-reaction]");
    if (!button) {
      return;
    }
    const reaction = button.getAttribute("data-reaction");
    handleReaction(reaction);
  });

  guessOptions.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-guess-character]");
    if (!button) {
      return;
    }
    handleGuess(button.getAttribute("data-guess-character"));
  });

  favoritesList.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-favorite-id]");
    if (!button) {
      return;
    }
    jumpToQuoteId(Number(button.getAttribute("data-favorite-id")));
  });

  speakerText.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-profile-id], button[data-character-name]");
    if (!button) {
      return;
    }

    const profileId = button.getAttribute("data-profile-id");
    const characterName = button.getAttribute("data-character-name") || button.textContent || "";
    const profile = profileId ? getCharacterProfileById(profileId) : getCharacterProfileByName(characterName);
    if (!profile) {
      return;
    }

    playUiBlip("tap");
    openCharacterProfile(profile, characterName);
  });

  if (profileCloseBtn) {
    profileCloseBtn.addEventListener("click", () => {
      playUiBlip("tap");
      closeCharacterProfile();
    });
  }

  if (characterProfileModal) {
    characterProfileModal.addEventListener("close", () => {
      state.activeProfileId = "";
    });
    characterProfileModal.addEventListener("click", (event) => {
      if (event.target === characterProfileModal) {
        closeCharacterProfile();
      }
    });
  }

  window.addEventListener("keydown", (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) {
      return;
    }
    const activeTag = document.activeElement?.tagName || "";
    if (activeTag === "INPUT" || activeTag === "SELECT" || activeTag === "TEXTAREA") {
      return;
    }

    const key = event.key.toLowerCase();
    if (event.key === "ArrowLeft") {
      prevBtn.click();
    } else if (event.key === "ArrowRight") {
      nextBtn.click();
    } else if (key === "t") {
      todayBtn.click();
    } else if (key === "r") {
      randomBtn.click();
    } else if (key === "f") {
      favoriteBtn.click();
    } else if (key === "p") {
      partyBtn.click();
    } else if (key === "d") {
      downloadBtn.click();
    } else if (key === "c") {
      copyLinkBtn.click();
    } else if (key === "h") {
      speakBtn.click();
    } else if (key === "m") {
      audioBtn.click();
    } else if (key === "w") {
      whatifAskBtn.click();
    } else if (key === "escape" && characterProfileModal?.open) {
      closeCharacterProfile();
    }
  });

  window.addEventListener("resize", () => {
    if (state.confettiRunning) {
      getConfettiContext();
    }
  });
}

async function init() {
  setControlsDisabled(true);
  metaText.textContent = "Loading quote library...";

  initializePersistentState();
  state.theme = "planet";
  updateStreakForToday();

  state.quotes = await loadQuotes();
  hydrateCharacterProfiles();
  state.allCharacters = [...new Set(state.quotes.map((quote) => quote.character))].sort((a, b) =>
    a.localeCompare(b),
  );

  hydrateSelectedCharacters();
  applyTheme();
  searchInput.value = state.searchQuery;

  const urlDate = new URLSearchParams(window.location.search).get("date");
  const defaultDate = toInputDateString(new Date());
  const initialDate = /^\d{4}-\d{2}-\d{2}$/.test(urlDate || "") ? urlDate : defaultDate;
  quoteDateInput.value = initialDate;

  wireEvents();
  updateAudioButton();
  armAudioBootstrap();
  applyFilters();
  renderStreak();
  renderAchievements();
  setControlsDisabled(false);

  if (state.partyMode) {
    setPartyMode(true, false);
  }

  evaluateAchievements();
}

init();
