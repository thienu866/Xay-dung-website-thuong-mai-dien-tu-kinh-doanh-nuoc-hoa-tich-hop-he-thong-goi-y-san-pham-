// backend/src/knowledge/products.js
const ALL_PRODUCTS = [
  {
    id: "le-beau-le-parfum",
    name: "LE BEAU LE PARFUM",
    subtitle: "EAU DE PARFUM INTENSE",
    image: "/product1.png",
    bg: "#2f5d55", // nếu bạn muốn chai này xanh rêu
    sizes: ["75ml", "125ml"],
    prices: { "75ml": 120, "125ml": 160 },
  },
  {
    id: "gaultier-divine",
    name: "GAULTIER DIVINE",
    subtitle: "EAU DE PARFUM INTENSE",
    image: "/hinh22.png",
    bg: "#edc370",
    sizes: ["75ml", "125ml"],
    prices: { "75ml": 120, "125ml": 160 },
  },

  // ✅ 3 sản phẩm mới (khớp FragranceGrid)
  {
    id: "scandal-intense",
    name: "SCANDAL INTENSE",
    subtitle: "EAU DE PARFUM INTENSE",
    image: "/anh1.jpg",     // ✅ khớp imgDefault của card 1
    bg: "#7b0f3b",          // ✅ màu nền card 1
    sizes: ["75ml", "125ml"],
    prices: { "75ml": 120, "125ml": 160 },
  },
  {
    id: "le-male-elixir-absolu",
    name: "LE BEAU FLOWER EDITION", // ✅ nếu titleKey của bạn đang là tên này (ảnh bạn gửi)
    subtitle: "EAU DE PARFUM",
    image: "/g3.png",        // ✅ khớp imgDefault card 2
    bg: "#0D517A",           // ✅ màu nền card 2
    sizes: ["75ml", "125ml"],
    prices: { "75ml": 120, "125ml": 160 },
  },
  {
    id: "la-belle-flower-edition",
    name: "CLASIQUE",        // ✅ nếu titleKey card 3 là CLASIQUE như ảnh bạn gửi
    subtitle: "EAU DE TOILETTE",
    image: "/g2.png",        // ✅ khớp imgDefault card 3
    bg: "#ffc7a8",           // ✅ màu nền card 3
    sizes: ["75ml", "125ml"],
    prices: { "75ml": 120, "125ml": 160 },
  },
];

module.exports = { ALL_PRODUCTS };
