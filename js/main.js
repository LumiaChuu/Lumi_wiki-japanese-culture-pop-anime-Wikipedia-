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
  { title: "Tentang Lumi-chan", url: "articles/about.html" },
  { title: "Buku Tamu", url: "articles/guestbook.html" },
  { title: "Link & Webring", url: "articles/links.html" }
];

const input = document.getElementById("searchInput");
const results = document.getElementById("searchResults");
const form = document.getElementById("searchform");

/* ---------- Pencarian ---------- */
function renderResults(query) {
  if (!results) return;
  results.innerHTML = "";
  const q = query.toLowerCase().trim();
  if (!q) { results.style.display = "none"; return; }
  const matches = articles.filter(a => a.title.toLowerCase().includes(q));
  if (matches.length === 0) {
    results.innerHTML = "<div style='padding:6px 10px; font-size:0.9em; color:#8b008b; font-family:Comic Sans MS,cursive;'>Hmm, tidak ditemukan coba lagi ya~</div>";
    results.style.display = "block";
    return;
  }
  matches.forEach(a => {
    const el = document.createElement("a");
    el.href = a.url;
    el.textContent = a.title;
    results.appendChild(el);
  });
  results.style.display = "block";
}

if (input) {
  input.addEventListener("input", (e) => renderResults(e.target.value));
  input.addEventListener("focus", () => { if (input.value.trim()) renderResults(input.value); });
}

if (form) {
  document.addEventListener("click", (e) => {
    if (!form.contains(e.target)) results.style.display = "none";
  });
  form.addEventListener("submit", (e) => {
    if (!input.value.trim()) e.preventDefault();
  });
}

/* ---------- Counter pengunjung (localStorage) ---------- */
function initVisitorCounter() {
  const key = "lumichan_visits";
  let visits = localStorage.getItem(key);
  if (!visits) visits = 1;
  else visits = parseInt(visits, 10) + 1;
  localStorage.setItem(key, visits);

  const els = document.querySelectorAll(".visitor-count");
  const padded = String(visits).padStart(6, "0");
  els.forEach(el => { el.textContent = padded; });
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
    window.location.href = target.url;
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
    if (Math.random() < 0.4) {
      particles.push(new Sparkle(mouse.x, mouse.y));
    }
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.update();
      if (p.life <= 0 || p.size < 0.5) particles.splice(i, 1);
      else p.draw();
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
  let entries = JSON.parse(localStorage.getItem(KEY) || "[]");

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
    localStorage.setItem(KEY, JSON.stringify(entries));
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

/* ---------- Inisialisasi saat DOM siap ---------- */
document.addEventListener("DOMContentLoaded", () => {
  initVisitorCounter();
  initRandomBtn();
  highlightActiveNav();
  initSparkles();
  initGuestbook();
});

// Expose toggle untuk HTML inline
window.toggleMusic = toggleMusic;
