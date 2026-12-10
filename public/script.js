// Eymen'in Yeri — mini oyunlar, bilgi havuzu, günlük keşif ve rozetler.
const $ = (id) => document.getElementById(id);
const STORAGE_KEY = "eymeninYeriProgress_v1";

// ---------- Yardımcılar ----------
function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
function showToast(msg) {
  const t = $("toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => t.classList.remove("show"), 2800);
}


// ---------- Ses efektleri (dosya yok, tarayıcıda üretilir) ----------
let soundOn = localStorage.getItem("eymenSound") !== "off";
let audioCtx = null;
function beep(freqs, step = 0.1) {
  if (!soundOn) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const t = audioCtx.currentTime;
    freqs.forEach((f, i) => {
      const o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = "square"; o.frequency.value = f;
      g.gain.setValueAtTime(0.05, t + i * step);
      g.gain.exponentialRampToValueAtTime(0.0001, t + i * step + step);
      o.connect(g).connect(audioCtx.destination);
      o.start(t + i * step); o.stop(t + i * step + step);
    });
  } catch (_) {}
}
const SFX = {
  ok: () => beep([660, 880]),
  bad: () => beep([220, 180]),
  win: () => beep([523, 659, 784, 1047], 0.1)
};
function renderSoundBtn() {
  const b = $("soundToggle");
  b.textContent = soundOn ? "🔊" : "🔇";
  b.setAttribute("aria-pressed", String(soundOn));
}
$("soundToggle").addEventListener("click", () => {
  soundOn = !soundOn;
  localStorage.setItem("eymenSound", soundOn ? "on" : "off");
  renderSoundBtn();
  if (soundOn) SFX.ok();
});
renderSoundBtn();

// ---------- Rozetler ve ilerleme ----------
const BADGES = [
  { key: "quiz",   icon: "🧠", name: "Bilgi Avcısı",     desc: "Bir bilgi sorusunu doğru cevapla",             xp: 10 },
  { key: "game",   icon: "🎯", name: "Keskin Nişancı",   desc: "Sayı tahmin oyununu kazan",                    xp: 20 },
  { key: "xox",    icon: "⭕", name: "XOX Ustası",       desc: "XOX oyununu kazan",                            xp: 30 },
  { key: "gs",     icon: "🦁", name: "Aslan Bilgini",    desc: "Galatasaray sorusunu bil",                     xp: 15 },
  { key: "memory", icon: "🧩", name: "Hafıza Ustası",    desc: "Eşleştirme kartlarını tamamla",                xp: 20 },
  { key: "math",   icon: "⚡", name: "Hız Şampiyonu",    desc: "Hızlı matematikte 8 veya daha fazla doğru yap", xp: 25 },
  { key: "cipher", icon: "🔐", name: "Şifre Çözücü",     desc: "Gizli mesajı çöz",                             xp: 25 },
  { key: "ulke",   icon: "🧭", name: "Ülke Kaşifi",      desc: "Ülkemizi Tanıyalım turunda 4 veya 5 doğru yap", xp: 25 },
  { key: "challenge", icon: "🗓️", name: "Haftanın Şampiyonu", desc: "Haftalık meydan okumayı çöz", xp: 15 },
  { key: "detective", icon: "🕵️", name: "Dedektif", desc: "Bir dedektif vakasını çöz", xp: 20 }
];
const defaultProgress = { xp: 0, badges: [] };
let progress = { ...defaultProgress };
try {
  const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
  if (saved && typeof saved === "object") progress = { ...defaultProgress, ...saved };
} catch (_) {}

function saveProgress() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(progress)); } catch (_) {}
  renderBadges();
}
function awardBadge(key) {
  const badge = BADGES.find(b => b.key === key);
  if (!badge || progress.badges.includes(key)) return;
  progress.badges.push(key);
  SFX.win();
  progress.xp += badge.xp;
  saveProgress();
  showToast(`${badge.icon} Rozet kazandın: ${badge.name} (+${badge.xp} XP)`);
}
function renderBadges() {
  $("pointsTotal").textContent = `${progress.xp} XP`;
  $("badgeList").innerHTML = BADGES.map(b => {
    const unlocked = progress.badges.includes(b.key);
    return `<div class="achievement ${unlocked ? "unlocked" : "locked"}"><span>${b.icon}</span><div><strong>${b.name}</strong><small>${b.desc}</small></div><b>${unlocked ? "" : "🔒"}</b></div>`;
  }).join("");
}
renderBadges();
$("year").textContent = new Date().getFullYear();

