// ========================================
// Lumi-chan — Fitur interaksi retro kawaii
// ========================================

/* ---------- Daftar artikel ---------- */
const articles = [
  { title: "Beranda", url: "index.html" },
  { title: "Budaya Jepang", url: "articles/budaya_jepang.html" },
  { title: "Anime", url: "articles/anime.html" },
  { title: "Manga", url: "articles/manga.html" },
  { title: "Musik J-Pop", url: "articles/jpop.html" },
  { title: "Masakan Jepang", url: "articles/makanan.html" },
  { title: "Pakaian Tradisional (Kimono)", url: "articles/kimono.html" },
  { title: "Festival (Matsuri)", url: "articles/festival.html" },
  { title: "Seni Tradisional", url: "articles/seni.html" },
  { title: "Shinto dan Buddha", url: "articles/agama.html" },
  { title: "Bahasa Jepang", url: "articles/bahasa.html" },
  { title: "Teknologi Jepang", url: "articles/teknologi.html" },
  { title: "Sejarah Jepang", url: "articles/sejarah.html" },
  { title: "Sejarah Gelap Jepang", url: "articles/sejarah_gelap.html" },
  { title: "Olahraga & Seni Bela Diri", url: "articles/olahraga_jepang.html" },
  { title: "Sastra Jepang", url: "articles/sastra_jepang.html" },
  { title: "Arsitektur Jepang", url: "articles/arsitektur_jepang.html" },
  { title: "Taman Jepang", url: "articles/taman_jepang.html" },
  { title: "Film & Sinema Jepang", url: "articles/cinema_jepang.html" },
  { title: "Video Game Jepang", url: "articles/game_jepang.html" },
  { title: "Etika & Sosial Jepang", url: "articles/etika_jepang.html" },
  { title: "Wilayah & Provinsi Jepang", url: "articles/wilayah_jepang.html" },
  { title: "Musik Tradisional Jepang", url: "articles/musik_tradisional.html" },
  { title: "Ikebana", url: "articles/ikebana.html" },
  { title: "Budaya Pop Jepang", url: "articles/pop_culture.html" },
  { title: "Cerita Rakyat Jepang", url: "articles/cerita_rakyat.html" },
  { title: "Tentang Lumi-chan", url: "articles/about.html" },
  { title: "Buku Tamu", url: "articles/guestbook.html" },
  { title: "Link & Webring", url: "articles/links.html" }
];

/* ---------- Penyimpanan lokal yang aman ---------- */
/* localStorage dapat dinonaktifkan, penuh, atau melempar SecurityError. */
function storageGet(key, fallback = null) {
  try {
    const value = window.localStorage.getItem(key);
    return value === null ? fallback : value;
  } catch (error) {
    console.warn("[Lumi-chan] Penyimpanan lokal tidak tersedia:", error);
    return fallback;
  }
}

function storageSet(key, value) {
  try {
    window.localStorage.setItem(key, value);
    return true;
  } catch (error) {
    console.warn("[Lumi-chan] Gagal menyimpan data lokal:", error);
    return false;
  }
}

function storageRemove(key) {
  try {
    window.localStorage.removeItem(key);
    return true;
  } catch (error) {
    console.warn("[Lumi-chan] Gagal menghapus data lokal:", error);
    return false;
  }
}

function parseStoredJSON(key, fallback) {
  try {
    const value = storageGet(key);
    return value === null ? fallback : JSON.parse(value);
  } catch (error) {
    console.warn("[Lumi-chan] Data lokal tidak valid:", key, error);
    return fallback;
  }
}

const input = document.getElementById("searchInput");
const results = document.getElementById("searchResults");
const form = document.getElementById("searchform");

/* ---------- Pencarian ---------- */
function normalizeSearchText(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("id")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

function getArticleSearchText(article) {
  const aliases = {
    "Budaya Jepang": "tradisi adat masyarakat sejarah seni",
    "Anime": "animasi kartun studio otaku",
    "Manga": "komik ilustrasi shonen shojo seinen",
    "Musik J-Pop": "jpop pop idol lagu musik",
    "Masakan Jepang": "kuliner makanan sushi ramen",
    "Pakaian Tradisional (Kimono)": "kimono yukata fashion pakaian",
    "Festival (Matsuri)": "matsuri perayaan upacara festival",
    "Seni Tradisional": "ikebana kaligrafi kerajinan",
    "Shinto dan Buddha": "agama kuil shrine buddhisme",
    "Bahasa Jepang": "nihongo hiragana katakana kanji",
    "Teknologi Jepang": "inovasi robot otomotif elektronik",
    "Sejarah Jepang": "era edo meiji sejarah",
    "Sejarah Gelap Jepang": "perang sejarah militer dokumenter",
    "Olahraga & Seni Bela Diri": "sumo judo karate kendo",
    "Sastra Jepang": "literatur haiku novel puisi",
    "Arsitektur Jepang": "bangunan rumah kuil",
    "Taman Jepang": "zen taman lanskap",
    "Film & Sinema Jepang": "film cinema sutradara",
    "Video Game Jepang": "game gim konsol permainan",
    "Etika & Sosial Jepang": "etiket sopan santun masyarakat",
    "Wilayah & Provinsi Jepang": "prefektur daerah kota hokkaido tokyo",
    "Musik Tradisional Jepang": "gagaku koto shamisen taiko",
    "Ikebana": "bunga merangkai tanaman wabi sabi",
    "Budaya Pop Jepang": "cosplay idol harajuku",
    "Cerita Rakyat Jepang": "folktale dongeng momotaro kaguya"
  };
  return normalizeSearchText([article.title, article.url, aliases[article.title] || ""].join(" "));
}

function renderResults(query) {
  if (!results) return [];
  results.replaceChildren();
  const normalizedQuery = normalizeSearchText(query);
  const terms = normalizedQuery.split(" ").filter(Boolean);
  if (!terms.length) {
    results.hidden = true;
    results.style.display = "none";
    if (input) input.setAttribute("aria-expanded", "false");
    return [];
  }

  const matches = articles
    .map((article) => {
      const searchable = getArticleSearchText(article);
      const matchedTerms = terms.filter((term) => searchable.includes(term));
      return { article, score: matchedTerms.length, exactTitle: normalizeSearchText(article.title).startsWith(normalizedQuery) };
    })
    .filter((item) => item.score === terms.length)
    .sort((a, b) => Number(b.exactTitle) - Number(a.exactTitle) || b.score - a.score || a.article.title.localeCompare(b.article.title, "id"))
    .slice(0, 8);

  if (!matches.length) {
    const empty = document.createElement("div");
    empty.className = "search-empty";
    empty.textContent = "Hmm, belum ketemu. Coba kata kunci lain ya~";
    empty.setAttribute("role", "status");
    results.appendChild(empty);
  } else {
    matches.forEach(({ article }) => {
      const link = document.createElement("a");
      link.href = navUrl(article.url);
      link.textContent = article.title;
      link.setAttribute("role", "option");
      results.appendChild(link);
    });
  }

  results.hidden = false;
  results.style.display = "block";
  if (input) input.setAttribute("aria-expanded", "true");
  return matches.map((item) => item.article);
}

if (input && results) {
  input.setAttribute("aria-controls", "searchResults");
  input.setAttribute("aria-autocomplete", "list");
  input.setAttribute("autocomplete", "off");
  results.setAttribute("role", "listbox");
  results.hidden = true;
  input.addEventListener("input", (event) => renderResults(event.target.value));
  input.addEventListener("focus", () => {
    if (input.value.trim()) renderResults(input.value);
  });
  input.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      results.hidden = true;
      results.style.display = "none";
      input.setAttribute("aria-expanded", "false");
    }
    if (event.key === "Enter" && !results.hidden) {
      const firstResult = results.querySelector("a");
      if (firstResult) {
        event.preventDefault();
        window.location.href = firstResult.href;
      }
    }
  });
}

if (form) {
  document.addEventListener("click", (event) => {
    if (!form.contains(event.target) && results && !results.contains(event.target)) {
      results.hidden = true;
      results.style.display = "none";
      if (input) input.setAttribute("aria-expanded", "false");
    }
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!input || !input.value.trim()) return;
    const matches = renderResults(input.value);
    if (matches.length) window.location.href = navUrl(matches[0].url);
  });
}

/* ---------- Counter pengunjung (localStorage) ---------- */
function initVisitorCounter() {
  const key = "lumichan_visits";
  const stored = Number.parseInt(storageGet(key, "0"), 10);
  const visits = Number.isSafeInteger(stored) && stored >= 0 ? stored + 1 : 1;
  storageSet(key, String(visits));

  const padded = String(visits).padStart(6, "0");
  document.querySelectorAll(".visitor-count").forEach((el) => {
    el.textContent = padded;
    el.setAttribute("aria-label", "Jumlah kunjungan dari browser ini");
  });
}

/* ---------- Musik chiptune (Web Audio API) ---------- */
let musicCtx = null;
let musicOn = false;
let melodyInterval = null;

const MELODY = [
  { f: 523, t: 300 }, // C5
  { f: 659, t: 300 }, // E5
  { f: 784, t: 300 }, // G5
  { f: 1047, t: 600 }, // C6
  { f: 784, t: 300 }, { f: 659, t: 300 }, { f: 523, t: 600 },
  { f: 659, t: 300 }, { f: 784, t: 300 }, { f: 1047, t: 600 },
  { f: 1318, t: 300 }, { f: 1047, t: 300 }, { f: 784, t: 600 }
];

function audioCtx() {
  return window.AudioContext || window.webkitAudioContext;
}

function startMusic() {
  if (musicOn) return;
  const ACtx = audioCtx();
  if (!ACtx) return;
  musicCtx = new ACtx();
  musicOn = true;

  const playNote = (freq, dur) => {
    if (!musicCtx) return;
    const osc = musicCtx.createOscillator();
    const gain = musicCtx.createGain();
    osc.type = "square";
    osc.frequency.setValueAtTime(freq, musicCtx.currentTime);
    gain.gain.setValueAtTime(0.08, musicCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, musicCtx.currentTime + dur / 1000);
    osc.connect(gain);
    gain.connect(musicCtx.destination);
    osc.start();
    osc.stop(musicCtx.currentTime + dur / 1000);
  };

  let i = 0;
  const step = () => {
    if (!musicOn) return;
    playNote(MELODY[i % MELODY.length].f, MELODY[i % MELODY.length].t);
    i++;
    melodyInterval = setTimeout(step, MELODY[i % MELODY.length].t + 60);
  };
  step();

  updateMusicUI();
}

