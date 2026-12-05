import "./cart.css";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import { useTranslation } from "react-i18next";

export default function Cart() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const { isAuthenticated } = useAuth();
  const { items, inc, dec, remove, clear, totalQty, totalPrice } = useCart();

  const handleCheckout = () => {
    if (!isAuthenticated) {
      navigate("/signin", { state: { from: "/cart" } });
      return;
    }
    navigate("/checkout");
  };

  return (
    <main className="cart-page">
      <div className="cart-inner">
        <div className="cart-head">
          <h1 className="cart-title">{t("cart.title")}</h1>
          <p className="cart-sub">{t("cart.itemsCount", { count: totalQty })}</p>
        </div>

        {items.length === 0 ? (
          <div className="cart-empty">
            <p>{t("cart.empty")}</p>
            <Link className="cart-back" to="/">
              ← {t("cart.continueShopping")}
            </Link>
          </div>
        ) : (
          <div className="cart-grid">
            {/* LEFT */}
            <section className="cart-items">
              {items.map((it) => (
                <article className="cart-item" key={it.key ?? it.id}>
                  <div className="cart-thumb">
                    <img src={it.image} alt={it.name} />
                  </div>

                  <div className="cart-info">
                    <h3 className="cart-name">{it.name}</h3>
                    <p className="cart-meta">{it.subtitle}</p>

                    <p className="cart-size">
                      {it.size || t("cart.defaultSize")}
                    </p>

                    <div className="cart-actions">
                      <div className="qty">
                        <button
                          onClick={() => dec(it.key ?? it.id)}
                          className="qty-btn"
                          aria-label={t("cart.qty.decrease")}
                        >
                          −
                        </button>

                        <span className="qty-num">{it.qty}</span>

                        <button
                          onClick={() => inc(it.key ?? it.id)}
                          className="qty-btn"
                          aria-label={t("cart.qty.increase")}
                        >
                          +
                        </button>
                      </div>

                      <button
                        className="remove-btn"
                        onClick={() => remove(it.key ?? it.id)}
                      >
                        {t("cart.remove")}
                      </button>
                    </div>
                  </div>

                  <div className="cart-price">
                    <div className="price-main">
                      £{(it.price * it.qty).toFixed(2)}
                    </div>
                    <div className="price-sub">
                      £{it.price.toFixed(2)} {t("cart.each")}
                    </div>
                  </div>
                </article>
              ))}

              <div className="cart-bottom">
                <button className="clear-btn" onClick={clear}>
                  {t("cart.clear")}
                </button>

                <Link className="cart-back" to="/">
                  ← {t("cart.continueShopping")}
                </Link>
              </div>
            </section>

            {/* RIGHT */}
            <aside className="cart-summary">
              <h2>{t("cart.summary.title")}</h2>

              <div className="sum-row">
                <span>{t("cart.summary.items")}</span>
                <span>{totalQty}</span>
              </div>

              <div className="sum-row">
                <span>{t("cart.summary.subtotal")}</span>
                <span>£{totalPrice.toFixed(2)}</span>
              </div>

              <div className="sum-row">
                <span>{t("cart.summary.shipping")}</span>
                <span>{t("cart.summary.free")}</span>
              </div>

              <div className="sum-divider" />

              <div className="sum-total">
                <span>{t("cart.summary.total")}</span>
                <span>£{totalPrice.toFixed(2)}</span>
              </div>

              <button className="checkout-btn" onClick={handleCheckout}>
                {isAuthenticated ? t("cart.checkout") : t("cart.signInToCheckout")}
              </button>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
