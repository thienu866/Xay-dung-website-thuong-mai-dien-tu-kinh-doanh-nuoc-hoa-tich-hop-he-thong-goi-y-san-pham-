import "./FashionHeader.css";
import { Link } from "react-router-dom";

export default function FashionHeader() {
  return (
    <header className="fashion-header">

  

      {/* MAIN HEADER */}
      <div className="fashion-container fashion-header-inner">

        {/* LEFT MENU */}
        <nav className="fashion-nav-left">
          <Link to="/fashion/man">MAN</Link>
          <Link to="/fashion/woman">WOMAN</Link>
          <Link to="/fashion/kids">KIDS</Link>
          <Link to="/fashion/world">GCDS WORLD</Link>
          <Link to="/fashion/sale">SPECIAL PRICE</Link>
        </nav>

        {/* LOGO CENTER */}
        <Link to="/" className="fashion-logo">
          THTH
        </Link>

        {/* RIGHT MENU */}
        <div className="fashion-nav-right">
          <button className="icon-btn">SEARCH</button>
          <button className="icon-btn">WISHLIST</button>
          <button className="icon-btn">LOGIN</button>
          <button className="icon-btn bag">BAG (0)</button>
        </div>

      </div>
    </header>
  );
}