function stopMusic() {
  musicOn = false;
  clearTimeout(melodyInterval);
  if (musicCtx) {
    try { musicCtx.close(); } catch (e) {}
    musicCtx = null;
  }
  updateMusicUI();
}

function toggleMusic(btn) {
  if (!musicOn) startMusic();
  else stopMusic();
}

function updateMusicUI() {
  const btns = document.querySelectorAll(".music-toggle");
  btns.forEach(btn => {
    if (musicOn) {
      btn.classList.add("on");
      btn.textContent = "";
      const dot = document.createElement("span");
      dot.className = "dot";
      btn.appendChild(dot);
      btn.append(" Musik ON 🎵");
    } else {
      btn.classList.remove("on");
      btn.textContent = "";
      const dot = document.createElement("span");
      dot.className = "dot";
      btn.appendChild(dot);
      btn.append(" Musik OFF");
    }
  });
}

/* ---------- Tombol artikel acak ---------- */
function initRandomBtn() {
  const btn = document.getElementById("randomBtn");
  if (!btn) return;
  btn.addEventListener("click", () => {
    const target = articles[Math.floor(Math.random() * articles.length)];
    window.location.href = navUrl(target.url);
  });
}

/* ---------- Penyelesai URL untuk navigasi ---------- */
/* Artikel ada di folder root (index) dan di folder articles/, maka
   href perlu disesuaikan agar tidak keluar dari folder yang salah. */
function isArticlePage() {
  return window.location.pathname.split("/").includes("articles");
}
function navUrl(url) {
  if (!isArticlePage()) return url;
  if (url === "index.html") return "../index.html";
  if (url.startsWith("articles/")) return url.slice("articles/".length);
  return url;
}

/* ---------- Navigasi sinkron dari daftar artikel ---------- */
/* Satu sumber kebenaran: array `articles`. Semua halaman mendapat
   menu yang sama dan tautan aktif ditetapkan otomatis. */
function renderNav() {
  const lists = document.querySelectorAll("#p-navigation");
  if (!lists.length) return;
  const current = window.location.pathname.split("/").pop() || "index.html";
  lists.forEach((ul) => {
    ul.innerHTML = "";
    articles.forEach((article) => {
      const li = document.createElement("li");
      const link = document.createElement("a");
      link.href = navUrl(article.url);
      link.textContent = navLabel(article.title, currentLang());
      if (article.url.split("/").pop() === current) {
        link.classList.add("active");
        link.style.background = "var(--bg-infobox-head)";
        link.style.fontWeight = "bold";
        link.style.color = "var(--text-heading)";
      }
      li.appendChild(link);
      ul.appendChild(li);
    });
  });
}

/* ---------- Highlight nav aktif ---------- */
function highlightActiveNav() {
  const links = document.querySelectorAll("#mw-nav a, #p-navigation a");
  const current = window.location.pathname.split("/").pop() || "index.html";
  links.forEach(a => {
    const href = a.getAttribute("href");
    const hrefFile = href ? href.split("/").pop() : "";
    if (hrefFile === current) {
      a.classList.add("active");
      a.style.background = "#ffc0cb";
      a.style.color = "#8b008b";
      a.style.fontWeight = "bold";
    }
  });
}

/* ---------- Sparkle cursor ---------- */
function initSparkles() {
  let canvas = document.getElementById("sparkle-canvas");
  if (!canvas) {
    canvas = document.createElement("canvas");
    canvas.id = "sparkle-canvas";
    document.body.appendChild(canvas);
  }
  const ctx = canvas.getContext("2d");
  if (!ctx || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  let width, height;
  const particles = [];
  const colors = ["#ff69b4", "#ffb6c1", "#dda0dd", "#fff0f5", "#ffff00", "#ff1493"];

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  }
  window.addEventListener("resize", resize);
  resize();

  class Sparkle {
    constructor(x, y) {
      this.x = x; this.y = y;
      this.vx = (Math.random() - 0.5) * 2;
      this.vy = (Math.random() - 0.5) * 2 - 1;
      this.life = 1.0;
      this.decay = 0.015 + Math.random() * 0.02;
      this.size = 2 + Math.random() * 4;
      this.color = colors[Math.floor(Math.random() * colors.length)];
    }
    update() {
      this.x += this.vx; this.y += this.vy;
      this.life -= this.decay;
      this.size *= 0.96;
    }
    draw() {
      ctx.globalAlpha = this.life;
      ctx.fillStyle = this.color;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }

  let mouse = { x: -1000, y: -1000 };
  window.addEventListener("mousemove", e => { mouse.x = e.clientX; mouse.y = e.clientY; });

  function loop() {
    if (document.hidden) { requestAnimationFrame(loop); return; }
    if (mouse.x > 0 && Math.random() < 0.25 && particles.length < 80) {
      particles.push(new Sparkle(mouse.x, mouse.y));
    }
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.update();
      if (p.life <= 0 || p.size < 0.5) particles.splice(i, 1);
    }
    ctx.clearRect(0, 0, width, height);
    for (const p of particles) p.draw();
    requestAnimationFrame(loop);
  }
  loop();
}

/* ---------- Buku tamu (localStorage) ---------- */
function initGuestbook() {
  const form = document.getElementById("gbForm");
  const list = document.getElementById("gbList");
  const empty = document.getElementById("emptyGb");
  if (!form || !list) return;

  const KEY = "lumichan_guestbook";
  let entries = parseStoredJSON(KEY, []);
  if (!Array.isArray(entries)) entries = [];
  entries = entries.filter((entry) => entry && typeof entry.name === "string" && typeof entry.msg === "string" && typeof entry.date === "string").slice(-100);

  function render() {
    list.innerHTML = "";
    if (entries.length === 0) {
      if (empty) empty.style.display = "block";
      return;
    }
    if (empty) empty.style.display = "none";
    [...entries].reverse().forEach((e, i) => {
      const div = document.createElement("div");
      div.className = "gb-entry";
      div.innerHTML = `
        <div class="gb-name">${escapeHtml(e.name)}</div>
        <div class="gb-date">${escapeHtml(e.date)}</div>
        <div class="gb-msg">${escapeHtml(e.msg)}</div>
      `;
      list.appendChild(div);
    });
  }

  form.addEventListener("submit", e => {
    e.preventDefault();
    const name = form.elements["gbName"].value.trim();
    const msg = form.elements["gbMsg"].value.trim();
    if (!name || !msg) return;
    entries.push({
      name, msg,
      date: new Date().toLocaleDateString("id-ID", { weekday: "short", year: "numeric", month: "short", day: "numeric" })
    });
    entries = entries.slice(-100);
    storageSet(KEY, JSON.stringify(entries));
    form.reset();
    render();
  });

  render();
}

function escapeHtml(text) {
  const d = document.createElement("div");
  d.textContent = text;
  return d.innerHTML;
}

