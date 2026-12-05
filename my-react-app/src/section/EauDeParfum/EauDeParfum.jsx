import "./EauDeParfum.css";
import { Link, useNavigate } from "react-router-dom";
import { useRef, useState, useMemo } from "react";
import { useTranslation } from "react-i18next";

import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";

import LoginRequiredModal from "../../components/LoginRequiredModal/LoginRequiredModal";
import BuyPanel from "../../components/BuyPanel/BuyPanel";

import { getCart, saveCart } from "../../api/cart";

export default function EauDeParfum() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { isAuthenticated, token } = useAuth();
  const { add } = useCart();

  const [openLogin, setOpenLogin] = useState(false);

  const [panelOpen, setPanelOpen] = useState(false);
  const [selectedSize, setSelectedSize] = useState("75ml");
  const [loading, setLoading] = useState(false);

  const tRef = useRef(null);

  const productLink = "/product/gaultier-divine";

  // ✅ PRODUCT dùng i18n
  const PRODUCT = useMemo(
    () => ({
      id: "gaultier-divine",
      name: t("eau.product.name"), // có thể giữ nguyên nếu không muốn dịch
      subtitle: t("eau.product.subtitle"),
      image: "/hinh22.png",
      shortDesc: t("eau.product.shortDesc"),
      sizes: ["75ml", "125ml"],
      prices: {
        "75ml": 120,
        "125ml": 160,
      },
    }),
    [t]
  );

  const handleBuyNow = (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      setOpenLogin(true);
      return;
    }
    setPanelOpen(true);
  };

  const handleCheckout = async (qty = 1) => {
    if (!isAuthenticated) {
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
      price: PRODUCT.prices[selectedSize],
    };

    try {
      setLoading(true);

      add(item, q);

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

      setPanelOpen(false);
      navigate("/checkout", { state: { from: "buyNow" } });
    } catch (err) {
      alert(err?.response?.data?.message || t("eau.errors.checkoutFailed"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="eau-section">
      <div className="eau-container">
        <div className="eau-left">
          <h2 className="eau-title">{t("eau.title")}</h2>

          <p className="eau-text">
            {t("eau.desc.line1")}
            <br />
            {t("eau.desc.line2")}
            <br />
            {t("eau.desc.line3")}
            <br />
            {t("eau.desc.line4")}
          </p>

          <Link to={productLink} className="eau-link">
            <div className="eau-product">
              <div className="eau-image eau-image--default">
                <img src="/hinh22.png" alt={t("eau.alt.product")} />
                <div className="eau-info eau-info--default">
                  <h3>{t("eau.product.name")}</h3>
                  <p>{t("eau.product.subtitle")}</p>
                </div>
              </div>

              <div className="eau-image eau-image--hover">
                <span className="eau-badge">{t("eau.badge")}</span>
                <img src="/hinh5.jpg" alt={t("eau.alt.productDetail")} />

                <div className="eau-info">
                  <h3>{t("eau.product.name")}</h3>
                  <p>{t("eau.product.subtitle")}</p>

                  <div className="eau-footer">
                    <span className="price">{t("eau.sizesLabel")}</span>

                    <button className="buy-btn" onClick={handleBuyNow}>
                      {t("eau.buyNow")}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </Link>
        </div>

        <div className="eau-right">
          <img src="/hinh6.jpg" alt={t("eau.alt.visual")} />
        </div>
      </div>

      {/* BUY PANEL */}
      <BuyPanel
        open={panelOpen}
        onClose={() => setPanelOpen(false)}
        product={PRODUCT}
        selectedSize={selectedSize}
        setSelectedSize={setSelectedSize}
        onCheckout={(qty) => handleCheckout(qty)}
        loading={loading}
      />

      {/* LOGIN MODAL */}
      <LoginRequiredModal
        open={openLogin}
        onClose={() => setOpenLogin(false)}
        from={productLink}
      />
    </section>
  );
}
