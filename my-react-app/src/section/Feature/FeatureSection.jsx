import "./FeatureSection.css";
import { Link, useNavigate } from "react-router-dom";
import { useRef, useState, useMemo } from "react";
import { useTranslation } from "react-i18next";

import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";

import LoginRequiredModal from "../../components/LoginRequiredModal/LoginRequiredModal";
import BuyPanel from "../../components/BuyPanel/BuyPanel";

import { getCart, saveCart } from "../../api/cart";

export default function FeatureSection() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { isAuthenticated, token } = useAuth();
  const { add } = useCart();

  const [openLogin, setOpenLogin] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);
  const [selectedSize, setSelectedSize] = useState("75ml");
  const [loading, setLoading] = useState(false);

  const tRef = useRef(null);
  const productLink = "/product/le-beau-le-parfum";

  // ✅ PRODUCT dùng i18n (giống EauDeParfum)
  const PRODUCT = useMemo(
    () => ({
      id: "le-beau-le-parfum",
      name: t("feature.product.name"),
      subtitle: t("feature.product.subtitle"),
      image: "/product1.png",
      shortDesc: t("feature.product.shortDesc"),
      sizes: ["75ml", "125ml"],
      prices: { "75ml": 120, "125ml": 160 },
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
      alert(err?.response?.data?.message || t("feature.errors.checkoutFailed"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="feature-section">
      <div className="feature-left">
        <img src="/feature.jpg" alt={t("feature.alt.visual")} />
      </div>

      <div className="feature-right">
        <h2 className="feature-title">
          {t("feature.title.line1")}
          <br />
          {t("feature.title.line2")}
          <br />
          {t("feature.title.line3")}
        </h2>

        <p className="feature-desc">
          {t("feature.desc.line1")}
          <br />
          {t("feature.desc.line2")}
          <br />
          <br />
          {t("feature.desc.line3")}
        </p>

        <Link to={productLink} className="product-link">
          <div className="product-card">
            <div className="product-image product-image--default">
              <img src="/product1.png" alt={t("feature.alt.product")} />
              <div className="product-info product-info--default">
                <h3 className="product-name">{t("feature.product.name")}</h3>
                <p className="product-type">{t("feature.product.subtitle")}</p>
              </div>
            </div>

            <div className="product-image product-image--hover">
              <span className="abadge">{t("feature.badge")}</span>
              <img src="/product.jpg" alt={t("feature.alt.productDetail")} />

              <div className="product-info">
                <h3 className="product-name">{t("feature.product.name")}</h3>
                <p className="product-type">{t("feature.product.subtitle")}</p>

                <div className="product-footer">
                  <span className="price">{t("feature.sizesLabel")}</span>
                  <button className="buy-btn" onClick={handleBuyNow}>
                    {t("feature.buyNow")}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </Link>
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
