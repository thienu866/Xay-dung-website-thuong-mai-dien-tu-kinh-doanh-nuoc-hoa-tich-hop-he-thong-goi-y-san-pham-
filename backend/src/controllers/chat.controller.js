// backend/src/controllers/chat.controller.js
const { ALL_PRODUCTS } = require("../knowledge/products");
const FAQ = require("../knowledge/faq");
const { generateAnswer } = require("../utils/llm");

/* =====================
   LANGUAGE
===================== */
function normLang(lang) {
  const l = String(lang || "").toLowerCase();
  if (l.startsWith("en")) return "en";
  return "vi";
}

function outOfScopeAnswer(lang) {
  return lang === "en"
    ? "I can only answer questions related to this perfume website (products/prices/sizes and policies like shipping/returns/payment). Please ask within that scope."
    : "Mình chỉ trả lời câu hỏi liên quan đến website nước hoa (sản phẩm/giá/dung tích và chính sách như ship/đổi trả/thanh toán). Bạn hỏi mình theo nội dung đó nhé.";
}

/* =====================
   UTILS
===================== */
function stripDiacritics(s = "") {
  return String(s)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D");
}

function normalize(s = "") {
  return stripDiacritics(String(s)).toLowerCase().trim();
}

function scoreMatch(query, text) {
  const q = normalize(query);
  const t = normalize(text);
  if (!q || !t) return 0;

  let score = 0;
  const words = q.split(/\s+/).filter((w) => w.length >= 2);
  for (const w of words) if (t.includes(w)) score += 1;

  if (t.includes(q) && q.length >= 3) score += 3;
  return score;
}

function pickTopProducts(message, limit = 3) {
  const q = normalize(message);

  const scored = (ALL_PRODUCTS || [])
    .map((p) => {
      const hay = `${p.id} ${p.name} ${p.subtitle} ${(p.sizes || []).join(
        " "
      )} ${Object.keys(p.prices || {}).join(" ")}`;
      return { p, score: scoreMatch(q, hay) };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);

  if (scored.length) return scored;

  // Fallback nhẹ cho truy vấn chung theo giới tính/nhóm nước hoa
  const isGenderQuery =
    /\b(nuoc hoa|perfume|fragrance|nam|men|for men|nu|women|for women|unisex)\b/.test(q);
  if (isGenderQuery) {
    return (ALL_PRODUCTS || []).slice(0, limit).map((p) => ({ p, score: 1 }));
  }

  return [];
}

function detectFaqIntent(message) {
  const m = normalize(message);
  const intents = [];

  if (/(ship|giao|vận chuyển|van chuyen|gui hang|phí ship|phi ship)/.test(m))
    intents.push("shipping");
  if (/(payment|thanh toán|thanh toan|cod|paypal|chuyển khoản|chuyen khoan)/.test(m))
    intents.push("payment");
  if (/(đổi|doi|trả|tra|refund|return)/.test(m)) intents.push("returnPolicy");
  if (/(auth|chính hãng|chinh hang|fake|giả)/.test(m)) intents.push("authenticity");

  return intents;
}

/* =====================
   FORMAT
===================== */
function formatProduct(p, lang) {
  const priceText = Object.entries(p.prices || {})
    .map(([size, price]) => `${size}: ${price}`)
    .join(" | ");

  return lang === "en"
    ? `• ${p.name} – ${p.subtitle}\n  - Sizes: ${(p.sizes || []).join(
        ", "
      )}\n  - Prices: ${priceText || "—"}`
    : `• ${p.name} – ${p.subtitle}\n  - Dung tích: ${(p.sizes || []).join(
        ", "
      )}\n  - Giá: ${priceText || "—"}`;
}

function buildContext({ faqKeys = [], products = [], lang = "vi" }) {
  const parts = [];

  if (faqKeys.length) {
    parts.push(lang === "en" ? "FAQ / POLICIES:" : "CHÍNH SÁCH / FAQ:");
    for (const k of faqKeys) {
      const text = FAQ?.[k]?.[lang];
      if (text) parts.push(`- ${k}: ${text}`);
    }
  }

  if (products.length) {
    parts.push(lang === "en" ? "\nPRODUCTS ON WEBSITE:" : "\nSẢN PHẨM TRÊN WEBSITE:");
    for (const p of products) {
      const priceText = Object.entries(p.prices || {})
        .map(([size, price]) => `${size}: ${price}`)
        .join(" | ");

      parts.push(
        `- id: ${p.id}\n  name: ${p.name}\n  subtitle: ${p.subtitle}\n  sizes: ${(
          p.sizes || []
        ).join(", ")}\n  prices: ${priceText}`
      );
    }
  }

  return parts.join("\n");
}

/* =====================
   CONTROLLER
===================== */
exports.chat = async (req, res) => {
  const message = String(req.body?.message || "").trim();
  const lang = normLang(req.body?.lang);

  if (!message) {
    return res.status(400).json({
      answer: lang === "en" ? "Please type your question." : "Bạn nhập câu hỏi giúp mình nhé.",
      products: [],
    });
  }

  // 1) Detect intent
  const faqKeys = [...new Set(detectFaqIntent(message))];

  // 2) Product match (✅ lấy 2 sản phẩm)
  const top = pickTopProducts(message, 3);
  const products = top.map((x) => x.p);

  // ✅ list link gửi cho FE
  const productLinks = top.map((x) => {
  const p = x.p;

  const priceValues = Object.values(p.prices || {});
  const minPrice = priceValues.length ? Math.min(...priceValues) : null;

  return {
    id: p.id,
    name: p.name,
    subtitle: p.subtitle,
    url: `/product/${p.id}`,
    image: p.image,     // ✅ lấy từ products.js
    price: minPrice,    // ✅ giá nhỏ nhất
  };
});


  // 3) Scope guard
  const hasContext = faqKeys.length || products.length;
  if (!hasContext) {
    return res.json({ answer: outOfScopeAnswer(lang), products: [] });
  }

  // 4) AI
  try {
    const context = buildContext({ faqKeys, products, lang });
    const answer = await generateAnswer({ message, context, lang });

    return res.json({
      answer: answer || outOfScopeAnswer(lang),
      products: productLinks, // ✅ luôn trả link nếu có match
    });
  } catch (err) {
    console.error("CHAT AI ERROR:", err?.message || err);

    // FAQ fallback
    if (faqKeys.length) {
      return res.json({
        answer:
          faqKeys.map((k) => FAQ?.[k]?.[lang]).filter(Boolean).join("\n\n") ||
          outOfScopeAnswer(lang),
        products: [], // FAQ thì thường không cần link sản phẩm
      });
    }

    // Products fallback
    if (products.length) {
      const list = products.map((p) => formatProduct(p, lang)).join("\n\n");
      return res.json({
        answer:
          lang === "en"
            ? `I found matching products:\n\n${list}\n\nClick a product below to view details.`
            : `Mình tìm thấy sản phẩm phù hợp:\n\n${list}\n\nBạn có thể bấm vào sản phẩm bên dưới để xem chi tiết.`,
        products: productLinks, // ✅ link 2 sản phẩm
      });
    }

    return res.json({ answer: outOfScopeAnswer(lang), products: [] });
  }
};