/* ---------- FITUR BARU: Tombol kembali ke atas ---------- */
function initBackToTop() {
  const btn = document.createElement("button");
  btn.id = "backToTop";
  btn.textContent = "↑ Kembali ke Atas";
  btn.setAttribute("aria-label", "Kembali ke atas halaman");
  btn.style.cssText = [
    "position:fixed; bottom:24px; right:24px; z-index:500;",
    "display:none; padding:10px 16px; font-family:'Comic Sans MS',cursive;",
    "font-weight:bold; font-size:0.9em;",
    "background:var(--bg-button); color:var(--text-white);",
    "border:3px outset var(--border-bevel-base); border-radius:8px;",
    "cursor:pointer; box-shadow:4px 4px 0 var(--text-heading);",
  ].join(" ");
  document.body.appendChild(btn);
  const show = () => {
    btn.style.display = window.scrollY > 300 ? "block" : "none";
  };
  window.addEventListener("scroll", show, { passive: true });
  show();
  btn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

/* ---------- FITUR BARU: Pintasan keyboard ---------- */
/* Alt+H Beranda · Alt~S fokus pencarian · Alt~R artikel acak */
function initKeyboardShortcuts() {
  document.addEventListener("keydown", (e) => {
    if (!(e.altKey || e.ctrlKey || e.metaKey)) return;
    if (e.key === "h" || e.key === "H") {
      e.preventDefault();
      window.location.href = navUrl("index.html");
    } else if (e.key === "s" || e.key === "S") {
      e.preventDefault();
      const el = document.getElementById("searchInput");
      if (el) { el.focus(); el.select(); }
    } else if (e.key === "r" || e.key === "R") {
      e.preventDefault();
      const target = articles[Math.floor(Math.random() * articles.length)];
      window.location.href = navUrl(target.url);
    }
  });
}

/* ========================================
   FITUR BARU: Terjemahan / i18n (id default, en, ja)
   Satu objek terjemahan untuk seluruh UI chrome.
   Elemen yang boleh diterjemahi ditandai atribut data-i18n="kunci".
   ======================================== */
const I18N = {
  defaultLang: "id",
  langs: ["id", "en", "ja"],
  storageKey: "lumichan_lang",
  // kunci -> { id, en, ja }
  t: {
    // --- Navigasi (diganti secara dinamis oleh renderNav) ---
    nav_Beranda: { id: "Beranda", en: "Home", ja: "ホーム" },
    nav_Budaya_Jepang: { id: "Budaya Jepang", en: "Japanese Culture", ja: "日本文化" },
    nav_Anime: { id: "Anime", en: "Anime", ja: "アニメ" },
    nav_Manga: { id: "Manga", en: "Manga", ja: "マンガ" },
    nav_Musik_JPop: { id: "Musik J-Pop", en: "J-Pop Music", ja: "J-Pop音楽" },
    nav_Masakan_Jepang: { id: "Masakan Jepang", en: "Japanese Cuisine", ja: "日本料理" },
    nav_Pakaian_Tradisional: { id: "Pakaian Tradisional", en: "Traditional Clothing", ja: "伝統衣装" },
    nav_Festival: { id: "Festival (Matsuri)", en: "Festival (Matsuri)", ja: "祭り（マツリ）" },
    nav_Seni_Tradisional: { id: "Seni Tradisional", en: "Traditional Arts", ja: "伝統芸能" },
    nav_Shinto_Buddha: { id: "Shinto dan Buddha", en: "Shinto and Buddhism", ja: "神道と仏教" },
    nav_Bahasa_Jepang: { id: "Bahasa Jepang", en: "Japanese Language", ja: "日本語" },
    nav_Teknologi_Jepang: { id: "Teknologi Jepang", en: "Japanese Technology", ja: "日本の技術" },
    nav_Sejarah_Jepang: { id: "Sejarah Jepang", en: "History of Japan", ja: "日本史" },
    nav_Sejarah_Gelap: { id: "Sejarah Gelap Jepang", en: "Dark History of Japan", ja: "日本の暗黒史" },
    nav_Olahraga_Jepang: { id: "Olahraga & Seni Bela Diri", en: "Sports & Martial Arts", ja: "スポーツと武道" },
    nav_Sastra_Jepang: { id: "Sastra Jepang", en: "Japanese Literature", ja: "日本文学" },
    nav_Arsitektur_Jepang: { id: "Arsitektur Jepang", en: "Japanese Architecture", ja: "日本建築" },
    nav_Taman_Jepang: { id: "Taman Jepang", en: "Japanese Gardens", ja: "日本庭園" },
    nav_Cinema_Jepang: { id: "Film & Sinema Jepang", en: "Japanese Film & Cinema", ja: "日本映画" },
    nav_Game_Jepang: { id: "Video Game Jepang", en: "Japanese Video Games", ja: "日本のビデオゲーム" },
    nav_Etika_Jepang: { id: "Etika & Sosial Jepang", en: "Japanese Etiquette & Society", ja: "日本のマナーと社会" },
    nav_Wilayah_Jepang: { id: "Wilayah & Provinsi Jepang", en: "Regions & Prefectures", ja: "日本の地方と都道府県" },
    nav_Musik_Tradisional: { id: "Musik Tradisional Jepang", en: "Traditional Japanese Music", ja: "日本の伝統音楽" },
    nav_Ikebana: { id: "Ikebana", en: "Ikebana", ja: "生け花" },
    nav_Pop_Culture: { id: "Budaya Pop Jepang", en: "Japanese Pop Culture", ja: "日本のポップカルチャー" },
    nav_Cerita_Rakyat: { id: "Cerita Rakyat Jepang", en: "Japanese Folktales", ja: "日本の民話" },
    nav_Tentang_Lumi: { id: "Tentang Lumi-chan", en: "About Lumi-chan", ja: "Lumi-chanについて" },
    nav_Buku_Tamu: { id: "Buku Tamu", en: "Guestbook", ja: "ゲストブック" },
    nav_Link_Webring: { id: "Link & Webring", en: "Links & Webring", ja: "リンクとウェブリング" },
    // --- Header ---
    logo: { id: "Lumi-chan", en: "Lumi-chan", ja: "Lumi-chan" },
    tagline: { id: "Semua tentang Jepang dengan gaya lucu dan retro ✧", en: "All about Japan in cute retro style ✧", ja: "日本のことならすべて、キュートでレトロなスタイルで ✧" },
    btn_Random: { id: "✨ Artikel Acak", en: "✨ Random Article", ja: "✨ ランダム記事" },
    btn_Music: { id: "Musik", en: "Music", ja: "音楽" },
    lbl_Visitor: { id: "Kunjungan:", en: "Visits:", ja: "訪問数:" },
    lbl_Theme: { id: "Tema:", en: "Theme:", ja: "テーマ:" },
    lbl_Language: { id: "Bahasa:", en: "Language:", ja: "言語:" },
    // --- Pencarian ---
    search_Placeholder: { id: "Cari artikel...", en: "Search articles...", ja: "記事を検索..." },
    search_Button: { id: "Cari", en: "Search", ja: "検索" },
    search_NoResults: { id: "Hmm, tidak ditemukan coba lagi ya~", en: "Hmm, not found, try again~", ja: "うーん、見つかりません。もう一度お試しください~" },
    // --- Tombol kembali ke atas ---
    backToTop: { id: "↑ Kembali ke Atas", en: "↑ Back to Top", ja: "↑ ページトップへ" },
    // --- Buku tamu ---
    gb_Name: { id: "Nama", en: "Name", ja: "名前" },
    gb_Message: { id: "Pesan", en: "Message", ja: "メッセージ" },
    gb_Submit: { id: "Kirim Pesan ✉️", en: "Submit ✉️", ja: "送信 ✉️" },
    gb_Empty: { id: "Belum ada pesan. Jadilah yang pertama~", en: "No messages yet. Be the first~", ja: "まだメッセージはありません。最初のメッセージを~" },
    // --- Footer ---
    footer_Contact: { id: "Hubungi Lumi-chan", en: "Contact Lumi-chan", ja: "Lumi-chanに連絡" },
    footer_Guestbook: { id: "Buku Tamu", en: "Guestbook", ja: "ゲストブック" },
    footer_Webring: { id: "Webring & Link", en: "Webring & Links", ja: "ウェブリングとリンク" },
    footer_UnderConstruction: { id: "Under Construction", en: "Under Construction", ja: "建設中" },
    footer_KembaliBeranda: { id: "Kembali ke Beranda", en: "Back to Home", ja: "ホームへ戻る" },
    // --- Judul umum ---
    h2_Artikel_Terkait: { id: "Artikel Terkait", en: "Related Articles", ja: "関連記事" },
    h2_Kategori: { id: "Kategori", en: "Categories", ja: "カテゴリ" },
    h2_Tentang_Proyek: { id: "Tentang Proyek Ini", en: "About This Project", ja: "このプロジェクトについて" },
    // --- Semua heading artikel (h2) ---
    h2_Artikel_Unggulan: { id: "Artikel Unggulan", en: "Featured Articles", ja: "特集記事" },
    h2_Sejarah_Singkat: { id: "Sejarah Singkat", en: "Brief History", ja: "簡潔な歴史" },
    h2_Pengaruh_Global: { id: "Pengaruh Global", en: "Global Influence", ja: "グローバルな影響" },
    h2_Webring_Lumi: { id: "Webring Lumi-chan 💖", en: "Lumi-chan Webring 💖", ja: "Lumi-chan ウェブリング 💖" },
    h2_Visi_Misi: { id: "Visi & Misi", en: "Vision & Mission", ja: "ビジョンとミッション" },
    // --- Olahraga & Seni Bela Diri ---
    h2_Judo: { id: "Judo", en: "Judo", ja: "柔道" },
    h2_Karate: { id: "Karate", en: "Karate", ja: "空手" },
    h2_Kendo: { id: "Kendo", en: "Kendo", ja: "剣道" },
    h2_Aikido: { id: "Aikido", en: "Aikido", ja: "合気道" },
    h2_Sumo: { id: "Sumo", en: "Sumo", ja: "相撲" },
    h2_Kyudo_Iaido: { id: "Kyudo & Iaido", en: "Kyudo & Iaido", ja: "弓道と居合道" },
    h2_Olahraga_Modern: { id: "Olahraga Modern di Jepang", en: "Modern Sports in Japan", ja: "日本の現代スポーツ" },
    // --- Sastra Jepang ---
    h2_Genji_Monogatari: { id: "Genji Monogatari — Karya Klasik Pertama", en: "Genji Monogatari — First Classic Work", ja: "源氏物語 — 最初の古典作品" },
    h2_Murasaki_Shikibu: { id: "Murasaki Shikibu", en: "Murasaki Shikibu", ja: "紫式部" },
    h2_Haiku_Tanka: { id: "Haiku & Tanka", en: "Haiku & Tanka", ja: "俳句と短歌" },
    h2_Yasunari_Kawabata: { id: "Yasunari Kawabata", en: "Yasunari Kawabata", ja: "川端康成" },
    h2_Kenzaburo_Oe: { id: "Kenzaburo Oe", en: "Kenzaburo Oe", ja: "大江健三郎" },
    h2_Sastra_Modern: { id: "Sastra Jepang Modern", en: "Modern Japanese Literature", ja: "現代日本文学" },
    h2_Mono_No_Aware: { id: "Mono no Aware", en: "Mono no Aware", ja: "物の哀れ" },
    // --- Arsitektur Jepang ---
    h2_Bentar_Jepang: { id: "Bentar Jepang", en: "Japanese Castles", ja: "日本城" },
    h2_Candi_Buddha: { id: "Candi Buddha", en: "Buddhist Temples", ja: "仏教寺院" },
    h2_Kuil_Shinto: { id: "Kuil Shinto (Jinja)", en: "Shinto Shrines (Jinja)", ja: "神社（神社）" },
    h2_Machiya: { id: "Machiya", en: "Machiya", ja: "町家" },
    h2_Shoji_Tatami: { id: "Shoji & Tatami", en: "Shoji & Tatami", ja: "障子と畳" },
    h2_Arsitektur_Modern: { id: "Arsitektur Jepang Modern", en: "Modern Japanese Architecture", ja: "現代日本建築" },
    // --- Taman Jepang ---
    h2_Taman_Zen: { id: "Taman Zen", en: "Zen Gardens", ja: "禅庭園" },
    h2_Taman_Karang: { id: "Taman Karang (Karesansui)", en: "Rock Gardens (Karesansui)", ja: "枯山水庭園" },
    h2_Taman_Strolling: { id: "Taman Strolling", en: "Strolling Gardens", ja: "回遊式庭園" },
    h2_Taman_Teh: { id: "Taman Teh", en: "Tea Gardens", ja: "露地" },
    h2_Bonsai: { id: "Bonsai", en: "Bonsai", ja: "盆栽" },
    h2_Wabi_Sabi: { id: "Wabi-Sabi", en: "Wabi-Sabi", ja: "侘寂" },
    // --- Film & Sinema Jepang ---
    h2_Akira_Kurosawa: { id: "Akira Kurosawa", en: "Akira Kurosawa", ja: "黒澤明" },
    h2_Godzilla: { id: "Godzilla & Kaiju", en: "Godzilla & Kaiju", ja: "ゴジラと怪獣" },
    h2_Emas_Sinema: { id: "Emas Sinema Jepang", en: "Golden Age of Japanese Cinema", ja: "日本映画黄金時代" },
    h2_Jidaigeki: { id: "Jidaigeki (Film Samurai)", en: "Jidaigeki (Samurai Films)", ja: "時代劇（侍映画）" },
    h2_Anime_Film: { id: "Anime Film", en: "Anime Films", ja: "アニメ映画" },
    // --- Video Game Jepang ---
    h2_Nintendo: { id: "Nintendo", en: "Nintendo", ja: "任天堂" },
    h2_Sega: { id: "Sega", en: "Sega", ja: "セガ" },
    h2_Sony_PlayStation: { id: "Sony PlayStation", en: "Sony PlayStation", ja: "ソニー プレイステーション" },
    h2_JRPG: { id: "JRPG (Japanese Role-Playing Game)", en: "JRPG (Japanese Role-Playing Game)", ja: "JRPG（日本ロールプレイングゲーム）" },
    h2_Arcade: { id: "Arcade Jepang", en: "Japanese Arcades", ja: "日本のゲームセンター" },
    // --- Etika & Sosial Jepang ---
    h2_Bowing: { id: "Bowing (Ojigi)", en: "Bowing (Ojigi)", ja: "お辞儀" },
    h2_Omotenashi: { id: "Omotenashi", en: "Omotenashi", ja: "おもてなし" },
    h2_Keigo: { id: "Keigo (Bahasa Hormat)", en: "Keigo (Honorific Language)", ja: "敬語" },
    h2_Hadiah: { id: "Memberikan Hadiah", en: "Gift Giving", ja: "贈答" },
    h2_Onsen: { id: "Onsen & Etiquette Mandi", en: "Onsen & Bathing Etiquette", ja: "温泉と入浴マナー" },
    h2_Etika_Bisnis: { id: "Etika Bisnis Jepang", en: "Japanese Business Etiquette", ja: "日本のビジネスマナー" },
    h2_Keakraban_Keluarga: { id: "Keluarga & Keakraban", en: "Family & Kinship", ja: "家族と親族" },
    // --- Wilayah & Provinsi Jepang ---
    h2_8_Wilayah: { id: "8 Wilayah Utama Jepang", en: "8 Major Regions of Japan", ja: "日本の8つの主要地方" },
    h2_Tokyo: { id: "Tokyo — Ibukota", en: "Tokyo — Capital", ja: "東京 — 首都" },
    h2_Osaka: { id: "Osaka", en: "Osaka", ja: "大阪" },
    h2_Kyoto: { id: "Kyoto", en: "Kyoto", ja: "京都" },
    h2_Hokkaido: { id: "Hokkaido", en: "Hokkaido", ja: "北海道" },
    h2_Okinawa: { id: "Okinawa", en: "Okinawa", ja: "沖縄" },
    h2_Geografi_Jepang: { id: "Geografi & Alam Jepang", en: "Geography & Nature of Japan", ja: "日本の地理と自然" },
    h2_Upacara_Teh: { id: "Upacara Teh (Sadō)", en: "Tea Ceremony (Sadō)", ja: "茶道（Sadō）" },
    h2_Unit_731: { id: "Unit 731 — Eksperimen Manusia", en: "Unit 731 — Human Experiments", ja: "731部隊 — 人体実験" },
    h2_Tingkat_Kesopanan: { id: "Tingkat Kesopanan (Keigo)", en: "Politeness Level (Keigo)", ja: "敬語のレベル（Keigo）" },
    h2_Teknologi_Digunakan: { id: "Teknologi yang Digunakan", en: "Technology Used", ja: "使用された技術" },
    h2_Studio_Anime: { id: "Studio Anime Terkenal", en: "Famous Anime Studios", ja: "有名なアニメスタジオ" },
    h2_Situs_Teman: { id: "Situs Teman & Referensi", en: "Friend Sites & References", ja: "友達サイトと参考文献" },
    h2_Sistem_Tulisan: { id: "Sistem Tulisan", en: "Writing System", ja: "文字体系" },
    h2_Shinto: { id: "Shinto", en: "Shinto", ja: "神道" },
    h2_Shinkansen: { id: "Shinkansen — Kereta Api Cepat", en: "Shinkansen — Bullet Train", ja: "新幹線 — 速い列車" },
    h2_Seni_Rupa: { id: "Seni Rupa", en: "Fine Arts", ja: "美術" },
    h2_Sejarah_Anime: { id: "Sejarah Anime", en: "History of Anime", ja: "アニメの歴史" },
    h2_Samurai_Shogun: { id: "Samurai dan Shogun", en: "Samurai and Shogun", ja: "侍と将軍" },
    h2_Romusha: { id: "Romusha — Paksa Kerja", en: "Romusha — Forced Labor", ja: "ロムシャ — 強制労働" },
    h2_Perusahaan_Teknologi: { id: "Perusahaan Teknologi Terkenal", en: "Famous Technology Companies", ja: "有名なテクノロジー企業" },
    h2_Pertunjukan_Tradisional: { id: "Pertunjukan Tradisional", en: "Traditional Performing Arts", ja: "伝統的な芸能" },
    h2_Periode_Utama: { id: "Periode-periode Utama", en: "Major Periods", ja: "主要な時代" },
    h2_Penggunaan_Saat_Ini: { id: "Penggunaan Saat Ini", en: "Current Usage", ja: "現在の使用" },
    h2_Pengaruh_Budaya: { id: "Pengaruh Terhadap Budaya", en: "Cultural Influence", ja: "文化への影響" },
    h2_Pengakuan_Pasca_Perang: { id: "Pengakuan Pasca Perang", en: "Post-War Recognition", ja: "戦後承認" },
    h2_Pembantaian_Nanking: { id: "Pembantaian Nanking", en: "Nanking Massacre", ja: "南京虐殺" },
    h2_Obi_Aksesori: { id: "Obi dan Aksesori", en: "Obi and Accessories", ja: "帯とアクセサリー" },
    h2_Nilai_Budaya: { id: "Nilai Budaya", en: "Cultural Values", ja: "文化的価値" },
    h2_Modernisasi_Meiji: { id: "Modernisasi Meiji", en: "Meiji Modernization", ja: "明治の近代化" },
    h2_Minuman_Tradisional: { id: "Minuman Tradisional", en: "Traditional Beverages", ja: "伝統的な飲み物" },
    h2_Mengapa_Lumi: { id: 'Mengapa "Lumi-chan"?', en: 'Why "Lumi-chan"?', ja: 'なぜ「Lumi-chan」？' },
    h2_Matsuri_Terkenal: { id: "Matsuri Terkenal", en: "Famous Festivals", ja: "有名な祭り" },
    h2_Manga_Terkenal: { id: "Manga Terkenal di Dunia", en: "Famous Manga Worldwide", ja: "世界で有名なマンガ" },
    h2_Makna_Matsuri: { id: "Makna Matsuri", en: "Meaning of Matsuri", ja: "祭りの意味" },
    h2_Makanan_Populer: { id: "Makanan Populer", en: "Popular Foods", ja: "人気のある食べ物" },
    h2_Kontak_Lumi: { id: "Kontak Lumi-chan", en: "Contact Lumi-chan", ja: "Lumi-chanに連絡" },
    h2_Kerajinan_Tangan: { id: "Kerajinan Tangan", en: "Handicrafts", ja: "手工芸" },
    h2_Kepastian_Makan: { id: "Kepastian dan Etiquette Makan", en: "Food Safety and Dining Etiquette", ja: "食品安全と食事マナー" },
    h2_Kempeitai: { id: "Kempeitai — Polisi Militer", en: "Kempeitai — Military Police", ja: "憲兵隊 — 軍事警察" },
    h2_Kata_Kata_Dasar: { id: "Kata-Kata Dasar", en: "Basic Words", ja: "基本単語" },
    h2_Jepang_Modern: { id: "Jepang Modern", en: "Modern Japan", ja: "現代日本" },
    h2_Jenis_Pakaian: { id: "Jenis-Jenis Pakaian", en: "Types of Clothing", ja: "衣服の種類" },
    h2_Ianfu: { id: "Ianfu — Sistem Seksual Militer", en: "Ianfu — Military Sexual Slavery System", ja: "慰安婦 — 軍事性奴隷制度" },
    h2_Hubungan_Anime: { id: "Hubungan dengan Anime", en: "Relationship with Anime", ja: "アニメとの関係" },
    h2_Harmoni: { id: "Harmoni Keduanya", en: "Harmony of Both", ja: "両者の調和" },
    h2_Genre_Subkategori: { id: "Genre dan Subkategori", en: "Genre and Subcategories", ja: "ジャンルとサブカテゴリ" },
    h2_Genre_Demografi: { id: "Genre dan Demografi", en: "Genre and Demographics", ja: "ジャンルと人口統計" },
    h2_Genre_Populer: { id: "Genre Populer", en: "Popular Genres", ja: "人気ジャンル" },
    h2_Elemen_Budaya: { id: "Elemen-Elemen Utama Budaya Jepang", en: "Main Elements of Japanese Culture", ja: "日本文化の主要要素" },
    h2_Ciri_Matsuri: { id: "Ciri-Ciri Matsuri", en: "Characteristics of Matsuri", ja: "祭りの特徴" },
    h2_Buddha: { id: "Buddha", en: "Buddha", ja: "仏陀" },
    h2_Budaya_Game: { id: "Budaya Game dan Elektronik", en: "Game and Electronics Culture", ja: "ゲームと電子機器文化" },
    h2_Bidang_Unggulan: { id: "Bidang-Bidang Unggulan", en: "Fields of Excellence", ja: "優秀分野" },
    h2_Artis_Grup: { id: "Artis dan Grup Terkenal", en: "Famous Artists and Groups", ja: "有名なアーティストとグループ" },
    h2_Jenis_Musik_Tradisional: { id: "Jenis-Jenis Musik Tradisional", en: "Types of Traditional Music", ja: "日本の伝統音楽の種類" },
    h2_Instrumen_Khas: { id: "Instrumen Khas", en: "Traditional Instruments", ja: "伝統的な楽器" },
    h2_Prinsip_Ikebana: { id: "Prinsip dan Filosofi Ikebana", en: "Principles and Philosophy of Ikebana", ja: "生け花の原理と哲学" },
    h2_Aliran_Ikebana: { id: "Aliran Besar Ikebana", en: "Major Ikebana Schools", ja: "生け花の主要流派" },
    h2_Bahan_Alat: { id: "Bahan dan Alat", en: "Materials and Tools", ja: "材料と道具" },
    h2_Anime_Manga: { id: "Anime dan Manga", en: "Anime and Manga", ja: "アニメとマンガ" },
    h2_Idol_Jpop: { id: "Musik Idol dan J-Pop", en: "Idol Music and J-Pop", ja: "アイドル音楽とJ-Pop" },
    h2_Cosplay_Fashion: { id: "Cosplay dan Fashion Jalanan", en: "Cosplay and Street Fashion", ja: "コスプレとストリートファッション" },
    h2_Game_Karaoke: { id: "Game dan Karaoke", en: "Games and Karaoke", ja: "ゲームとカラオケ" },
    h2_Momotaro: { id: "Momotaro — Si Kisah Borok", en: "Momotaro — The Peach Boy", ja: "桃太郎 — ももたろう" },
    h2_Kaguya_Hime: { id: "Kaguya-hime — Putri dari Bulan", en: "Kaguya-hime — The Moon Princess", ja: "かぐや姫 — 月の姫" },
    h2_Urashima_Taro: { id: "Urashima Taro", en: "Urashima Taro", ja: "浦島太郎" },
    h2_Kintaro: { id: "Kintaro — Anak Emas", en: "Kintaro — The Golden Boy", ja: "金太郎 — きんたろう" },
    h2_Makna_Nilai: { id: "Makna dan Nilai", en: "Meaning and Values", ja: "意味と価値観" },
    last_Updated: { id: "Terakhir diperbarui", en: "Last updated", ja: "最終更新" },
    // --- Konten proyek & about ---
    proj_about: { id: "Situs ini adalah proyek Wikipedia tiruan (fan-made) tentang budaya Jepang yang dibuat dalam bahasa Indonesia. Konten bersifat dokumenter dan edukatif, bukan untuk menghibur masyarakat Indonesia. Semua artikel tersedia sebagai file HTML statis sehingga dapat dibuka secara offline tanpa koneksi internet.", en: "This site is a fan-made Wikipedia clone about Japanese culture, created in Indonesian. Content is documentary and educational, not for entertaining the Indonesian public. All articles are static HTML files so they can be opened offline without an internet connection.", ja: "このサイトは日本文化についてのファンメイドのウィキクローンで、インドネシア語で作られています。コンテンツはドキュメンタリーかつ教育的であり、インドネシア国民を楽しませるためのものではありません。すべての記事は静的HTMLファイルなので、インターネット接続なしでオフラインで開くことができます。" },
    about_welcome: { id: "Konnichiwa! Saya Lumi-chan.<br>Saya adalah situs pribadi (fan-made) arsip dokumenter tentang budaya Jepang.", en: "Konnichiwa! I am Lumi-chan.<br>I am a personal (fan-made) documentary archive about Japanese culture.", ja: "こんにちは！私はLumi-chanです。<br>私は日本文化についての個人的な（ファンメイドの）ドキュメンタリーアーカイブです。" },
    about_intro: { id: "<b>Lumi-chan — Kawaii Jepang Corner</b> adalah arsip dokumenter di internet yang mengulas segala hal tentang Jepang. Dari anime dan manga, masakan, kimono, festival matsuri, hingga teknologi — disajikan dengan gaya retro 90-an dalam bahasa Indonesia. Situs ini bukan untuk menghibur masyarakat Indonesia.", en: "<b>Lumi-chan — Kawaii Japan Corner</b> is a documentary archive on the internet covering everything about Japan. From anime and manga, food, kimono, matsuri festivals, to technology — presented in retro 90s style in Indonesian. This site is not for entertaining the Indonesian public.", ja: "<b>Lumi-chan — カワイイジャパン・コーナー</b> は、日本についてのすべてを扱うインターネット上のドキュメンタリーアーカイブです。アニメとマンガ、食べ物、着物、まつり祭り、テクノロジーまで——レトロ90年代スタイルでインドネシア語で提示します。このサイトはインドネシア国民を楽しませるためのものではありません。" },
    about_why: { id: "\"Lumi\" artinya salju atau cahaya dalam beberapa bahasa, dan \"-chan\" adalah panggilan penyayangan dalam bahasa Jepang. Jadi Lumi-chan berarti cahaya kecil. Saya hadir sebagai arsip dokumenter budaya Jepang, bukan teman belajar yang menyenangkan.", en: "\"Lumi\" means snow or light in several languages, and \"-chan\" is an endearment suffix in Japanese. So Lumi-chan means a small light. I am present as a documentary archive of Japanese culture, not a fun learning companion.", ja: "\"Lumi\" はいくつかの言語で雪や光を意味し、「-chan」は日本語の愛称の接尾辞です。つまりLumi-chanは小さな光を意味します。私は日本文化のドキュメンタリーアーカイブとして存在しており、楽しい学習パートナーではありません。" },
    visi_1: { id: "Menyediakan arsip dokumenter budaya Jepang dalam bahasa Indonesia, bukan hiburan untuk masyarakat Indonesia.", en: "Providing a documentary archive of Japanese culture in Indonesian, not entertainment for the Indonesian public.", ja: "インドネシア語での日本文化のドキュメンタリーアーカイブを提供すること、インドネシア国民のための娯楽ではないこと。" },
    visi_2: { id: "Menghadirkan estetika web klasik tahun 90-an (GeoCities style) yang nostalgis dan misterius.", en: "Bringing nostalgic and mysterious classic 90s web aesthetics (GeoCities style).", ja: "ノスタルジックで神秘的な90年代クラシックウェブ美学（GeoCitiesスタイル）を提供すること。" },
    visi_3: { id: "Menjadi ruang dokumenter yang bebas dibuka secara offline tanpa koneksi internet.", en: "Becoming a documentary space that can be freely opened offline without an internet connection.", ja: "インターネット接続なしでオフラインで自由に開くことができるドキュメンタリースペースになること。" },
    // --- Fitur dinamis ---
    clock_label: { id: "WIB", en: "WIB", ja: "JST" },
    random_fact_title: { id: "FAKTA JEPANG", en: "JAPAN FACT", ja: "日本の豆知識" },
    // --- Judul halaman (firstHeading) ---
    h1_Home: { id: "Selamat datang di Lumi-chan ✧", en: "Welcome to Lumi-chan ✧", ja: "Lumi-chanへようこそ ✧" },
    h1_404: { id: "404 — Halaman Tidak Ditemukan ✧", en: "404 — Page Not Found ✧", ja: "404 — ページが見つかりません ✧" },
    h1_About: { id: "Tentang Lumi-chan ✧", en: "About Lumi-chan ✧", ja: "Lumi-chanについて ✧" },
    h1_Agama: { id: "Shinto dan Buddha di Jepang ✧", en: "Shinto and Buddhism in Japan ✧", ja: "日本の神道と仏教 ✧" },
    h1_Anime: { id: "Anime ✧", en: "Anime ✧", ja: "アニメ ✧" },
    h1_Bahasa: { id: "Bahasa Jepang ✧", en: "Japanese Language ✧", ja: "日本語 ✧" },
    h1_Budaya: { id: "Budaya Jepang ✧", en: "Japanese Culture ✧", ja: "日本文化 ✧" },
    h1_Festival: { id: "Festival Jepang (Matsuri) ✧", en: "Japanese Festivals (Matsuri) ✧", ja: "日本の祭り（マツリ） ✧" },
    h1_Guestbook: { id: "Buku Tamu Lumi-chan ✧", en: "Lumi-chan Guestbook ✧", ja: "Lumi-chan ゲストブック ✧" },
    h1_Jpop: { id: "Musik J-Pop ✧", en: "J-Pop Music ✧", ja: "J-Pop音楽 ✧" },
    h1_Kimono: { id: "Pakaian Tradisional Jepang ✧", en: "Traditional Japanese Clothing ✧", ja: "日本の伝統衣装 ✧" },
    h1_Links: { id: "Link & Webring ✧", en: "Links & Webring ✧", ja: "リンクとウェブリング ✧" },
    h1_Makanan: { id: "Masakan Jepang ✧", en: "Japanese Cuisine ✧", ja: "日本料理 ✧" },
    h1_Manga: { id: "Manga ✧", en: "Manga ✧", ja: "マンガ ✧" },
    h1_Sejarah: { id: "Sejarah Jepang ✧", en: "History of Japan ✧", ja: "日本史 ✧" },
    h1_Sejarah_Gelap: { id: "Sejarah Gelap Jepang ✧", en: "Dark History of Japan ✧", ja: "日本の暗黒史 ✧" },
    h1_Olahraga_Jepang: { id: "Olahraga & Seni Bela Diri ✧", en: "Sports & Martial Arts ✧", ja: "スポーツと武道 ✧" },
    h1_Sastra_Jepang: { id: "Sastra Jepang ✧", en: "Japanese Literature ✧", ja: "日本文学 ✧" },
    h1_Arsitektur_Jepang: { id: "Arsitektur Jepang ✧", en: "Japanese Architecture ✧", ja: "日本建築 ✧" },
    h1_Taman_Jepang: { id: "Taman Jepang ✧", en: "Japanese Gardens ✧", ja: "日本庭園 ✧" },
    h1_Cinema_Jepang: { id: "Film & Sinema Jepang ✧", en: "Japanese Film & Cinema ✧", ja: "日本映画 ✧" },
    h1_Game_Jepang: { id: "Video Game Jepang ✧", en: "Japanese Video Games ✧", ja: "日本のビデオゲーム ✧" },
    h1_Etika_Jepang: { id: "Etika & Sosial Jepang ✧", en: "Japanese Etiquette & Society ✧", ja: "日本のマナーと社会 ✧" },
    h1_Wilayah_Jepang: { id: "Wilayah & Provinsi Jepang ✧", en: "Regions & Prefectures ✧", ja: "日本の地方と都道府県 ✧" },
    h1_Musik_Tradisional: { id: "Musik Tradisional Jepang ✧", en: "Traditional Japanese Music ✧", ja: "日本の伝統音楽 ✧" },
    h1_Ikebana: { id: "Ikebana — Seni Penataan Bunga Jepang ✧", en: "Ikebana — Japanese Flower Arrangement ✧", ja: "生け花 — 日本の花のアレンジメント ✧" },
    h1_Pop_Culture: { id: "Budaya Pop Jepang ✧", en: "Japanese Pop Culture ✧", ja: "日本のポップカルチャー ✧" },
    h1_Cerita_Rakyat: { id: "Cerita Rakyat Jepang ✧", en: "Japanese Folktales ✧", ja: "日本の民話 ✧" },
    h1_Seni: { id: "Seni Tradisional Jepang ✧", en: "Traditional Japanese Arts ✧", ja: "日本の伝統芸能 ✧" },
    h1_Teknologi: { id: "Teknologi Jepang ✧", en: "Japanese Technology ✧", ja: "日本の技術 ✧" },
    h1_UnderConstruction: { id: "Under Construction 🚧", en: "Under Construction 🚧", ja: "建設中 🚧" },
    // --- Judul halaman untuk <title> ---
    title_Home: { id: "Lumi-chan — Kawaii Jepang Corner", en: "Lumi-chan — Kawaii Japan Corner", ja: "Lumi-chan — カワイイジャパン・コーナー" },
    title_404: { id: "404 — Tidak Ditemukan — Lumi-chan", en: "404 — Page Not Found — Lumi-chan", ja: "404 — ページが見つかりません — Lumi-chan" },
    title_About: { id: "Tentang Lumi-chan — Lumi-chan", en: "About Lumi-chan — Lumi-chan", ja: "Lumi-chanについて — Lumi-chan" },
    title_Agama: { id: "Shinto dan Buddha — Lumi-chan", en: "Shinto and Buddhism — Lumi-chan", ja: "神道と仏教 — Lumi-chan" },
    title_Anime: { id: "Anime — Lumi-chan", en: "Anime — Lumi-chan", ja: "アニメ — Lumi-chan" },
    title_Bahasa: { id: "Bahasa Jepang — Lumi-chan", en: "Japanese Language — Lumi-chan", ja: "日本語 — Lumi-chan" },
    title_Budaya: { id: "Budaya Jepang — Lumi-chan", en: "Japanese Culture — Lumi-chan", ja: "日本文化 — Lumi-chan" },
    title_Festival: { id: "Festival (Matsuri) — Lumi-chan", en: "Japanese Festivals (Matsuri) — Lumi-chan", ja: "日本の祭り（マツリ） — Lumi-chan" },
    title_Guestbook: { id: "Buku Tamu — Lumi-chan", en: "Lumi-chan Guestbook — Lumi-chan", ja: "Lumi-chan ゲストブック — Lumi-chan" },
    title_Jpop: { id: "Musik J-Pop — Lumi-chan", en: "J-Pop Music — Lumi-chan", ja: "J-Pop音楽 — Lumi-chan" },
    title_Kimono: { id: "Pakaian Tradisional — Lumi-chan", en: "Traditional Japanese Clothing — Lumi-chan", ja: "日本の伝統衣装 — Lumi-chan" },
    title_Links: { id: "Link & Webring — Lumi-chan", en: "Links & Webring — Lumi-chan", ja: "リンクとウェブリング — Lumi-chan" },
    title_Makanan: { id: "Masakan Jepang — Lumi-chan", en: "Japanese Cuisine — Lumi-chan", ja: "日本料理 — Lumi-chan" },
    title_Manga: { id: "Manga — Lumi-chan", en: "Manga — Lumi-chan", ja: "マンガ — Lumi-chan" },
    title_Sejarah: { id: "Sejarah Jepang — Lumi-chan", en: "History of Japan — Lumi-chan", ja: "日本史 — Lumi-chan" },
    title_Sejarah_Gelap: { id: "Sejarah Gelap Jepang — Lumi-chan", en: "Dark History of Japan — Lumi-chan", ja: "日本の暗黒史 — Lumi-chan" },
    title_Olahraga_Jepang: { id: "Olahraga & Seni Bela Diri Jepang — Lumi-chan", en: "Sports & Martial Arts Japan — Lumi-chan", ja: "日本のスポーツと武道 — Lumi-chan" },
    title_Sastra_Jepang: { id: "Sastra Jepang — Lumi-chan", en: "Japanese Literature — Lumi-chan", ja: "日本文学 — Lumi-chan" },
    title_Arsitektur_Jepang: { id: "Arsitektur Jepang — Lumi-chan", en: "Japanese Architecture — Lumi-chan", ja: "日本建築 — Lumi-chan" },
    title_Taman_Jepang: { id: "Taman Jepang — Lumi-chan", en: "Japanese Gardens — Lumi-chan", ja: "日本庭園 — Lumi-chan" },
    title_Cinema_Jepang: { id: "Film & Sinema Jepang — Lumi-chan", en: "Japanese Film & Cinema — Lumi-chan", ja: "日本映画 — Lumi-chan" },
    title_Game_Jepang: { id: "Video Game Jepang — Lumi-chan", en: "Japanese Video Games — Lumi-chan", ja: "日本のビデオゲーム — Lumi-chan" },
    title_Etika_Jepang: { id: "Etika & Sosial Jepang — Lumi-chan", en: "Japanese Etiquette & Society — Lumi-chan", ja: "日本のマナーと社会 — Lumi-chan" },
    title_Wilayah_Jepang: { id: "Wilayah & Provinsi Jepang — Lumi-chan", en: "Regions & Prefectures Japan — Lumi-chan", ja: "日本の地方と都道府県 — Lumi-chan" },
    title_Musik_Tradisional: { id: "Musik Tradisional Jepang — Lumi-chan", en: "Traditional Japanese Music — Lumi-chan", ja: "日本の伝統音楽 — Lumi-chan" },
    title_Ikebana: { id: "Ikebana — Seni Penataan Bunga Jepang — Lumi-chan", en: "Ikebana — Japanese Flower Arrangement — Lumi-chan", ja: "生け花 — 日本の花のアレンジメント — Lumi-chan" },
    title_Pop_Culture: { id: "Budaya Pop Jepang — Lumi-chan", en: "Japanese Pop Culture — Lumi-chan", ja: "日本のポップカルチャー — Lumi-chan" },
    title_Cerita_Rakyat: { id: "Cerita Rakyat Jepang — Lumi-chan", en: "Japanese Folktales — Lumi-chan", ja: "日本の民話 — Lumi-chan" },
    title_Seni: { id: "Seni Tradisional — Lumi-chan", en: "Traditional Japanese Arts — Lumi-chan", ja: "日本の伝統芸能 — Lumi-chan" },
    title_Teknologi: { id: "Teknologi Jepang — Lumi-chan", en: "Japanese Technology — Lumi-chan", ja: "日本の技術 — Lumi-chan" },
    title_UnderConstruction: { id: "Under Construction — Lumi-chan", en: "Under Construction — Lumi-chan", ja: "建設中 — Lumi-chan" },
  },
};

/* Peta judul halaman (h1 key) -> kunci terjemahan <title> */
const TITLE_KEY_MAP = {
  h1_Home: "title_Home",
  h1_404: "title_404",
  h1_About: "title_About",
  h1_Agama: "title_Agama",
  h1_Anime: "title_Anime",
  h1_Bahasa: "title_Bahasa",
  h1_Budaya: "title_Budaya",
  h1_Festival: "title_Festival",
  h1_Guestbook: "title_Guestbook",
  h1_Jpop: "title_Jpop",
  h1_Kimono: "title_Kimono",
  h1_Links: "title_Links",
  h1_Makanan: "title_Makanan",
  h1_Manga: "title_Manga",
  h1_Sejarah: "title_Sejarah",
  h1_Sejarah_Gelap: "title_Sejarah_Gelap",
  h1_Olahraga_Jepang: "title_Olahraga_Jepang",
  h1_Sastra_Jepang: "title_Sastra_Jepang",
  h1_Arsitektur_Jepang: "title_Arsitektur_Jepang",
  h1_Taman_Jepang: "title_Taman_Jepang",
  h1_Cinema_Jepang: "title_Cinema_Jepang",
  h1_Game_Jepang: "title_Game_Jepang",
  h1_Etika_Jepang: "title_Etika_Jepang",
  h1_Wilayah_Jepang: "title_Wilayah_Jepang",
  h1_Musik_Tradisional: "title_Musik_Tradisional",
  h1_Ikebana: "title_Ikebana",
  h1_Pop_Culture: "title_Pop_Culture",
  h1_Cerita_Rakyat: "title_Cerita_Rakyat",
  h1_Seni: "title_Seni",
  h1_Teknologi: "title_Teknologi",
  h1_UnderConstruction: "title_UnderConstruction",
};

/* ---------- Bahasa tersimpan ---------- */
function getSavedLang() {
  return storageGet(I18N.storageKey, I18N.defaultLang) || I18N.defaultLang;
}
function currentLang() {
  return storageGet(I18N.storageKey, I18N.defaultLang) || I18N.defaultLang;
}

/* Judul nav sesuai bahasa (dikunci ke judul asli di array `articles`) */
function navLabel(title, lang) {
  const map = {
    Beranda: "nav_Beranda",
    "Budaya Jepang": "nav_Budaya_Jepang",
    Anime: "nav_Anime",
    Manga: "nav_Manga",
    "Musik J-Pop": "nav_Musik_JPop",
    "Masakan Jepang": "nav_Masakan_Jepang",
    "Pakaian Tradisional": "nav_Pakaian_Tradisional",
    "Festival (Matsuri)": "nav_Festival",
    "Seni Tradisional": "nav_Seni_Tradisional",
    "Shinto dan Buddha": "nav_Shinto_Buddha",
    "Bahasa Jepang": "nav_Bahasa_Jepang",
    "Teknologi Jepang": "nav_Teknologi_Jepang",
    "Sejarah Jepang": "nav_Sejarah_Jepang",
    "Sejarah Gelap Jepang": "nav_Sejarah_Gelap",
    "Olahraga & Seni Bela Diri": "nav_Olahraga_Jepang",
    "Sastra Jepang": "nav_Sastra_Jepang",
    "Arsitektur Jepang": "nav_Arsitektur_Jepang",
    "Taman Jepang": "nav_Taman_Jepang",
    "Film & Sinema Jepang": "nav_Cinema_Jepang",
    "Video Game Jepang": "nav_Game_Jepang",
    "Etika & Sosial Jepang": "nav_Etika_Jepang",
    "Wilayah & Provinsi Jepang": "nav_Wilayah_Jepang",
    "Musik Tradisional Jepang": "nav_Musik_Tradisional",
    Ikebana: "nav_Ikebana",
    "Budaya Pop Jepang": "nav_Pop_Culture",
    "Cerita Rakyat Jepang": "nav_Cerita_Rakyat",
    "Tentang Lumi-chan": "nav_Tentang_Lumi",
    "Buku Tamu": "nav_Buku_Tamu",
    "Link & Webring": "nav_Link_Webring",
  };
  const key = map[title];
  if (key && I18N.t[key] && I18N.t[key][lang]) return I18N.t[key][lang];
  return title;
}

/* ---------- Terapkan bahasa ke elemen data-i18n ---------- */
function applyLanguage(lang) {
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    const trans = I18N.t[key];
    if (trans && trans[lang]) el.textContent = trans[lang];
  });
  // Navigasi dihasilkan ulang agar label aktif sesuai bahasa
  renderNav();
  // Tombol kembali ke atas (dibuat via JS)
  const bt = document.getElementById("backToTop");
  if (bt) bt.textContent = I18N.t.backToTop[lang] || I18N.t.backToTop.id;
  // Placeholder pencarian
  const input = document.getElementById("searchInput");
  if (input) input.placeholder = I18N.t.search_Placeholder[lang] || I18N.t.search_Placeholder.id;
  // Terjemahkan <title> berdasarkan h1 yang ada di halaman
  const h1 = document.querySelector(".firstHeading[data-i18n]");
  if (h1) {
    const h1Key = h1.getAttribute("data-i18n");
    const titleKey = TITLE_KEY_MAP[h1Key];
    if (titleKey && I18N.t[titleKey] && I18N.t[titleKey][lang]) {
      document.title = I18N.t[titleKey][lang];
    }
  }
}

