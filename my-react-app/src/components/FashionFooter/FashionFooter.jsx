import "./FashionFooter.css";

export default function FashionFooter() {
  return (
    <footer className="fashion-footer">

      {/* NEWSLETTER */}
      <div className="fashion-footer-newsletter">
        <h4>GET THE LATEST UPDATES</h4>
        <input type="email" placeholder="Enter your email" />
      </div>

      {/* LINKS */}
      <div className="fashion-footer-columns">

        <div>
          <h5>COMPANY</h5>
          <a href="#">About us</a>
        </div>

        <div>
          <h5>CUSTOMER CARE</h5>
          <a href="#">Contact us</a>
          <a href="#">FAQ</a>
          <a href="#">Shipping</a>
        </div>

        <div>
          <h5>SOCIAL</h5>
          <a href="#">Instagram</a>
          <a href="#">Facebook</a>
          <a href="#">Tiktok</a>
          <a href="#">YouTube</a>
          <a href="#">X</a>
        </div>

        <div>
          <h5>LAST VIEW</h5>
          <div className="last-view">
            <img src="hinh18.jpg" alt="" />
            <img src="hinh19.jpg" alt="" />
            <img src="hinh20.jpg" alt="" />
            <img src="hinh21.jpg" alt="" />
          </div>
        </div>

      </div>

      {/* BOTTOM */}
      <div className="fashion-footer-bottom">
        <span>© GCDS S.r.l - P.IVA 09146210969</span>
        <div className="footer-links">
          <a href="#">Cookie Policy</a>
          <a href="#">Privacy Policy</a>
          <a href="#">Terms and conditions</a>
        </div>
      </div>

    </footer>
  );
}
