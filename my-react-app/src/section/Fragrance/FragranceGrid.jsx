import "./fragrance-grid.css";
import { Link, useNavigate } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";

import LoginRequiredModal from "../../components/LoginRequiredModal/LoginRequiredModal";
import BuyPanel from "../../components/BuyPanel/BuyPanel";
import { getCart, saveCart } from "../../api/cart";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function FragranceGrid() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user, isAuthenticated, token, logout } = useAuth();
  const { add } = useCart();

  const [openLogin, setOpenLogin] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [selectedSize, setSelectedSize] = useState("");
  const [loading, setLoading] = useState(false);

  // ✅ 1. STATE LƯU DỮ LIỆU TỪ MONGODB
  const [displayItems, setDisplayItems] = useState([]);
  const [loadingItems, setLoadingItems] = useState(true);

  // ✅ 2. GỌI API LẤY SẢN PHẨM TỰ ĐỘNG
  useEffect(() => {
    setLoadingItems(true);

    // Lấy toàn bộ sản phẩm từ DB (hoặc lọc theo sở thích nếu đang làm phần cá nhân hóa)
    fetch(`${API_BASE}/api/products`)
      .then((res) => res.json())
      .then((data) => {
        const dbItems = data.items || [];
        
        // Chuyển đổi format từ DB sang format của thanh trượt
        const mappedItems = dbItems.map((item, index) => ({
          id: item.id || item._id || index,
          bg: item.bg || "#1a1a1a", // Lấy màu nền từ DB, nếu không có thì màu mặc định
          imgDefault: item.image,
          imgHover: item.image, // Có thể đổi nếu DB có 2 ảnh
          titleKey: item.name,
          subtitleKey: item.subtitle,
          lightText: true, // Đặt màu chữ trắng mặc định
          productId: item.id,
          productLink: `/product/${item.id}`,
          sizes: item.sizes || [],
          prices: item.prices || {},
        }));

        setDisplayItems(mappedItems);
        if (mappedItems.length > 0) setSelectedId(mappedItems[0].id);
      })
      .catch((err) => console.error("Lỗi tải sản phẩm:", err))
      .finally(() => setLoadingItems(false));
  }, []);

  // ✅ 3. LOGIC THANH TRƯỢT (CAROUSEL)
  const [currentIndex, setCurrentIndex] = useState(0);
  const itemsPerPage = 3;
  // Tự động tính tổng số trang dựa trên số sản phẩm lấy từ DB
  const totalPages = Math.ceil(displayItems.length / itemsPerPage) || 1;

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev === 0 ? totalPages - 1 : prev - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev === totalPages - 1 ? 0 : prev + 1));
  };

  // Cắt ra đúng 3 sản phẩm để hiển thị trên màn hình hiện tại
  const visibleItems = displayItems.slice(
    currentIndex * itemsPerPage,
    (currentIndex + 1) * itemsPerPage
  );

  // Dữ liệu cho BuyPanel nếu khách bấm mua
  const currentItem = useMemo(
    () => displayItems.find((x) => x.id === selectedId) || displayItems[0],
    [selectedId, displayItems]
  );

  const PRODUCT = useMemo(() => {
    return {
      id: currentItem?.productId,
      name: currentItem?.titleKey,
      subtitle: currentItem?.subtitleKey,
      image: currentItem?.imgDefault,
      shortDesc: t("fragranceGrid.shortDesc", ""),
      sizes: currentItem?.sizes || [],
      prices: currentItem?.prices || {},
    };
  }, [currentItem, t]);

  const handleCheckout = async (qty = 1) => {
    if (!isAuthenticated || !token) {
      setOpenLogin(true);
      return;
    }

    const q = Math.max(1, Math.min(10, Number(qty) || 1));
    const item = {
      id: PRODUCT.id,
      name: PRODUCT.name,
      subtitle: PRODUCT.subtitle,
      image: PRODUCT.image,
      size: selectedSize,
      price: Number(PRODUCT.prices?.[selectedSize] || 0),
    };

    try {
      setLoading(true);
      const dbCart = await getCart(token);
      const prevItems = Array.isArray(dbCart?.items) ? dbCart.items : [];
      const key = `${item.id}|${item.size || ""}`;
      const existed = prevItems.find((x) => x.key === key);

      const merged = existed
        ? prevItems.map((x) =>
            x.key === key ? { ...x, qty: Math.min(10, (Number(x.qty) || 0) + q) } : x
          )
        : [...prevItems, { ...item, key, qty: q }];

      await saveCart(token, merged);
      add(item, q);

      setPanelOpen(false);
      navigate("/checkout", { state: { from: "buyNow" } });
    } catch (err) {
      if (err?.response?.status === 401) {
        logout();
        setPanelOpen(false);
        setOpenLogin(true);
        return;
      }
      alert("Lỗi thanh toán");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="fragrance-section">
      <h2 className="fragrance-title">{t("fragranceGrid.title")}</h2>
      <p className="fragrance-sub">{t("fragranceGrid.sub")}</p>

      {/* Hiển thị chữ Loading nếu API đang lấy dữ liệu */}
      {loadingItems ? (
        <div style={{ textAlign: "center", padding: "50px" }}>Đang tải sản phẩm...</div>
      ) : (
        <div className="carousel-wrapper">
          {/* Nút lùi */}
          <button className="carousel-arrow left" onClick={handlePrev}>
            &#10094;
          </button>

          <div className="fragrance-grid fade-in-animation">
            {visibleItems.map((it) => {
              const cardClass = `fragrance-card ${it.lightText ? "text-light" : "text-dark"}`;

              return (
                <Link
                  key={it.id}
                  to={it.productLink}
                  className="fragrance-card-link"
                  onMouseEnter={() => setSelectedId(it.id)}
                  onFocus={() => setSelectedId(it.id)}
                >
                  <div className={cardClass} style={{ backgroundColor: it.bg }}>
                    {/* LỚP MẶC ĐỊNH */}
                    <div className="fg-layer fg-layer--default">
                      <img src={it.imgDefault} alt={it.titleKey} />
                      <div className="fg-text fg-text--default">
                        <h3>{it.titleKey}</h3>
                        <p>{it.subtitleKey}</p>
                      </div>
                    </div>

                    {/* LỚP KHI DI CHUỘT (HOVER) */}
                    <div className="fg-layer fg-layer--hover">
                      <span className="badge">{t("fragranceGrid.badge")}</span>
                      <img src={it.imgHover} alt={it.titleKey} />
                      
                      <div className="fg-text">
                        <h3>{it.titleKey}</h3>
                        <p>{it.subtitleKey}</p>
                        
                        <div className="fg-footer">
                          {/* Nút bấm chuyển hướng sang trang chi tiết */}
                          <button 
                            className="buy-btn" 
                            onClick={() => navigate(it.productLink)}
                          >
                            XEM CHI TIẾT
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* Nút tiến */}
          <button className="carousel-arrow right" onClick={handleNext}>
            &#10095;
          </button>
        </div>
      )}

      <BuyPanel
        open={panelOpen}
        onClose={() => setPanelOpen(false)}
        product={PRODUCT}
        selectedSize={selectedSize}
        setSelectedSize={setSelectedSize}
        onCheckout={(qty) => handleCheckout(qty)}
        loading={loading}
      />
      
      <LoginRequiredModal
        open={openLogin}
        onClose={() => setOpenLogin(false)}
        from={"/"}
      />
    </section>
  );
}