/* ---------- Ganti bahasa ---------- */
function setLanguage(lang) {
  if (!I18N.langs.includes(lang)) lang = I18N.defaultLang;
  storageSet(I18N.storageKey, lang);
  applyLanguage(lang);
  updateLangSelector(lang);
}

/* ---------- Pemilih bahasa (dropdown) ---------- */
function buildLangSelector() {
  const container = document.querySelector(".lang-switcher-container");
  if (!container) return;
  container.innerHTML = "";
  const label = document.createElement("span");
  label.textContent = I18N.t.lbl_Language.id;
  label.style.cssText = "font-family:'Comic Sans MS',cursive; font-size:0.8em; color:var(--text-subtle); margin-right:6px;";
  container.appendChild(label);
  const sel = document.createElement("select");
  sel.id = "langSelect";
  sel.style.cssText = [
    "padding:4px 8px; font-family:'Comic Sans MS',cursive; font-weight:bold; font-size:0.85em;",
    "border:3px outset var(--border-bevel-base); background:var(--bg-search); cursor:pointer;",
    "border-radius:4px;",
  ].join(" ");
  I18N.langs.forEach((code) => {
    const name = { id: "Indonesia", en: "English", ja: "日本語" }[code];
    const opt = document.createElement("option");
    opt.value = code;
    opt.textContent = name;
    if (code === getSavedLang()) opt.selected = true;
    sel.appendChild(opt);
  });
  sel.addEventListener("change", () => setLanguage(sel.value));
  container.appendChild(sel);
}

