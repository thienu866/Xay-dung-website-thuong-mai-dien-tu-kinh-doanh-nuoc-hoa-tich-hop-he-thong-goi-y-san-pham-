const fs = require("fs");
const path = require("path");

// 1) FAQ/policy dạng text
function loadFaqText() {
  const p = path.join(__dirname, "..", "knowledge", "faq.txt");
  return fs.existsSync(p) ? fs.readFileSync(p, "utf-8") : "";
}

// 2) Products (tuỳ bạn lấy từ DB hay file)
// MVP: đặt file backend/src/knowledge/products.json
function loadProducts() {
  const p = path.join(__dirname, "..", "knowledge", "products.json");
  if (!fs.existsSync(p)) return [];
  return JSON.parse(fs.readFileSync(p, "utf-8"));
}

// Search đơn giản: chấm điểm theo keyword overlap
function scoreText(query, text) {
  const q = query.toLowerCase();
  const t = text.toLowerCase();
  let score = 0;
  q.split(/\s+/).forEach(w => {
    if (w.length >= 3 && t.includes(w)) score += 1;
  });
  return score;
}

function retrieveContext(message) {
  const faq = loadFaqText();
  const products = loadProducts();

  // pick top products
  const ranked = products
    .map(p => {
      const hay = `${p.name} ${p.brand} ${p.description || ""} ${p.notes || ""}`;
      return { p, score: scoreText(message, hay) };
    })
    .sort((a,b) => b.score - a.score)
    .slice(0, 3)
    .filter(x => x.score > 0);

  const faqScore = scoreText(message, faq);

  return {
    faqText: faqScore > 0 ? faq : "",
    topProducts: ranked.map(x => x.p),
    strength: faqScore + ranked.reduce((s,x)=>s+x.score,0),
  };
}

module.exports = { retrieveContext };
