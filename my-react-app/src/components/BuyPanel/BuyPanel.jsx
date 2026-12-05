import "./BuyPanel.css";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

export default function BuyPanel({
  open,
  onClose,
  product,
  selectedSize,
  setSelectedSize,
  onCheckout,
  loading,
}) {
  const { t } = useTranslation();

  const [qty, setQty] = useState(1);
  const MAX_QTY = 10;

  useEffect(() => {
    if (open) setQty(1);
  }, [open]);

  if (!open) return null;

  const dec = () => setQty((q) => Math.max(1, q - 1));
  const inc = () => setQty((q) => Math.min(MAX_QTY, q + 1));

  const unitPrice = Number(product?.prices?.[selectedSize] || 0);
  const totalPrice = unitPrice * qty;

  return (
    <div className="bp-overlay" onClick={onClose}>
      <aside className="bp-panel" onClick={(e) => e.stopPropagation()}>
        <button className="bp-close" onClick={onClose} aria-label={t("buyPanel.close")}>
          ✕
        </button>

        <div className="bp-head">
          <div className="bp-thumb">
            <img src={product.image} alt={product.name} />
          </div>

          <div className="bp-meta">
            <div className="bp-name">{product.name}</div>
            <div className="bp-sub">{product.subtitle}</div>
            <div className="bp-desc">{product.shortDesc}</div>
          </div>
        </div>

        <div className="bp-section">
          <div className="bp-row">
            <span className="bp-label">{t("buyPanel.size")}</span>
            <span className="bp-value">{selectedSize}</span>
          </div>

          <div className="bp-sizes">
            {product.sizes.map((s) => (
              <button
                key={s}
                type="button"
                className={`bp-size ${selectedSize === s ? "is-active" : ""}`}
                onClick={() => setSelectedSize(s)}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Quantity */}
        <div className="bp-section">
          <div className="bp-row">
            <span className="bp-label">{t("buyPanel.quantity")}</span>
            <span className="bp-value">{qty}</span>
          </div>

          <div className="bp-qty">
            <button type="button" className="bp-qtyBtn" onClick={dec} disabled={qty <= 1}>
              −
            </button>

            <input className="bp-qtyInput" value={qty} readOnly />

            <button type="button" className="bp-qtyBtn" onClick={inc} disabled={qty >= MAX_QTY}>
              +
            </button>
          </div>
        </div>

        <div className="bp-section">
          <div className="bp-row">
            <span className="bp-label">{t("buyPanel.price")}</span>
            <span className="bp-price">£{unitPrice.toFixed(2)}</span>
          </div>

          <div className="bp-row">
            <span className="bp-label">{t("buyPanel.total")}</span>
            <span className="bp-price">£{totalPrice.toFixed(2)}</span>
          </div>
        </div>

        <button className="bp-checkout" onClick={() => onCheckout(qty)} disabled={loading}>
          {loading ? t("buyPanel.processing") : t("buyPanel.checkout")}
        </button>

        <button className="bp-add" onClick={onClose} type="button">
          {t("buyPanel.continue")}
        </button>
      </aside>
    </div>
  );
}
