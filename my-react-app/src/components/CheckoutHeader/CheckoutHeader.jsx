
import { Link } from "react-router-dom";
import "./CheckoutHeader.css";

export default function CheckoutHeader() {
  return (
    <header className="chk-header">
      <div className="chk-bar">
        <div className="chk-left">Secure Checkout</div>

        <div className="chk-center">
          {/* Bạn thay logo bằng ảnh/logo của bạn */}
          <Link to="/" className="chk-logo">
            ThanhThien
          </Link>
        </div>

        <div className="chk-right">
          <span className="chk-badge">SECURED</span>
        </div>
      </div>
    </header>
  );
}