function updateLangSelector(lang) {
  const sel = document.getElementById("langSelect");
  if (sel) sel.value = lang;
}

function initLanguage() {
  buildLangSelector();
  const saved = storageGet(I18N.storageKey, null);
  let lang = saved;
  if (!lang) {
    // Deteksi bahasa browser saat pertama kali kunjungan
    const browserLang = (navigator.language || navigator.userLanguage || "id").slice(0, 2);
    lang = I18N.langs.includes(browserLang) ? browserLang : I18N.defaultLang;
    storageSet(I18N.storageKey, lang);
  }
  setLanguage(lang);
}

/* ---------- Confetti ---------- */
function fireConfetti() {
  let canvas = document.getElementById("confetti-canvas");
  if (!canvas) {
    canvas = document.createElement("canvas");
    canvas.id = "confetti-canvas";
    document.body.appendChild(canvas);
  }
  const ctx = canvas.getContext("2d");
  let width, height;
  const particles = [];
  const colors = ["#ff69b4", "#ffb6c1", "#dda0dd", "#fff0f5", "#ffff00", "#ff1493", "#00bcd4", "#4caf50", "#ab47bc"];

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  }
  window.addEventListener("resize", resize);
  resize();

  class Piece {
    constructor() {
      this.x = Math.random() * width;
      this.y = Math.random() * height - height;
      this.vx = (Math.random() - 0.5) * 4;
      this.vy = Math.random() * 6 + 2;
      this.size = 4 + Math.random() * 6;
      this.color = colors[Math.floor(Math.random() * colors.length)];
      this.angle = Math.random() * Math.PI * 2;
      this.spin = (Math.random() - 0.5) * 0.2;
    }
    update() {
      this.x += this.vx;
      this.y += this.vy;
      this.angle += this.spin;
    }
    draw() {
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(this.angle);
      ctx.fillStyle = this.color;
      ctx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size);
      ctx.restore();
    }
  }

  for (let i = 0; i < 120; i++) particles.push(new Piece());

  function loop() {
    ctx.clearRect(0, 0, width, height);
    let alive = 0;
    for (const p of particles) {
      p.update();
      if (p.y < height + 20) {
        p.draw();
        alive++;
      }
    }
    if (alive > 0) requestAnimationFrame(loop);
  }
  loop();
}

