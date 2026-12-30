import { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";

import LoginRequiredModal from "../../components/LoginRequiredModal/LoginRequiredModal";
import BuyPanel from "../../components/BuyPanel/BuyPanel";

import { getCart, saveCart } from "../../api/cart";
import "./productDetail.css";

const API_BASE = (
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_API_BASE ||
  "http://localhost:5000"
).replace(/\/+$/, "");

// ✅ background theo từng product
const BG_BY_ID = {
  "le-beau-le-parfum": "#2f5d55",
  "gaultier-divine": "#edc370",
  "scandal-intense": "#7b0f3b",
  "le-male-elixir-absolu": "#0D517A",
  "la-belle-flower-edition": "#ffc7a8",
};

export default function ProductDetail() {
  const { t } = useTranslation();
  const { slug } = useParams();
  const navigate = useNavigate();

  const { isAuthenticated, token } = useAuth();
  const { add } = useCart();

  const [product, setProduct] = useState(null);
  const [loadingProduct, setLoadingProduct] = useState(true);

  const [openLogin, setOpenLogin] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);
  const [selectedSize, setSelectedSize] = useState("");
  const [loadingCheckout, setLoadingCheckout] = useState(false);

  // ✅ gợi ý sản phẩm
  const [allProducts, setAllProducts] = useState([]);
  const [loadingAll, setLoadingAll] = useState(false);

  // ✅ màu nền theo slug (fallback nếu slug lạ)
  const pageBg = BG_BY_ID[slug] || "#edc370";

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [slug]);

  // fetch product detail
  useEffect(() => {
    let alive = true;

    (async () => {
      try {
        setLoadingProduct(true);
        const res = await fetch(`${API_BASE}/api/products/${slug}`);
        if (!res.ok) throw new Error("NOT_FOUND");
        const data = await res.json();

        if (!alive) return;
        setProduct(data);
        setSelectedSize(data?.sizes?.[0] || "");
      } catch {
        if (!alive) return;
        setProduct(null);
        setSelectedSize("");
      } finally {
        if (!alive) return;
        setLoadingProduct(false);
      }
    })();

    return () => {
      alive = false;
    };
  }, [slug]);

  // fetch all products for recommendations (1 lần)
  useEffect(() => {
    let alive = true;

    (async () => {
      try {
        setLoadingAll(true);
        const res = await fetch(`${API_BASE}/api/products`);
        const data = await res.json();
        if (!alive) return;

        setAllProducts(Array.isArray(data?.items) ? data.items : []);
      } catch {
        if (!alive) return;
        setAllProducts([]);
      } finally {
        if (!alive) return;
        setLoadingAll(false);
      }
    })();

    return () => {
      alive = false;
    };
  }, []);

  const buyProduct = useMemo(() => {
    if (!product) return null;
    return {
      id: product.id,
      name: product.name,
      subtitle: product.subtitle,
      image: product.image,
      shortDesc: t("productDetail.shortDescFallback", ""),
      sizes: product.sizes || [],
      prices: product.prices || {},
    };
  }, [product, t]);

  const recommendations = useMemo(() => {
    if (!allProducts?.length) return [];
    return allProducts
      .filter((p) => p?.id && p.id !== slug)
      .slice(0, 4);
  }, [allProducts, slug]);

  const handleBuyNow = () => {
    if (!selectedSize) return;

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
    if (!buyProduct) return;

    const q = Math.max(1, Math.min(10, Number(qty) || 1));

    const item = {
      id: buyProduct.id,
      name: buyProduct.name,
      subtitle: buyProduct.subtitle,
      image: buyProduct.image,
      size: selectedSize,
      price: Number(buyProduct.prices?.[selectedSize] || 0),
    };

    try {
      setLoadingCheckout(true);

      add(item, q);

      const dbCart = await getCart(token);
      const prevItems = Array.isArray(dbCart?.items) ? dbCart.items : [];

      const key = `${item.id}|${item.size || ""}`;
      const existed = prevItems.find((x) => x.key === key);

      const merged = existed
        ? prevItems.map((x) =>
            x.key === key
              ? { ...x, qty: Math.min(10, (Number(x.qty) || 0) + q) }
              : x
          )
        : [...prevItems, { ...item, key, qty: q }];

      await saveCart(token, merged);

      setPanelOpen(false);
      navigate("/checkout", { state: { from: "buyNow" } });
    } catch (err) {
      alert(
        err?.response?.data?.message ||
          t("productDetail.checkoutFailed", "Go to checkout failed")
      );
    } finally {
      setLoadingCheckout(false);
    }
  };

  if (loadingProduct) {
    return (
      <main className="sd" style={{ background: pageBg }}>
        <section className="pd-section">
          <h2>{t("productDetail.loading", "Loading...")}</h2>
        </section>
      </main>
    );
  }

  if (!product) {
    return (
      <main className="sd" style={{ background: pageBg }}>
        <section className="pd-section">
          <h2>{t("productDetail.notFound", "Product not found")}</h2>
        </section>
      </main>
    );
  }

  return (
    <main className="sd" style={{ background: pageBg }}>
      <section className="pd-hero">
        <div className="pd-hero-inner">
          <div className="pd-media">
            <img src={product.image} alt={product.name} />
          </div>

          <div className="pd-content">
            <p className="pd-badge">{t("productDetail.badge", "EXCLUSIVE")}</p>

            <h1 className="pd-title">{product.name}</h1>
            <p className="pd-subtitle">{product.subtitle}</p>

            <p className="pd-desc">{t("productDetail.descFallback", "")}</p>

            <div className="pd-meta">
              <div className="pd-meta-item">
                <span className="k">{t("productDetail.size", "Size")}</span>

                <div className="pd-sizes">
                  {(product.sizes || []).map((s) => (
                    <button
                      key={s}
                      type="button"
                      className={`pd-size ${selectedSize === s ? "is-active" : ""}`}
                      onClick={() => setSelectedSize(s)}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pd-meta-item">
                <span className="k">{t("productDetail.price", "Price")}</span>
                <span className="v">
                  £{Number(product.prices?.[selectedSize] || 0).toFixed(2)}
                </span>
              </div>
            </div>

            <div className="pd-actions">
              <button
                className="pd-btn"
                onClick={handleBuyNow}
                disabled={!selectedSize}
              >
                {t("productDetail.buyNow", "BUY NOW")}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ✅ RECOMMENDATIONS */}
      <section className="pd-rec">
        <h2 className="pd-h2">{t("productDetail.recommend", "YOU MAY ALSO LIKE")}</h2>

        {loadingAll ? (
          <div className="pd-rec-empty">{t("productDetail.loading", "Loading...")}</div>
        ) : recommendations.length === 0 ? (
          <div className="pd-rec-empty">{t("productDetail.noRecommend", "No recommendations")}</div>
        ) : (
          <div className="pd-rec-row">
            {recommendations.map((p) => (
              <button
                key={p.id}
                type="button"
                className="pd-rec-card"
                onClick={() => navigate(`/product/${p.id}`)}
              >
                <div className="pd-rec-media">
                  <img src={p.image} alt={p.name} />
                </div>
                <div className="pd-rec-name">{p.name}</div>
                <div className="pd-rec-sub">{p.subtitle}</div>
              </button>
            ))}
          </div>
        )}
      </section>

      <BuyPanel
        open={panelOpen}
        onClose={() => setPanelOpen(false)}
        product={buyProduct}
        selectedSize={selectedSize}
        setSelectedSize={setSelectedSize}
        onCheckout={(qty) => handleCheckout(qty)}
        loading={loadingCheckout}
      />

      <LoginRequiredModal
        open={openLogin}
        onClose={() => setOpenLogin(false)}
        from={`/product/${slug}`}
      />
    </main>
  );
}
