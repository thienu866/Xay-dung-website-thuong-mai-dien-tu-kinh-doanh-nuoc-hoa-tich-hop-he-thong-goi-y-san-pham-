import "./checkoutSuccessModel.css";
import { Link } from "react-router-dom";

export default function CheckoutSuccessModal({
  open,
  onClose,
  orderId = "",
  onGoProfile,
}) {
  if (!open) return null;

  return (
    <div className="cs-backdrop" onClick={onClose}>
      <div className="cs-modal" onClick={(e) => e.stopPropagation()}>
        <button className="cs-close" onClick={onClose} aria-label="Close">
          ✕
        </button>

        <div className="cs-top">
          <div className="cs-pin">📍</div>
          <div className="cs-country">Vietnam</div>
        </div>

        <p className="cs-text">
          Đã nhận đơn hàng của bạn.
          <br />
          We’ve received your order successfully.
          {orderId ? (
            <>
              <br />
              <span className="cs-order">Order: {orderId}</span>
            </>
          ) : null}
        </p>

        <div className="cs-brand">ThanhThien</div>

        <div className="cs-actions">
          <Link className="cs-link" to="/" onClick={onClose}>
            Continue shopping
          </Link>

          <button
            className="cs-link-outline"
            type="button"
            onClick={() => (onGoProfile ? onGoProfile() : onClose())}
          >
            View profile
          </button>

          <button className="cs-link-outline" onClick={onClose} type="button">
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