// ---------- Günün keşfi (yerel saate göre) ----------
const discoveries = [
  { emoji: "🪐", title: "Uzayda ses neden duyulmaz?", text: "Uzay büyük ölçüde boşluktan oluşur. Sesin yayılabilmesi için hava veya su gibi bir madde gerekir. Bu yüzden uzay boşluğunda ses yol alamaz!" },
  { emoji: "🐙", title: "Ahtapotların kaç kalbi vardır?", text: "Ahtapotların tam üç kalbi vardır! İki kalp kanı solungaçlara, üçüncü kalp ise vücudun geri kalanına pompalar." },
  { emoji: "🌳", title: "Ağaçlar nasıl su taşır?", text: "Ağaçlar kökleriyle suyu emer. Su, gövdedeki ince taşıma dokularından yukarı çıkarak dallara ve yapraklara ulaşır." },
  { emoji: "🌋", title: "Volkanlar neden patlar?", text: "Yer altındaki erimiş kayaç ve gazların basıncı arttığında magma yüzeye çıkabilir. Bu olaya volkanik patlama denir." },
  { emoji: "🦋", title: "Kelebekler tat alabilir mi?", text: "Evet! Kelebekler ayaklarındaki özel algılayıcılarla tat alabilir. Böylece kondukları bitkileri tanıyabilirler." },
  { emoji: "🌈", title: "Gökkuşağı nasıl oluşur?", text: "Güneş ışığı yağmur damlalarına girerken kırılır, yansır ve renklere ayrılır. Bu renkleri gökyüzünde yay şeklinde görebiliriz." },
  { emoji: "🧲", title: "Mıknatıslar neleri çeker?", text: "Mıknatıslar demir, nikel ve kobalt gibi bazı metalleri çekebilir. Her metal mıknatısa yapışmaz!" },
  { emoji: "🤖", title: "“Robot” kelimesi nereden gelir?", text: "Robot kelimesi Çekçe “robota” kelimesinden türemiştir; zorla çalıştırılan işçi anlamına gelir. Kelime, 1920'de yazar Karel Čapek'in bir oyununda kullanılarak yayıldı." },
  { emoji: "💾", title: "Bilgisayarlar neden 0 ve 1 kullanır?", text: "Bilgisayarlar elektriğin açık (1) ve kapalı (0) olduğu durumları kullanır. Video, müzik ve yazılar bu iki rakamın farklı dizilimleriyle saklanır." },
  { emoji: "🎮", title: "Ekran kartı ne işe yarar?", text: "Ekran kartı, ekranda görünecek görüntüleri hesaplayan özel bir parçadır. Oyunlardaki hızlı ve detaylı grafikler büyük ölçüde onun sayesinde olur." },
  { emoji: "🔐", title: "Sezar şifresi nedir?", text: "Harfleri alfabede belirli sayıda kaydırarak yazılan çok eski bir şifreleme yöntemidir. Adını, bu yöntemi kullandığı söylenen Roma imparatoru Sezar'dan alır." },
  { emoji: "🏛️", title: "Göbeklitepe nedir?", text: "Şanlıurfa'da bulunan Göbeklitepe, yaklaşık 12 bin yıl önce yapılmış ve bilinen en eski tapınak yapıları arasında yer alan bir arkeoloji alanıdır." },
  { emoji: "🌊", title: "Salda Gölü neden Mars'a benzetilir?", text: "Burdur'daki Salda Gölü'nün beyaz kıyıları ve mavi suyu, Mars'a benzeyen görüntüsüyle bilim insanlarının ilgisini çeker." },
  { emoji: "🏞️", title: "Kızılırmak neden bu adı aldı?", text: "Kızılırmak, Türkiye sınırları içinde akan en uzun nehirdir. Adı, sularının kırmızımsı renkte görünmesiyle ilişkilendirilir." },
  { emoji: "🌉", title: "Boğaziçi nedir?", text: "İstanbul Boğazı yaklaşık 31 kilometre uzunluğundadır ve Avrupa ile Asya kıtalarını birbirinden ayırır." },
  { emoji: "🗿", title: "Peri bacaları nasıl oluştu?", text: "Kapadokya'daki peri bacaları, milyonlarca yıl önce püskürmüş volkanların küllerinden oluşan yumuşak kayaların rüzgar ve yağmur ile aşınmasıyla şekillendi." },
  { emoji: "🧠", title: "Yapay zekâ nedir?", text: "Yapay zekâ, bilgisayarların örneklerden öğrenerek görevleri yerine getirmesini sağlayan bir teknoloji alanıdır. Oyunlardaki rakip karakterlerin davranışları da bunlarla kurgulanabilir." }
];
function localDayNumber() {
  const d = new Date();
  return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
}
const today = discoveries[localDayNumber() % discoveries.length];
$("discoveryEmoji").textContent = today.emoji;
$("discoveryTitle").textContent = today.title;
$("discoveryText").textContent = today.text;
$("factDate").textContent = `Bugünün keşfi · ${new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long" }).format(new Date())}`;

