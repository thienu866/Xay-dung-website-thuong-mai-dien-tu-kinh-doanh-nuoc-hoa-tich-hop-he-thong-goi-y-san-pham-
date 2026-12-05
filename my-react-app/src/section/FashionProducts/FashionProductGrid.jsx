import "./FashionProductGrid.css";

const products = [
  {
    id: 1,
    name: "MORSO BOOTS",
    price: "$1,395.00",
    image: "hinh11.jpg",
    colors: ["#000", "#222", "#444"],
  },
  {
    id: 2,
    name: "MORSO VINYL BOOTS",
    price: "$1,405.00",
    image: "hinh12.jpg",
    colors: ["#000", "#f7ff1dff", "#333"],
  },
  {
    id: 3,
    name: "MORSO VINYL BOOTS",
    price: "$1,380.00",
    image: "hinh13.jpg",
    colors: ["#000", "#222", "#555"],
  },
  {
    id: 4,
    name: "MORSO VINYL BOOTS",
    price: "$1,380.00",
    image: "hinh14.jpg",
    colors: ["#000", "#111", "#444"],
  },
    {
    id: 5,
    name: "MORSO THONG SANDALS",
    price: "$1,395.00",
    image: "hinh15.jpg",
    colors: ["#fbff05ff", "#222", "#a89393ff"],
  },
    {
    id: 6,
    name: "MORSO LEATHER THONG SANDALS",
    price: "$1,395.00",
    image: "hinh16.jpg",
    colors: ["#000", "#222", "#444"],
  },
    {
    id: 7,
    name: "MORSO MIRROR THONG SANDALS",
    price: "$1,395.00",
    image: "hinh17.jpg",
    colors: ["#000", "#545353ff", "#444"],
  },
    {
    id: 8,
    name: "MORSO LEATHER THONG SANDALS",
    price: "$1,395.00",
    image: "hinh18.jpg",
    colors: ["#000", "#ea549fff", "#444"],
  },
    {
    id: 9,
    name: "MORSO HEELS",
    price: "$1,395.00",
    image: "hinh19.jpg",
    colors: ["#000", "#f0ff1cff", "#444"],
  },
    {
    id: 10,
    name: "MORSO HEELS",
    price: "$1,395.00",
    image: "hinh20.jpg",
    colors: ["#000", "#222", "#444"],
  },
    {
    id: 11,
    name: "MORSO MIRROR PUMPS",
    price: "$1,395.00",
    image: "hinh21.jpg",
    colors: ["#000", "#e1ff00ff", "#444"],
  },
    {
    id: 12,
    name: "MORSO MIRROR PUMPS",
    price: "$1,395.00",
    image: "hinh22.jpg",
    colors: ["#000", "#222", "#444"],
  },
    {
    id: 13,
    name: "MORSO ANKLE BOOTS",
    price: "$1,395.00",
    image: "hinh23.jpg",
    colors: ["#000", "#fcff37ff", "#444"],
  },
];

export default function FashionProductGrid() {
  return (
    <section className="fashion-products">
      <div className="fashion-container">
      {/* CATEGORY BAR */}
      <div className="fashion-category-bar">
        <span className="active">VIEW ALL</span>
        <span>MORSO</span>
        <span>BOOTS</span>
        <span>SANDALS</span>
        <span>DÉCOLLETÉ & SLINGBACK</span>
        <span>LOAFERS AND MULES</span>
        <span>SNEAKERS</span>
        <span>SLIPPERS</span>
      </div>
      </div>

     

      <div className="fashion-grid">
  {products.map((p) => (
    <div key={p.id} className="fashion-product">
      <div className="fashion-product-image">
        <img src={p.image} alt={p.name} />
      </div>

      <div className="fashion-product-info">
        <h3>{p.name}</h3>
        <p className="price">{p.price}</p>

        <div className="color-dots">
          {p.colors.map((c, i) => (
            <span key={i} style={{ background: c }} />
          ))}
        </div>
      </div>
    </div>
  ))}
</div>


    </section>
  );
}
