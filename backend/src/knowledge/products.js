// backend/src/knowledge/products.js
const ALL_PRODUCTS = [
  {
    id: "le-beau-le-parfum",
    name: "LE BEAU LE PARFUM",
    subtitle: "EAU DE PARFUM INTENSE",
    image: "/product1.png",
    bg: "#2f5d55",
    sizes: ["75ml", "125ml"],
    prices: { "75ml": 120, "125ml": 160 },
    // --- CÁC TRƯỜNG THÊM VÀO ĐỂ LỌC/GỢI Ý ---
    gender: "Nam",
    longevity: "Trên 8h",
    occasions: ["Dạ tiệc", "Đi chơi", "Hẹn hò"],
  },
  {
    id: "gaultier-divine",
    name: "GAULTIER DIVINE",
    subtitle: "EAU DE PARFUM INTENSE",
    image: "/hinh22.png",
    bg: "#edc370",
    sizes: ["75ml", "125ml"],
    prices: { "75ml": 120, "125ml": 160 },
    // --- CÁC TRƯỜNG THÊM VÀO ĐỂ LỌC/GỢI Ý ---
    gender: "Nữ",
    longevity: "4h - 8h",
    occasions: ["Đi làm", "Dạ tiệc"],
  },
  {
    id: "scandal-intense",
    name: "SCANDAL INTENSE",
    subtitle: "EAU DE PARFUM INTENSE",
    image: "/anh1.jpg",     
    bg: "#7b0f3b",          
    sizes: ["75ml", "125ml"],
    prices: { "75ml": 120, "125ml": 160 },
    // --- CÁC TRƯỜNG THÊM VÀO ĐỂ LỌC/GỢI Ý ---
    gender: "Nữ",
    longevity: "Trên 8h",
    occasions: ["Dạ tiệc", "Hẹn hò"],
  },
  {
    id: "le-male-elixir-absolu",
    name: "LE BEAU FLOWER EDITION", 
    subtitle: "EAU DE PARFUM",
    image: "/g3.png",        
    bg: "#0D517A",           
    sizes: ["75ml", "125ml"],
    prices: { "75ml": 120, "125ml": 160 },
    // --- CÁC TRƯỜNG THÊM VÀO ĐỂ LỌC/GỢI Ý ---
    gender: "Nam",
    longevity: "4h - 8h",
    occasions: ["Đi chơi", "Picnic", "Thể thao"],
  },
  {
    id: "la-belle-flower-edition",
    name: "CLASIQUE",        
    subtitle: "EAU DE TOILETTE",
    image: "/g2.png",        
    bg: "#ffc7a8",           
    sizes: ["75ml", "125ml"],
    prices: { "75ml": 120, "125ml": 160 },
    // --- CÁC TRƯỜNG THÊM VÀO ĐỂ LỌC/GỢI Ý ---
    gender: "Nữ",
    longevity: "Dưới 4h",
    occasions: ["Đi làm", "Học tập", "Picnic"],
  },
];

module.exports = { ALL_PRODUCTS };