// ---------- Ülkemizi Tanıyalım ----------
const regions = [
  { emoji: "🏙️", name: "Marmara", text: "En kalabalık bölgemiz. İstanbul, Boğaziçi ve Marmara Denizi bu bölgededir." },
  { emoji: "🫒", name: "Ege", text: "Zeytin ve incir bahçeleri, adalar ve Efes gibi antik kentlerle ünlüdür." },
  { emoji: "🍊", name: "Akdeniz", text: "Sıcak yaz iklimi, turunçgil bahçeleri ve güzel sahilleriyle öne çıkar." },
  { emoji: "🏜️", name: "İç Anadolu", text: "Başkentimiz Ankara'nın bulunduğu bölge. Tuz Gölü ve Kapadokya burada yer alır." },
  { emoji: "🌧️", name: "Karadeniz", text: "Yağışlı iklimiyle yeşil yaylalar, çay ve fındık yetiştiriciliğiyle bilinir." },
  { emoji: "🏔️", name: "Doğu Anadolu", text: "Ağrı Dağı, Van Gölü ve yüksek dağlarıyla ülkemizin en yüksek bölgesidir." },
  { emoji: "🏺", name: "Güneydoğu Anadolu", text: "Göbeklitepe, Mardin'in taş evleri ve zengin tarih mirasıyla dikkat çeker." }
];
const ulkeFacts = [
  { emoji: "⛰️", title: "Ağrı Dağı", text: "Yaklaşık 5137 metre yüksekliğiyle Türkiye'nin en yüksek dağıdır." },
  { emoji: "🌊", title: "Van Gölü", text: "Türkiye'nin en büyük gölüdür. Suyu tuzlu ve sodalıdır; içinde inci kefali adı verilen endemik balıklar yaşar." },
  { emoji: "🏞️", title: "Kızılırmak", text: "Türkiye sınırları içinde akan en uzun nehirdir. Yaklaşık 1355 kilometre uzunluğundadır." },
  { emoji: "🎈", title: "Kapadokya", text: "Peri bacalarıyla ünlüdür. Sıcak hava balonu turları için dünyanın en güzel yerlerinden biridir." },
  { emoji: "♨️", title: "Pamukkale", text: "Travertenler adı verilen beyaz kireç taşı teraslarıyla ünlüdür. Yakınındaki Hierapolis antik kenti de görülmeye değerdir." },
  { emoji: "🏛️", title: "Efes Antik Kenti", text: "Antik çağın en önemli şehirlerinden biridir. Burada bulunan Artemis Tapınağı, dünyanın yedi harikasından biri sayılmıştır." },
  { emoji: "🌉", title: "Boğaziçi", text: "İstanbul Boğazı yaklaşık 31 kilometre uzunluğundadır ve Avrupa ile Asya'yı ayırır." },
  { emoji: "🗿", title: "Nemrut Dağı", text: "Doğu Anadolu'da, tepe üzerinde dev heykelleriyle ünlü bir tarihi alandır. UNESCO Dünya Mirası listesinde yer alır." }
];
$("regionGrid").innerHTML = regions.map(r =>
  `<article class="region-card"><span class="region-emoji">${r.emoji}</span><strong>${r.name}</strong><p>${r.text}</p></article>`).join("");
$("ulkeFacts").innerHTML = ulkeFacts.map(f =>
  `<article class="fact-card"><span class="fact-emoji">${f.emoji}</span><div><strong>${f.title}</strong><p>${f.text}</p></div></article>`).join("");

// ---------- Sayı tahmin oyunu ----------
let secretNumber = Math.floor(Math.random() * 20) + 1;
let guesses = 0;
let guessDone = false;
function setGuessEnabled(on) {
  $("guessInput").disabled = !on;
  $("guessBtn").disabled = !on;
}
function resetGuess() {
  secretNumber = Math.floor(Math.random() * 20) + 1;
  guesses = 0; guessDone = false;
  $("guessInput").value = "";
  setGuessEnabled(true);
  $("guessFeedback").textContent = "Yeni sayı hazır! 1 ile 20 arasında tahmin et.";
}
$("guessBtn").addEventListener("click", () => {
  if (guessDone) return;
  const value = Number($("guessInput").value);
  if (!Number.isInteger(value) || value < 1 || value > 20) {
    $("guessFeedback").textContent = "1 ile 20 arasında bir tam sayı gir.";
    return;
  }
  guesses++;
  if (value === secretNumber) {
    guessDone = true;
    setGuessEnabled(false);
    SFX.win();
    $("guessFeedback").textContent = `🎉 Bildin! ${guesses} denemede buldun. Yeni sayı için “Yeni sayı” de.`;
    awardBadge("game");
  } else {
    $("guessFeedback").textContent = value < secretNumber ? "Daha büyük bir sayı dene! ⬆️" : "Daha küçük bir sayı dene! ⬇️";
  }
});
$("guessInput").addEventListener("keydown", e => { if (e.key === "Enter") $("guessBtn").click(); });
$("guessReset").addEventListener("click", resetGuess);