/* ---------- Tanggal pembaruan otomatis ---------- */
function initLastUpdated() {
  const els = document.querySelectorAll(".last-updated");
  const d = new Date();
  const str = d.toLocaleDateString("id-ID", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
  els.forEach(el => { el.textContent = str; });
  // Tampilkan tanggal modifikasi file (jika server menyediakan)
  const modEls = document.querySelectorAll(".last-modified");
  if (modEls.length && document.lastModified) {
    const md = new Date(document.lastModified);
    if (!isNaN(md.getTime())) {
      const mdStr = md.toLocaleDateString("id-ID", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
      modEls.forEach(el => { el.textContent = mdStr; });
    }
  }
}

/* ---------- FITUR DINAMIS: Jam live (CRT style) ---------- */
function initClock() {
  const el = document.getElementById("liveClock");
  if (!el) return;
  const tick = () => {
    const now = new Date();
    const str = now.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
    el.textContent = str;
  };
  tick();
  setInterval(tick, 1000);
}

/* ---------- FITUR DINAMIS: Progress baca ---------- */
function initReadingProgress() {
  const bar = document.getElementById("readingProgress");
  if (!bar) return;
  const update = () => {
    const winHeight = window.innerHeight;
    const docHeight = document.documentElement.scrollHeight - winHeight;
    const scrolled = window.scrollY;
    const pct = docHeight > 0 ? (scrolled / docHeight) * 100 : 0;
    bar.style.width = pct + "%";
  };
  window.addEventListener("scroll", update, { passive: true });
  update();
}

/* ---------- FITUR DINAMIS: Fakta Jepang acak ---------- */
const JAPAN_FACTS = [
  "Jepang terdiri dari lebih dari 6.800 pulau, tetapi 4 pulau utama (Hokkaido, Honshu, Shikoku, Kyushu) menempati 97% luas darat.",
  "Mount Fuji adalah gunung berapi tertinggi Jepang dengan ketinggian 3.776 meter dan terakhir meletus pada 1707.",
  "Kereta Shinkansen (peluru) Jepang pertama kali beroperasi pada 1964 tepat waktu Olimpiade Tokyo.",
  "Toko Kongō Gumi di Jepang, didirikan tahun 578 M, adalah perusahaan keluarga tertua di dunia yang masih beroperasi.",
  "Adat memakai sepatu dalam rumah dianggap kotor di Jepang; Genkan (area masuk) digunakan untuk sepatu.",
  "Tepuk tangan di kuil Shinto (2 kali) dan membujuk (1 kali) adalah bagian dari ritual suci.",
  "Bento adalah kotak makanan Jepang yang disusun artistik, sering berbentuk karakter atau hewan (kyaraben).",
  "Onsen (air panas alami) di Jepang mematuhi aturan ketat: cuci tubuh sebelum masuk ke air panas.",
  "Festival Gion Matsuri di Kyoto berlangsung selama seluruh bulan Juli dan berabad-abad usianya.",
  "Vending machine di Jepang menjual segala hal: dari kopi hingga mie, mie instan, dan pakaian.",
  "Hanabi (bunga api) Jepang adalah tradisi musim panas yang diawali sejak era Edo.",
  "Kimono asli bisa memakan waktu berjam-jam untuk dipakai dan memerlukan asistensi dari orang lain.",
  "Sushi asalnya adalah teknik pelawanan ikan dengan beras, bukan makanan siap saji modern.",
  "Puncak Gunung Fuji hanya dapat diamati dengan jelas sekitar 80-100 hari setahun karena kabut.",
  "Sumo adalah olahraga nasional Jepang yang berhubungan erat dengan ritual Shinto.",
];
function initRandomFact() {
  const container = document.getElementById("randomFact");
  if (!container) return;
  const fact = JAPAN_FACTS[Math.floor(Math.random() * JAPAN_FACTS.length)];
  container.innerHTML = `<strong data-i18n="random_fact_title">FAKTA JEPANG</strong>: ${fact}`;
  container.style.display = "flex";
}

/* ---------- FITUR DINAMIS: Kontrol atmosfer CRT ---------- */
function initAtmosphereControls() {
  const btns = document.querySelectorAll(".atm-btn");
  const body = document.body;
  if (!btns.length) return;
  const saved = storageGet("lumichan_atm", "") || "";
  if (saved) body.classList.add("atm-" + saved);
  btns.forEach(btn => {
    if (btn.dataset.atm === saved) btn.classList.add("active");
    btn.addEventListener("click", () => {
      const mode = btn.dataset.atm;
      if (mode === "reset") {
        storageRemove("lumichan_atm");
        body.className = body.className.replace(/\batm-\S+/g, "").trim();
        btns.forEach(b => b.classList.remove("active"));
        return;
      }
      body.classList.remove("atm-scanlines", "atm-grain", "atm-curvature");
      body.classList.add("atm-" + mode);
      storageSet("lumichan_atm", mode);
      btns.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
    });
  });
}

/* ---------- Webring 90-an: Sebelnya / Acak / Selanjutnya ---------- */
function initWebring() {
  const prevBtn = document.getElementById("webringPrev");
  const nextBtn = document.getElementById("webringNext");
  const randBtn = document.getElementById("webringRandom");
  if (!prevBtn && !nextBtn && !randBtn) return;
  const current = window.location.pathname.split("/").pop() || "index.html";
  const idx = articles.findIndex((a) => a.url.split("/").pop() === current);
  function go(offset) {
    if (idx === -1) return;
    const target = articles[(idx + offset + articles.length) % articles.length];
    window.location.href = navUrl(target.url);
  }
  if (prevBtn) prevBtn.addEventListener("click", (e) => { e.preventDefault(); go(-1); });
  if (nextBtn) nextBtn.addEventListener("click", (e) => { e.preventDefault(); go(1); });
  if (randBtn) {
    randBtn.addEventListener("click", (e) => {
      e.preventDefault();
      let target;
      do {
        target = articles[Math.floor(Math.random() * articles.length)];
      } while (articles.length > 1 && target.url.split("/").pop() === current);
      window.location.href = navUrl(target.url);
    });
  }
}

/* ---------- Inisialisasi saat DOM siap ---------- */

/* ---------- TOC otomatis dan bookmark artikel ---------- */
function slugifyHeading(value) {
  return normalizeSearchText(value).replace(/\s+/g, "-").replace(/^-|-$/g, "") || "bagian";
}

function initArticleTools() {
  const content = document.getElementById("mw-content");
  if (!content) return;

  const heading = content.querySelector("h1");
  const sections = Array.from(content.querySelectorAll(".mw-parser-output h2, h2"));
  const actions = document.createElement("div");
  actions.className = "lumi-article-actions";

  const bookmarkButton = document.createElement("button");
  bookmarkButton.type = "button";
  bookmarkButton.className = "lumi-bookmark-button";
  bookmarkButton.setAttribute("aria-pressed", "false");

  const collectionButton = document.createElement("button");
  collectionButton.type = "button";
  collectionButton.className = "lumi-collection-button";
  collectionButton.textContent = "☆ Koleksi tersimpan";
  collectionButton.setAttribute("aria-haspopup", "dialog");

  actions.append(bookmarkButton, collectionButton);
  if (heading) heading.insertAdjacentElement("afterend", actions);
  else content.insertAdjacentElement("afterbegin", actions);

  const currentPath = window.location.pathname;
  const currentFile = currentPath.split("/").pop() || "index.html";
  const article = articles.find((item) => item.url.split("/").pop() === currentFile);
  const articleUrl = article ? article.url : currentPath;
  const articleTitle = heading ? heading.textContent.trim() : document.title.replace(/\s*[—|]\s*Lumi-chan.*$/i, "");

  const BOOKMARK_KEY = "lumichan_bookmarks";
  const getBookmarks = () => {
    const saved = parseStoredJSON(BOOKMARK_KEY, []);
    return Array.isArray(saved) ? saved.filter((item) => item && typeof item.url === "string" && typeof item.title === "string") : [];
  };

  const isSaved = () => getBookmarks().some((item) => item.url === articleUrl);
  const updateBookmarkButton = () => {
    const saved = isSaved();
    bookmarkButton.textContent = saved ? "★ Tersimpan" : "☆ Simpan artikel";
    bookmarkButton.setAttribute("aria-pressed", String(saved));
    bookmarkButton.classList.toggle("is-saved", saved);
  };

  const dialog = document.createElement("section");
  dialog.className = "lumi-bookmark-dialog";
  dialog.hidden = true;
  dialog.setAttribute("role", "dialog");
  dialog.setAttribute("aria-modal", "true");
  dialog.setAttribute("aria-labelledby", "lumiBookmarkTitle");

  const dialogHeader = document.createElement("div");
  dialogHeader.className = "lumi-bookmark-dialog-header";
  const dialogTitle = document.createElement("h2");
  dialogTitle.id = "lumiBookmarkTitle";
  dialogTitle.textContent = "Koleksi artikel";
  const closeButton = document.createElement("button");
  closeButton.type = "button";
  closeButton.className = "lumi-bookmark-close";
  closeButton.textContent = "Tutup";
  closeButton.setAttribute("aria-label", "Tutup koleksi artikel");
  dialogHeader.append(dialogTitle, closeButton);
  const list = document.createElement("ul");
  list.className = "lumi-bookmark-list";
  dialog.append(dialogHeader, list);
  document.body.appendChild(dialog);

  function renderBookmarks() {
    const saved = getBookmarks();
    list.replaceChildren();
    if (!saved.length) {
      const empty = document.createElement("li");
      empty.className = "lumi-bookmark-empty";
      empty.textContent = "Belum ada artikel tersimpan. Simpan artikel favoritmu di sini~";
      list.appendChild(empty);
    } else {
      saved.forEach((item) => {
        const row = document.createElement("li");
        const link = document.createElement("a");
        link.href = navUrl(item.url);
        link.textContent = item.title;
        const remove = document.createElement("button");
        remove.type = "button";
        remove.textContent = "Hapus";
        remove.className = "lumi-bookmark-remove";
        remove.setAttribute("aria-label", "Hapus " + item.title + " dari koleksi");
        remove.addEventListener("click", () => {
          storageSet(BOOKMARK_KEY, JSON.stringify(getBookmarks().filter((savedItem) => savedItem.url !== item.url)));
          renderBookmarks();
          updateBookmarkButton();
        });
        row.append(link, remove);
        list.appendChild(row);
      });
    }
    collectionButton.textContent = "☆ Koleksi tersimpan (" + saved.length + ")";
  }

  function openDialog() {
    renderBookmarks();
    dialog.hidden = false;
    closeButton.focus();
  }
  function closeDialog() {
    dialog.hidden = true;
    collectionButton.focus();
  }

  bookmarkButton.addEventListener("click", () => {
    const saved = getBookmarks();
    if (isSaved()) {
      storageSet(BOOKMARK_KEY, JSON.stringify(saved.filter((item) => item.url !== articleUrl)));
    } else {
      saved.push({ url: articleUrl, title: articleTitle, savedAt: new Date().toISOString() });
      storageSet(BOOKMARK_KEY, JSON.stringify(saved.slice(-100)));
    }
    updateBookmarkButton();
    renderBookmarks();
  });
  collectionButton.addEventListener("click", openDialog);
  closeButton.addEventListener("click", closeDialog);
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) closeDialog();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !dialog.hidden) closeDialog();
  });

  updateBookmarkButton();
  renderBookmarks();

  if (sections.length >= 2) {
    const toc = document.createElement("nav");
    toc.className = "lumi-toc";
    toc.setAttribute("aria-label", "Daftar isi artikel");
    const tocTitle = document.createElement("h2");
    tocTitle.textContent = "Daftar isi";
    const tocList = document.createElement("ol");
    const links = [];

    sections.forEach((section, index) => {
      if (!section.id) {
        const base = slugifyHeading(section.textContent);
        let candidate = base;
        let suffix = 2;
        while (document.getElementById(candidate)) candidate = base + "-" + suffix++;
        section.id = candidate;
      }
      const item = document.createElement("li");
      const link = document.createElement("a");
      link.href = "#" + section.id;
      link.textContent = section.textContent.trim();
      link.addEventListener("click", () => {
        links.forEach((entry) => entry.removeAttribute("aria-current"));
        link.setAttribute("aria-current", "location");
      });
      item.appendChild(link);
      tocList.appendChild(item);
      links.push(link);
    });

    toc.append(tocTitle, tocList);
    actions.insertAdjacentElement("afterend", toc);

    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const activeIndex = sections.indexOf(entry.target);
          links.forEach((link, index) => {
            if (index === activeIndex) link.setAttribute("aria-current", "location");
            else link.removeAttribute("aria-current");
          });
        });
      }, { rootMargin: "-15% 0px -70% 0px" });
      sections.forEach((section) => observer.observe(section));
    }
  }
}



