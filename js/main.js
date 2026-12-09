// Lumi-chan — pencarian artikel
const articles = [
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
  { title: "Sejarah Jepang", url: "articles/sejarah.html" }
];

const input = document.getElementById("searchInput");
const results = document.getElementById("searchResults");
const form = document.getElementById("searchform");

function renderResults(query) {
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

input.addEventListener("input", (e) => renderResults(e.target.value));
input.addEventListener("focus", () => { if (input.value.trim()) renderResults(input.value); });

// Klik di luar untuk menutup hasil pencarian
document.addEventListener("click", (e) => {
  if (!form.contains(e.target)) results.style.display = "none";
});

form.addEventListener("submit", (e) => {
  if (!input.value.trim()) e.preventDefault();
});