// ---------- XOX: oyuncu ✕, bilgisayar ◯ ----------
let board = Array(9).fill("");
let xoxOver = false;
const wins = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
function winner(b) {
  for (const [a, c, d] of wins) if (b[a] && b[a] === b[c] && b[c] === b[d]) return b[a];
  return b.every(Boolean) ? "draw" : null;
}
function paintXox() {
  [...$("xoxBoard").children].forEach((cell, i) => { cell.textContent = board[i]; cell.disabled = !!board[i] || xoxOver; });
}
function resetXox() {
  board = Array(9).fill(""); xoxOver = false;
  $("xoxStatus").textContent = "Sen ✕ ile başlıyorsun. Bol şans!";
  paintXox();
}
function computerMove() {
  const available = board.map((v, i) => v ? -1 : i).filter(i => i >= 0);
  for (const mark of ["O", "X"]) {
    for (const i of available) { const test = [...board]; test[i] = mark; if (winner(test) === mark) return i; }
  }
  if (available.includes(4)) return 4;
  const corners = available.filter(i => [0, 2, 6, 8].includes(i));
  if (corners.length) return corners[Math.floor(Math.random() * corners.length)];
  return available[Math.floor(Math.random() * available.length)];
}
function checkXox() {
  const result = winner(board);
  if (result === "X") {
    xoxOver = true; $("xoxStatus").textContent = "🏆 Harika! XOX'u kazandın! +30 XP";
    awardBadge("xox");
  } else if (result === "O") { xoxOver = true; $("xoxStatus").textContent = "Bu tur bilgisayarın! Bir daha dene."; }
  else if (result === "draw") { xoxOver = true; $("xoxStatus").textContent = "Berabere! Güzel maçtı."; }
  paintXox();
  return !!result;
}
$("xoxBoard").addEventListener("click", e => {
  const cell = e.target.closest("button[data-cell]");
  if (!cell || xoxOver) return;
  const i = Number(cell.dataset.cell);
  if (board[i]) return;
  board[i] = "X"; paintXox();
  if (checkXox()) return;
  board[computerMove()] = "O";
  checkXox();
});
$("xoxReset").addEventListener("click", resetXox);
paintXox();

// ---------- Eşleştirme kartları (hafıza) ----------
const MEM_EMOJIS = ["🚀", "🤖", "🎮", "🛸", "🔭", "💾"];
let memCards = [], memOpen = [], memLocked = false, memMatched = 0, memMoves = 0;
function renderMemory() {
  $("memoryGrid").innerHTML = memCards.map((c, i) => {
    const shown = c.open || c.matched;
    return `<button class="mem-card ${c.matched ? "matched" : ""}" data-i="${i}" aria-label="Kart ${i + 1}">${shown ? c.emoji : "❔"}</button>`;
  }).join("");
}
function resetMemory() {
  memCards = shuffle(MEM_EMOJIS.concat(MEM_EMOJIS).map(e => ({ emoji: e, open: false, matched: false })));
  memOpen = []; memLocked = false; memMatched = 0; memMoves = 0;
  $("memoryStatus").textContent = "Kartlara dokun!";
  renderMemory();
}
$("memoryGrid").addEventListener("click", e => {
  const btn = e.target.closest(".mem-card");
  if (!btn || memLocked) return;
  const i = Number(btn.dataset.i);
  const card = memCards[i];
  if (card.open || card.matched) return;
  card.open = true; memOpen.push(i); renderMemory();
  if (memOpen.length < 2) return;
  memMoves++;
  const [a, b] = memOpen.map(k => memCards[k]);
  memOpen = [];
  if (a.emoji === b.emoji) {
    a.matched = b.matched = true; a.open = b.open = false;
    SFX.ok();
    memMatched += 2;
    $("memoryStatus").textContent = `Eşleşti! ${memMoves} hamlede ${memMatched / 2}/6 çift.`;
    renderMemory();
    if (memMatched === memCards.length) {
      $("memoryStatus").textContent = `🎉 Tamamladın! ${memMoves} hamlede bitirdin.`;
      awardBadge("memory");
    }
  } else {
    memLocked = true;
    $("memoryStatus").textContent = "Olmadı, tekrar dene...";
    setTimeout(() => {
      a.open = b.open = false; memLocked = false; renderMemory();
    }, 900);
  }
});
$("memoryReset").addEventListener("click", resetMemory);
resetMemory();