/* ---------- Phase 2: tema pilihan pengguna ---------- */
const LUMI_THEMES = [
  { id: "terminal", label: "Terminal", description: "Hijau CRT klasik" },
  { id: "sakura", label: "Sakura", description: "Pink terang" },
  { id: "midnight", label: "Midnight", description: "Biru malam" }
];

function initThemeSwitcher() {
  const header = document.getElementById("header");
  if (!header || document.getElementById("lumiThemeToggle")) return;

  const savedTheme = storageGet("lumichan_theme", "terminal");
  let currentIndex = Math.max(0, LUMI_THEMES.findIndex((theme) => theme.id === savedTheme));
  const button = document.createElement("button");
  button.type = "button";
  button.id = "lumiThemeToggle";
  button.className = "lumi-theme-toggle";

  function applyTheme() {
    const theme = LUMI_THEMES[currentIndex];
    document.documentElement.dataset.lumiTheme = theme.id;
    button.textContent = "◐ Tema: " + theme.label;
    button.title = theme.description + " — klik untuk mengganti tema";
    button.setAttribute("aria-label", "Tema saat ini " + theme.label + ". Ganti tema.");
    storageSet("lumichan_theme", theme.id);
  }

  button.addEventListener("click", () => {
    currentIndex = (currentIndex + 1) % LUMI_THEMES.length;
    applyTheme();
  });

  const controls = header.querySelector(".atmosphere-controls");
  if (controls) controls.insertAdjacentElement("beforebegin", button);
  else header.appendChild(button);
  applyTheme();
}

