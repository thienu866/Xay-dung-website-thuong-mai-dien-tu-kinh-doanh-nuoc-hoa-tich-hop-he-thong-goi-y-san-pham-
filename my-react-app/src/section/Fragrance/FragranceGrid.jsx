import "./fragrance-grid.css";
import { Link, useNavigate } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";

import LoginRequiredModal from "../../components/LoginRequiredModal/LoginRequiredModal";
import BuyPanel from "../../components/BuyPanel/BuyPanel";
import { getCart, saveCart } from "../../api/cart";

const API_BASE = (
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_API_BASE ||
  "http://localhost:5000"
).replace(/\/+$/, "");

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

    fetch(`${API_BASE}/api/products`)
      .then((res) => res.json())
      .then((data) => {
        const dbItems = data.items || [];

        const mappedItems = dbItems.map((item, index) => ({
          id: item.id || item._id || index,
          bg: item.bg || "#1a1a1a",
          imgDefault: item.image,
          imgHover: item.image,
          titleKey: item.name,
          subtitleKey: item.subtitle,
          lightText: true,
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
  const totalPages = Math.ceil(displayItems.length / itemsPerPage) || 1;

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev === 0 ? totalPages - 1 : prev - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev === totalPages - 1 ? 0 : prev + 1));
  };

  const visibleItems = displayItems.slice(
    currentIndex * itemsPerPage,
    (currentIndex + 1) * itemsPerPage
  );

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

      {loadingItems ? (
        <div style={{ textAlign: "center", padding: "50px" }}>Đang tải sản phẩm...</div>
      ) : (
        <div className="carousel-wrapper">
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
                    <div className="fg-layer fg-layer--default">
                      <img src={it.imgDefault} alt={it.titleKey} />
                      <div className="fg-text fg-text--default">
                        <h3>{it.titleKey}</h3>
                        <p>{it.subtitleKey}</p>
                      </div>
                    </div>

                    <div className="fg-layer fg-layer--hover">
                      <span className="badge">{t("fragranceGrid.badge")}</span>
                      <img src={it.imgHover} alt={it.titleKey} />

                      <div className="fg-text">
                        <h3>{it.titleKey}</h3>
                        <p>{it.subtitleKey}</p>

                        <div className="fg-footer">
                          <button
                            className="buy-btn"
                            onClick={(e) => {
                              e.preventDefault();
                              navigate(it.productLink);
                            }}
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