// ---------- Hızlı matematik ----------
let mathTimer = null, mathLeft = 60, mathCorrect = 0, mathAnswer = 0, mathRunning = false;
function newMathQuestion() {
  const op = ["+", "-", "×"][Math.floor(Math.random() * 3)];
  let a, b, ans;
  if (op === "+") { a = rnd(1, 50); b = rnd(1, 50); ans = a + b; }
  else if (op === "-") { a = rnd(1, 50); b = rnd(1, a); ans = a - b; }
  else { a = rnd(2, 12); b = rnd(2, 12); ans = a * b; }
  mathAnswer = ans;
  $("mathQuestion").textContent = `${a} ${op} ${b} = ?`;
}
function rnd(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function setMathRunning(on) {
  mathRunning = on;
  $("mathInput").disabled = !on;
  $("mathSubmit").disabled = !on;
}
function startMath() {
  clearInterval(mathTimer);
  mathLeft = 60; mathCorrect = 0;
  $("mathTime").textContent = mathLeft;
  $("mathScore").textContent = 0;
  $("mathStart").textContent = "Yeniden başlat ↻";
  setMathRunning(true);
  $("mathInput").value = "";
  newMathQuestion();
  $("mathFeedback").textContent = "Hadi! Cevabı yaz ve Enter'a bas.";
  $("mathInput").focus();
  mathTimer = setInterval(() => {
    mathLeft--;
    $("mathTime").textContent = mathLeft;
    if (mathLeft <= 0) endMath();
  }, 1000);
}
function endMath() {
  clearInterval(mathTimer);
  setMathRunning(false);
  $("mathQuestion").textContent = "Süre bitti!";
  $("mathFeedback").textContent = `⏰ ${mathCorrect} doğru yaptın.` + (mathCorrect >= 8 ? " Harika!" : " Bir daha dene, rekorunu kır!");
  if (mathCorrect >= 8) awardBadge("math");
}
function submitMath() {
  if (!mathRunning) return;
  const raw = $("mathInput").value;
  if (raw === "") return;
  if (Number(raw) === mathAnswer) {
    mathCorrect++;
    $("mathScore").textContent = mathCorrect;
    $("mathFeedback").textContent = "✅ Doğru!";
  } else {
    $("mathFeedback").textContent = `❌ Cevap ${mathAnswer} idi.`;
  }
  $("mathInput").value = "";
  newMathQuestion();
  $("mathInput").focus();
}
$("mathStart").addEventListener("click", startMath);
$("mathSubmit").addEventListener("click", submitMath);
$("mathInput").addEventListener("keydown", e => { if (e.key === "Enter") submitMath(); });

// ---------- Şifre çözücü (Sezar, kaydırma = 3) ----------
const CIPHER_WORDS = ["ROBOT", "UZAY", "OYUN", "KODLAMA", "GIZEM", "SIR", "ANAHTAR", "TEKNOLOJI", "GALAKSI"];
const CIPHER_SHIFT = 3;
let cipherAnswer = "";
function caesar(word, shift) {
  return [...word].map(ch => String.fromCharCode(((ch.charCodeAt(0) - 65 + shift) % 26 + 26) % 26 + 65)).join("");
}
function newCipher() {
  cipherAnswer = CIPHER_WORDS[Math.floor(Math.random() * CIPHER_WORDS.length)];
  $("cipherText").textContent = caesar(cipherAnswer, CIPHER_SHIFT);
  $("cipherInput").value = "";
  $("cipherInput").disabled = false;
  $("cipherSubmit").disabled = false;
  $("cipherFeedback").textContent = "Her harfi 3 harf geri kaydır. Hazır mısın, Ajan?";
}
function normalizeWord(s) {
  return s.replace(/ı/g, "i").toUpperCase().replace(/\s+/g, "");
}
function submitCipher() {
  if ($("cipherInput").disabled) return;
  const guess = normalizeWord($("cipherInput").value);
  if (!guess) return;
  if (guess === cipherAnswer) {
    $("cipherFeedback").textContent = `🔓 Şifre çözüldü! Gizli kelime: ${cipherAnswer}`;
    $("cipherInput").disabled = true;
    $("cipherSubmit").disabled = true;
    SFX.win();
    awardBadge("cipher");
  } else {
    $("cipherFeedback").textContent = "Olmadı, harfleri bir kez daha kaydır...";
  }
}
$("cipherSubmit").addEventListener("click", submitCipher);
$("cipherInput").addEventListener("keydown", e => { if (e.key === "Enter") submitCipher(); });
$("cipherNext").addEventListener("click", newCipher);
newCipher();

// ---------- Bilgi yarışması (kategorili) ----------
const quizBank = {
  genel: [
    { q: "Güneş sistemindeki en büyük gezegen hangisidir?", a: ["Mars", "Jüpiter", "Venüs", "Merkür"], correct: 1, why: "Jüpiter, Güneş sisteminin en büyük gezegenidir." },
    { q: "Bir haftada kaç gün vardır?", a: ["5", "6", "7", "8"], correct: 2, why: "Bir hafta 7 günden oluşur." },
    { q: "Bitkiler fotosentez yaparken hangi gazı kullanır?", a: ["Oksijen", "Karbondioksit", "Helyum", "Hidrojen"], correct: 1, why: "Bitkiler fotosentez sırasında karbondioksit ve su kullanır." },
    { q: "Dünyanın doğal uydusu hangisidir?", a: ["Mars", "Güneş", "Ay", "Venüs"], correct: 2, why: "Ay, Dünya'nın doğal uydusudur." },
    { q: "Bir üçgenin iç açılarının toplamı kaç derecedir?", a: ["90°", "180°", "270°", "360°"], correct: 1, why: "Düzlemde bir üçgenin iç açılarının toplamı 180 derecedir." },
    { q: "Bir yetişkinin vücudunda kaç kemik vardır?", a: ["106", "206", "306", "406"], correct: 1, why: "Yetişkin bir insanın vücudunda genellikle 206 kemik bulunur." },
    { q: "Dünya üzerinde kaç kıta vardır?", a: ["5", "6", "7", "8"], correct: 2, why: "Genellikle kabul edilen sayı 7 kıtadır." },
    { q: "Su deniz seviyesinde kaç derecede kaynar?", a: ["50 °C", "80 °C", "100 °C", "120 °C"], correct: 2, why: "Deniz seviyesinde su 100 °C'de kaynar." }
  ],
  ulke: [
    { q: "Türkiye'nin en yüksek dağı hangisidir?", a: ["Uludağ", "Ağrı Dağı", "Erciyes", "Kaçkar Dağı"], correct: 1, why: "Ağrı Dağı, yaklaşık 5137 metre ile Türkiye'nin en yüksek dağıdır." },
    { q: "Türkiye'nin en büyük gölü hangisidir?", a: ["Tuz Gölü", "Van Gölü", "Eğirdir Gölü", "Sapanca Gölü"], correct: 1, why: "Van Gölü, Türkiye'nin en büyük gölüdür." },
    { q: "Türkiye sınırları içinde akan en uzun nehir hangisidir?", a: ["Fırat", "Dicle", "Kızılırmak", "Sakarya"], correct: 2, why: "Kızılırmak, yaklaşık 1355 km ile sınırlarımız içindeki en uzun nehirdir. Fırat ve Dicle'nin büyük bölümü yurt dışındadır." },
    { q: "İstanbul Boğazı yaklaşık kaç kilometredir?", a: ["9", "31", "60", "120"], correct: 1, why: "Boğaziçi yaklaşık 31 kilometre uzunluğundadır." },
    { q: "Peri bacalarıyla ünlü bölgemiz hangisidir?", a: ["Kapadokya", "Pamukkale", "Efes", "Karadeniz"], correct: 0, why: "Peri bacaları Kapadokya'nın simgesidir." },
    { q: "Pamukkale'nin beyaz görünümünü ne oluşturur?", a: ["Kum tepeleri", "Kireçtaşı çökeltileri (travertenler)", "Buzullar", "Tuz kayaları"], correct: 1, why: "Sıcak su kaynaklarındaki kalsiyum birikimi, travertenleri oluşturdu." },
    { q: "Dünyanın bilinen en eski tapınak kompleksi hangisidir?", a: ["Göbeklitepe", "Stonehenge", "Pompeii", "Efes"], correct: 0, why: "Göbeklitepe, Şanlıurfa'da yaklaşık 12 bin yıl öncesine ait bir tapınak kompleksidir." },
    { q: "Türkiye'de kaç coğrafi bölge vardır?", a: ["5", "6", "7", "8"], correct: 2, why: "Türkiye'de 7 coğrafi bölge vardır: Marmara, Ege, Akdeniz, İç Anadolu, Karadeniz, Doğu Anadolu ve Güneydoğu Anadolu." },
    { q: "Ülkemizin en kalabalık coğrafi bölgesi hangisidir?", a: ["Ege", "Marmara", "Karadeniz", "İç Anadolu"], correct: 1, why: "Marmara Bölgesi, nüfus bakımından en kalabalık bölgemizdir." },
    { q: "Efes Antik Kenti'ndeki hangi tapınak dünyanın yedi harikasından biri sayılmıştır?", a: ["Parthenon", "Artemis Tapınağı", "Zeus Tapınağı", "Apollon Tapınağı"], correct: 1, why: "Artemis Tapınağı, antik dünyanın yedi harikasından biriydi." }
  ],
  teknoloji: [
    { q: "Bilgisayarın “beyni” olarak da bilinen parça hangisidir?", a: ["Ekran kartı", "İşlemci (CPU)", "Klavye", "Hoparlör"], correct: 1, why: "İşlemci, bilgisayardaki komutları çalıştıran ana parçadır." },
    { q: "RAM ne anlama gelir?", a: ["Rastgele Erişimli Bellek", "Hızlı Ağ Modülü", "Bilgisayar Ana Mantığı", "Radyo Ağ Merkezi"], correct: 0, why: "RAM, Random Access Memory kelimelerinin kısaltmasıdır: rastgele erişimli bellek." },
    { q: "Bilgisayarlar ikili (binary) sistemde hangi rakamları kullanır?", a: ["0-9", "0 ve 1", "1 ve 2", "1-10"], correct: 1, why: "İkili sistemde yalnızca 0 ve 1 kullanılır." },
    { q: "“Robot” kelimesi hangi dilden gelir?", a: ["Çince", "Çekçe", "Japonca", "Latince"], correct: 1, why: "Kelime Çekçe “robota” kelimesinden türemiştir." },
    { q: "İlk bilgisayar programcısı olarak kabul edilen kişi kimdir?", a: ["Ada Lovelace", "Marie Curie", "Grace Hopper", "Florence Nightingale"], correct: 0, why: "Ada Lovelace, 1800'lerde makine için ilk algoritmayı yazan kişi olarak kabul edilir." },
    { q: "Oyunlarda grafikleri ekrana hazırlayan parça hangisidir?", a: ["Ekran kartı", "Güç kaynağı", "Sabit disk", "Kasa"], correct: 0, why: "Ekran kartı, görüntüleri hesaplayıp ekrana gönderen parçadır." },
    { q: "Wi-Fi ne işe yarar?", a: ["Kablosuz ağ bağlantısı kurmaya", "Ekranı büyütmeye", "Pil şarj etmeye", "Ses kaydetmeye"], correct: 0, why: "Wi-Fi, cihazların kablosuz olarak internete ve ağa bağlanmasını sağlar." },
    { q: "Bir uygulamadaki hataları bulup düzeltme işine ne ad verilir?", a: ["Hata ayıklama (debugging)", "Yedekleme", "Kodlama", "Yükleme"], correct: 0, why: "Hata ayıklama (debugging), programdaki hataları bulup çözme sürecidir." },
  ],
  oyun: [
    { q: "Minecraft hangi şirket tarafından geliştirildi?", a: ["Mojang", "Nintendo", "Ubisoft", "Valve"], correct: 0, why: "Minecraft, İsveçli Mojang şirketi tarafından geliştirildi." },
    { q: "Roblox platformunda oyunları kim yapar?", a: ["Sadece şirket çalışanları", "Platformdaki kullanıcılar", "Sadece yapay zekâ", "Kimse, oyunlar kendiliğinden oluşur"], correct: 1, why: "Roblox'ta birçok oyunu kullanıcılar kendi yaratıcılıklarıyla tasarlar." },
    { q: "Minecraft dünyası neyle inşa edilir?", a: ["Küp şeklindeki bloklarla", "Sadece çizgilerle", "Hazır kâğıt maketlerle", "Sadece yazı ile"], correct: 0, why: "Minecraft dünyası, küp şeklindeki bloklardan oluşur ve her blok ayrı kırılıp yerleştirilebilir." }
  ]
};
const quizNames = { genel: "Genel Kültür", ulke: "Ülkemizi Tanıyalım", teknoloji: "Teknoloji", oyun: "Oyun Dünyası" };
const QUIZ_LEN = 5;
let currentCat = "genel", quizSet = [], qIndex = 0, qScore = 0, qAnswered = false, quizFinished = false;

function markChips() {
  document.querySelectorAll("#quizCats .chip").forEach(c => c.setAttribute("aria-pressed", String(c.dataset.cat === currentCat)));
}
function startQuiz(cat) {
  currentCat = cat;
  quizSet = shuffle([...quizBank[cat]]).slice(0, QUIZ_LEN);
  qIndex = 0; qScore = 0; quizFinished = false;
  markChips();
  showQuestion();
}
function showQuestion() {
  const q = quizSet[qIndex];
  qAnswered = false;
  $("quizProgressText").textContent = `${quizNames[currentCat].toUpperCase()} · SORU ${qIndex + 1} / ${quizSet.length}`;
  $("quizProgressBar").style.width = `${(qIndex + 1) / quizSet.length * 100}%`;
  $("quizQuestion").textContent = q.q;
  $("quizFeedback").textContent = "Bir cevap seç!";
  $("quizNext").disabled = true;
  $("quizNext").textContent = qIndex === quizSet.length - 1 ? "Sonucu gör 🏁" : "Sonraki soru →";
  $("quizOptions").innerHTML = "";
  q.a.forEach((answer, i) => {
    const b = document.createElement("button");
    b.className = "quiz-option";
    b.textContent = answer;
    b.addEventListener("click", () => answerQuestion(i));
    $("quizOptions").appendChild(b);
  });
}
function answerQuestion(choice) {
  if (qAnswered) return;
  qAnswered = true;
  const q = quizSet[qIndex];
  const buttons = [...$("quizOptions").children];
  buttons.forEach((b, i) => {
    b.disabled = true;
    if (i === q.correct) b.classList.add("correct");
    else if (i === choice) b.classList.add("wrong");
  });
  if (choice === q.correct) {
    SFX.ok();
    qScore++;
    $("quizFeedback").textContent = `✅ Doğru! ${q.why}`;
    awardBadge("quiz");
  } else {
    SFX.bad();
    $("quizFeedback").textContent = `💡 ${q.why}`;
  }
  $("quizNext").disabled = false;
}
function finishQuiz() {
  quizFinished = true;
  $("quizProgressText").textContent = "TAMAMLANDI";
  $("quizProgressBar").style.width = "100%";
  $("quizQuestion").textContent = `Tur tamamlandı! ${qScore} / ${quizSet.length} doğru cevap.`;
  $("quizOptions").innerHTML = "";
  $("quizFeedback").textContent = qScore === quizSet.length
    ? "Mükemmel! Tam isabet!"
    : "Harika denemeydi. Yeniden deneyerek rekorunu geliştirebilirsin.";
  if (currentCat === "ulke" && qScore >= 4) awardBadge("ulke");
  $("quizNext").textContent = "Yeniden oyna ↻";
  $("quizNext").disabled = false;
}
$("quizNext").addEventListener("click", () => {
  if (quizFinished) { startQuiz(currentCat); return; }
  if (!qAnswered) return;
  if (qIndex < quizSet.length - 1) { qIndex++; showQuestion(); return; }
  finishQuiz();
});
document.querySelectorAll("#quizCats .chip").forEach(c => c.addEventListener("click", () => startQuiz(c.dataset.cat)));
$("ulkeQuizLink").addEventListener("click", () => startQuiz("ulke"));
startQuiz("genel");

// ---------- Galatasaray mini sorusu ----------
document.querySelectorAll(".gs-answer").forEach(button => button.addEventListener("click", () => {
  if (button.disabled) return;
  if (button.dataset.answer === "1905") {
    $("gsFeedback").textContent = "🎉 Doğru! Galatasaray 1905'te kuruldu.";
    document.querySelectorAll(".gs-answer").forEach(b => b.disabled = true);
    awardBadge("gs");
  } else {
    button.disabled = true;
    $("gsFeedback").textContent = "Bir daha düşün! İpucu: Cumhuriyet'ten çok önce, 1900'lerin başında kuruldu.";
  }
}));

// ---------- Mobil menü ----------
$("menuToggle").addEventListener("click", () => {
  const open = $("mainNav").classList.toggle("open");
  $("menuToggle").setAttribute("aria-expanded", String(open));
  $("menuToggle").textContent = open ? "✕" : "☰";
});
$("mainNav").addEventListener("click", e => {
  if (e.target.closest("a")) {
    $("mainNav").classList.remove("open");
    $("menuToggle").setAttribute("aria-expanded", "false");
    $("menuToggle").textContent = "☰";
  }
});

// ---------- Öneri kutusu (Web3Forms) ----------
const WEB3FORMS_KEY = "0571b4bf-c7a2-4074-aac6-d47e26b1ce21";
const WEB3FORMS_ENDPOINT = "https://api.web3forms.com/submit";
const oneriForm = $("oneriForm");
const oneriSubmit = $("oneriSubmit");
const oneriStatus = $("oneriStatus");
const oneriMessageEl = $("oneriMessage");

function setOneriStatus(text, ok) {
  oneriStatus.textContent = text;
  oneriStatus.style.color = ok ? "#57e6b2" : "#ff9bc0";
}
if (WEB3FORMS_KEY.startsWith("YOUR_")) {
  oneriSubmit.disabled = true;
  setOneriStatus("Öneri kutusu çok yakında açılacak.", false);
}
oneriMessageEl.addEventListener("input", () => {
  $("oneriCount").textContent = oneriMessageEl.value.length;
});
oneriForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  if ($("oneriHoney").value) { setOneriStatus("Teşekkürler! Mesajın alındı.", true); oneriForm.reset(); return; }
  const message = oneriMessageEl.value.trim();
  if (message.length < 10) { setOneriStatus("Lütfen en az 10 karakterlik bir mesaj yaz.", false); return; }
  oneriSubmit.disabled = true;
  setOneriStatus("Gönderiliyor...", true);
  const payload = {
    access_key: WEB3FORMS_KEY,
    subject: "Eymen'in Yeri - " + $("oneriCategory").value,
    from_name: $("oneriName").value.trim() || "Ziyaretçi",
    category: $("oneriCategory").value,
    message: message,
    botcheck: false
  };
  try {
    const res = await fetch(WEB3FORMS_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (data.success) {
      setOneriStatus("🎉 Teşekkürler! Mesajın bize ulaştı.", true);
      oneriForm.reset();
      $("oneriCount").textContent = "0";
    } else {
      setOneriStatus("Bir sorun oldu, lütfen daha sonra tekrar dene.", false);
    }
  } catch (_) {
    setOneriStatus("Bağlantı kurulamadı. İnternetini kontrol edip tekrar dene.", false);
  } finally {
    oneriSubmit.disabled = WEB3FORMS_KEY.startsWith("YOUR_");
  }
});