/* ---------- Phase 2: artikel terkait berbasis topik ---------- */
const ARTICLE_GROUPS = [
  ["budaya_jepang.html", "etika_jepang.html", "sejarah.html", "wilayah_jepang.html", "bahasa.html"],
  ["anime.html", "manga.html", "pop_culture.html", "game_jepang.html", "cinema_jepang.html"],
  ["jpop.html", "musik_tradisional.html", "sastra_jepang.html", "cerita_rakyat.html"],
  ["makanan.html", "festival.html", "kimono.html", "agama.html"],
  ["seni.html", "ikebana.html", "arsitektur_jepang.html", "taman_jepang.html"],
  ["teknologi.html", "sejarah_gelap.html", "olahraga_jepang.html"]
];

function initRelatedArticles() {
  const content = document.querySelector("#mw-content .mw-parser-output");
  if (!content || content.querySelector("h2[id*='artikel-terkait'], h2.related-heading")) return;

  const existingRelated = Array.from(content.querySelectorAll("h2"))
    .some((heading) => /artikel terkait|related articles/i.test(heading.textContent));
  if (existingRelated) return;

  const currentFile = window.location.pathname.split("/").pop() || "";
  const group = ARTICLE_GROUPS.find((items) => items.includes(currentFile));
  if (!group) return;

  const related = group
    .filter((file) => file !== currentFile)
    .map((file) => articles.find((article) => article.url.split("/").pop() === file))
    .filter(Boolean)
    .slice(0, 4);
  if (!related.length) return;

  const section = document.createElement("section");
  section.className = "lumi-related-articles";
  const heading = document.createElement("h2");
  heading.className = "related-heading";
  heading.textContent = "Jelajahi Artikel Terkait";
  const list = document.createElement("ul");

  related.forEach((article) => {
    const item = document.createElement("li");
    const link = document.createElement("a");
    link.href = navUrl(article.url);
    link.textContent = article.title;
    item.appendChild(link);
    list.appendChild(item);
  });

  section.append(heading, list);
  content.appendChild(section);
}

document.addEventListener("DOMContentLoaded", () => {
  initVisitorCounter();
  renderNav();            // navigasi sinkron dari daftar artikel
  initWebring();          // webring 90-an: Sebelnya / Acak / Selanjutnya
  initRandomBtn();
  initBackToTop();        // FITUR BARU: tombol kembali ke atas
  initKeyboardShortcuts();// FITUR BARU: pintasan keyboard
  initSparkles();
  initGuestbook();
  initLastUpdated();
  initClock();            // FITUR DINAMIS: jam live
  initReadingProgress();  // FITUR DINAMIS: progress baca
  initRandomFact();       // FITUR DINAMIS: fakta Jepang acak
  initAtmosphereControls();// FITUR DINAMIS: kontrol atmosfer CRT
  initLanguage();             // FITUR BARU: pemilih bahasa (id default, en, ja)
  initArticleTools();         // Daftar isi otomatis dan bookmark artikel
  initThemeSwitcher();        // Phase 2: pilihan tema yang tersimpan
  initRelatedArticles();      // Phase 2: rekomendasi artikel terkait
});

// Expose toggle untuk HTML inline
window.toggleMusic = toggleMusic;
window.fireConfetti = fireConfetti;
