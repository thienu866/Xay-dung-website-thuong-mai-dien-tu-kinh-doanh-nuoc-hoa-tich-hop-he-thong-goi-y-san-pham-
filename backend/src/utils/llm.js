// // backend/src/utils/llm.js
// const OpenAI = require("openai");

// const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// function normLang(lang) {
//   const l = String(lang || "").toLowerCase();
//   return l.startsWith("en") ? "en" : "vi";
// }

// async function generateAnswer({ message, context, lang }) {
//   const model = process.env.OPENAI_MODEL || "gpt-4.1-mini";
//   const L = normLang(lang);

//   const languageRule =
//     L === "en"
//       ? "Answer in English."
//       : "Trả lời bằng tiếng Việt.";

//   const system = `
// You are a helpful assistant for a perfume e-commerce website.
// STRICT RULES:
// - Only answer using the provided CONTEXT. Do NOT invent details (prices, products, policies).
// - If the question is out of scope or missing information, say you don't have that info on the website and suggest asking about products/prices/sizes/policies.
// - Keep it concise and friendly.
// - ${languageRule}
// `;

//   const user = `QUESTION: ${message}

// CONTEXT:
// ${context}`;

//   // Log đúng chỗ (chỉ khi thật sự gọi AI)
//   console.log("CALLING OPENAI...");

//   const resp = await client.chat.completions.create({
//     model,
//     messages: [
//       { role: "system", content: system.trim() },
//       { role: "user", content: user.trim() },
//     ],
//     temperature: 0.3,
//   });

//   return resp.choices?.[0]?.message?.content?.trim() || "";
// }

// module.exports = { generateAnswer, normLang };