// ---------- Haftanın meydan okuması ----------
const weeklyChallenges = [
  { q: "Benim kollarım var ama elim yok. Ben kimim?", a: ["saat"] },
  { q: "Bir gün 24 saat. Peki bir hafta (7 gün) kaç saat eder?", a: ["168"] },
  { q: "Bilgisayarlarda 8 bit kaç byte eder?", a: ["1"] },
  { q: "Bir oyunda 3 kalbin var. 2 yanlış hamle yaptın. Kaç kalbin kaldı?", a: ["1"] }
];
function normalizeAnswer(text) {
  return text.trim().replace(/\s+/g, " ").toLocaleLowerCase("tr-TR");
}
const challenge = weeklyChallenges[Math.floor(localDayNumber() / 7) % weeklyChallenges.length];
$("challengeQ").textContent = challenge.q;
let challengeDone = false;
function submitChallenge() {
  if (challengeDone) return;
  const raw = $("challengeInput").value;
  if (!raw.trim()) return;
  if (challenge.a.includes(normalizeAnswer(raw))) {
    challengeDone = true;
    $("challengeFeedback").textContent = "🎉 Doğru! Bu haftanın şampiyonusun.";
    $("challengeInput").disabled = true;
    $("challengeSubmit").disabled = true;
    SFX.win();
    awardBadge("challenge");
  } else {
    SFX.bad();
    $("challengeFeedback").textContent = "Olmadı, bir daha düşün!";
  }
}
$("challengeSubmit").addEventListener("click", submitChallenge);
$("challengeInput").addEventListener("keydown", e => { if (e.key === "Enter") submitChallenge(); });
