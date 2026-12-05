import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import { useAuth } from "../../context/AuthContext";
import { checkoutOrder } from "../../api/checkout";
import PayPalModal from "../../components/PayPalModal/PayPalModal";
import CheckoutSuccessModal from "../../components/CheckoutSuccessModal/CheckoutSuccessModal";
import "./Checkout.css";
import { useTranslation } from "react-i18next";

export default function Checkout() {
  const { t } = useTranslation();

  const [paypalOpen, setPaypalOpen] = useState(false);
  const [successOpen, setSuccessOpen] = useState(false);
  const [lastOrderId, setLastOrderId] = useState("");

  const { items, clear, totalPrice } = useCart();
  const { isAuthenticated, token } = useAuth();

  const navigate = useNavigate();

  const [submitting, setSubmitting] = useState(false);
  const [serverErrors, setServerErrors] = useState([]);
  const [errors, setErrors] = useState({});

  const subtotal = useMemo(() => totalPrice || 0, [totalPrice]);

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    country: "Vietnam",
    address1: "",
    address2: "",
    city: "",
    postcode: "",
    phone: "",
    deliveryOption: "standard",
    paymentMethod: "card",
  });

  const validate = (data) => {
    const e = {};

    if (!data.firstName.trim()) e.firstName = t("checkout.errors.firstNameRequired");
    if (!data.lastName.trim()) e.lastName = t("checkout.errors.lastNameRequired");
    if (!data.email.trim()) e.email = t("checkout.errors.emailRequired");
    if (!data.address1.trim()) e.address1 = t("checkout.errors.address1Required");
    if (!data.city.trim()) e.city = t("checkout.errors.cityRequired");
    if (!data.phone.trim()) e.phone = t("checkout.errors.phoneRequired");

    if (data.email.trim() && !/^\S+@\S+\.\S+$/.test(data.email.trim())) {
      e.email = t("checkout.errors.emailInvalid");
    }

    if (data.phone.trim() && !/^\+?[0-9]{8,15}$/.test(data.phone.trim())) {
      e.phone = t("checkout.errors.phoneInvalid");
    }

    return e;
  };

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));

    setErrors((prev) => {
      if (!prev[name]) return prev;
      const next = { ...prev };
      delete next[name];
      return next;
    });

    if (serverErrors.length) setServerErrors([]);
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (submitting) return;

    if (!isAuthenticated) return alert(t("checkout.alerts.loginFirst"));
    if (items.length === 0) return;

    const eObj = validate(form);
    setErrors(eObj);
    if (Object.keys(eObj).length > 0) return;

    try {
      setSubmitting(true);
      setServerErrors([]);

      const payload = {
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        phone: form.phone,
        country: form.country,
        address1: form.address1,
        address2: form.address2,
        city: form.city,
        postcode: form.postcode,
        deliveryOption: form.deliveryOption,
        paymentMethod: form.paymentMethod,
      };

      const data = await checkoutOrder(token, payload);

      clear();
      setLastOrderId(data?.orderId || "");
      setSuccessOpen(true);
    } catch (err) {
      const msg = err?.response?.data?.message || t("checkout.alerts.checkoutFailed");

      const errs = err?.response?.data?.errors;
      if (Array.isArray(errs) && errs.length) {
        setServerErrors(errs);
        return;
      }

      alert(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const shippingFee = form.deliveryOption === "nextday" ? 12 : 0;
  const total = subtotal + shippingFee;

  return (
    <div className="co-page">
      <div className="co-container">
        <div className="co-grid">
          {/* LEFT */}
          <main className="co-main">
            <div className="co-card co-quick">
              <div className="co-quickTitle">{t("checkout.quick.title")}</div>
              <button
                type="button"
                className="co-paypalBtn"
                onClick={() => setPaypalOpen(true)}
                disabled={items.length === 0}
              >
                PayPal
              </button>
            </div>

            <h1 className="co-title">{t("checkout.standard.title")}</h1>

            <form className="co-form" onSubmit={handlePlaceOrder}>
              <section className="co-section">
                <h2 className="co-sectionTitle">{t("checkout.billing.title")}</h2>

                <div className="co-fields">
                  <div className="co-field">
                    <label className="co-label">{t("checkout.billing.firstName")}</label>
                    <input className="co-input" name="firstName" value={form.firstName} onChange={onChange} />
                    {errors.firstName && <div className="co-fieldError">{errors.firstName}</div>}
                  </div>

                  <div className="co-field">
                    <label className="co-label">{t("checkout.billing.lastName")}</label>
                    <input className="co-input" name="lastName" value={form.lastName} onChange={onChange} />
                    {errors.lastName && <div className="co-fieldError">{errors.lastName}</div>}
                  </div>

                  <div className="co-field co-span2">
                    <label className="co-label">{t("checkout.billing.email")}</label>
                    <input className="co-input" name="email" value={form.email} onChange={onChange} />
                    {errors.email && <div className="co-fieldError">{errors.email}</div>}
                  </div>

                  <div className="co-field co-span2">
                    <label className="co-label">{t("checkout.billing.country")}</label>
                    <select className="co-input" name="country" value={form.country} onChange={onChange}>
                      <option value="Vietnam">{t("checkout.countries.vietnam")}</option>
                      <option value="United Kingdom">{t("checkout.countries.uk")}</option>
                    </select>
                  </div>

                  <div className="co-field co-span2">
                    <label className="co-label">{t("checkout.billing.address1")}</label>
                    <input className="co-input" name="address1" value={form.address1} onChange={onChange} />
                    {errors.address1 && <div className="co-fieldError">{errors.address1}</div>}
                  </div>

                  <div className="co-field co-span2">
                    <label className="co-label">{t("checkout.billing.address2")}</label>
                    <input className="co-input" name="address2" value={form.address2} onChange={onChange} />
                    {errors.address2 && <div className="co-fieldError">{errors.address2}</div>}
                  </div>

                  <div className="co-field">
                    <label className="co-label">{t("checkout.billing.city")}</label>
                    <input className="co-input" name="city" value={form.city} onChange={onChange} />
                    {errors.city && <div className="co-fieldError">{errors.city}</div>}
                  </div>

                  <div className="co-field">
                    <label className="co-label">{t("checkout.billing.postcode")}</label>
                    <input className="co-input" name="postcode" value={form.postcode} onChange={onChange} />
                  </div>

                  <div className="co-field co-span2">
                    <label className="co-label">{t("checkout.billing.phone")}</label>
                    <input className="co-input" name="phone" value={form.phone} onChange={onChange} />
                    {errors.phone && <div className="co-fieldError">{errors.phone}</div>}
                  </div>
                </div>
              </section>

              <section className="co-section">
                <h2 className="co-sectionTitle">{t("checkout.delivery.title")}</h2>

                <div className="co-radioGroup">
                  <label className={`co-radio ${form.deliveryOption === "standard" ? "is-active" : ""}`}>
                    <input
                      type="radio"
                      name="deliveryOption"
                      value="standard"
                      checked={form.deliveryOption === "standard"}
                      onChange={onChange}
                    />
                    <div className="co-radioText">
                      <div className="co-radioLine">{t("checkout.delivery.standard.line")}</div>
                      <div className="co-radioSub">{t("checkout.delivery.standard.sub")}</div>
                    </div>
                  </label>

                  <label className={`co-radio ${form.deliveryOption === "nextday" ? "is-active" : ""}`}>
                    <input
                      type="radio"
                      name="deliveryOption"
                      value="nextday"
                      checked={form.deliveryOption === "nextday"}
                      onChange={onChange}
                    />
                    <div className="co-radioText">
                      <div className="co-radioLine">{t("checkout.delivery.nextday.line")}</div>
                      <div className="co-radioSub">{t("checkout.delivery.nextday.sub")}</div>
                    </div>
                  </label>
                </div>
              </section>

              <section className="co-section">
                <h2 className="co-sectionTitle">{t("checkout.payment.title")}</h2>

                {items.length === 0 && (
                  <div className="co-emptyNotice">
                    <div className="co-emptyTitle">{t("checkout.empty.title")}</div>
                    <div className="co-emptySub">{t("checkout.empty.sub")}</div>

                    <div className="co-emptyActions">
                      <button type="button" className="co-emptyBtn" onClick={() => navigate("/cart")}>
                        {t("checkout.empty.backToCart")}
                      </button>
                      <button type="button" className="co-emptyBtnOutline" onClick={() => navigate("/")}>
                        {t("checkout.empty.continueShopping")}
                      </button>
                    </div>
                  </div>
                )}

                <div className="co-payMethods">
                  <label className={`co-payMethod ${form.paymentMethod === "card" ? "is-active" : ""}`}>
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="card"
                      checked={form.paymentMethod === "card"}
                      onChange={onChange}
                    />
                    {t("checkout.payment.card")}
                  </label>

                  <label className={`co-payMethod ${form.paymentMethod === "paypal" ? "is-active" : ""}`}>
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="paypal"
                      checked={form.paymentMethod === "paypal"}
                      onChange={onChange}
                    />
                    PayPal
                  </label>
                </div>

                {serverErrors.length > 0 && (
                  <div className="co-errorBox">
                    <div className="co-errorTitle">{t("checkout.serverErrors.title")}</div>
                    <ul className="co-errorList">
                      {serverErrors.map((m, i) => (
                        <li key={i}>{m}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <button
                  className="co-submit"
                  type="submit"
                  disabled={submitting || items.length === 0}
                  title={items.length === 0 ? t("checkout.empty.cartEmpty") : ""}
                >
                  {items.length === 0
                    ? t("checkout.submit.empty")
                    : submitting
                    ? t("checkout.submit.processing")
                    : t("checkout.submit.payNow")}
                </button>
              </section>
            </form>
          </main>

          {/* RIGHT */}
          <aside className="co-side">
            <div className="co-card co-summary">
              <h2 className="co-summaryTitle">{t("checkout.summary.title")}</h2>

              {items.length === 0 ? (
                <div className="co-empty">{t("checkout.empty.cartEmpty")}</div>
              ) : (
                <div className="co-items">
                  {items.map((x) => {
                    const qty = Number(x.qty) || 1;
                    const line = (Number(x.price) || 0) * qty;

                    return (
                      <div className="co-item" key={x.key || `${x.id}-${x.size}`}>
                        <div className="co-itemImg">
                          <img src={x.image} alt={x.name} />
                        </div>
                        <div className="co-itemInfo">
                          <div className="co-itemName">{x.name}</div>
                          <div className="co-itemMeta">
                            {t("checkout.summary.size")}: {x.size || "—"} · {t("checkout.summary.qty")}: {qty}
                          </div>
                        </div>
                        <div className="co-itemPrice">£{line.toFixed(2)}</div>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="co-divider" />

              <div className="co-totals">
                <div className="co-row">
                  <span>{t("checkout.totals.itemsTotal")}</span>
                  <span>£{subtotal.toFixed(2)}</span>
                </div>

                <div className="co-row">
                  <span>{t("checkout.totals.shipping")}</span>
                  <span>{form.deliveryOption === "standard" ? t("checkout.totals.free") : "£12.00"}</span>
                </div>

                <div className="co-divider" />

                <div className="co-row co-total">
                  <span>{t("checkout.totals.total")}</span>
                  <span>£{total.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>

      <PayPalModal open={paypalOpen} onClose={() => setPaypalOpen(false)} total={total}  currency="GBP"
  onSuccess={() => {
    setSuccessOpen(true);
    clear();
  }}/>

      <CheckoutSuccessModal
        open={successOpen}
        orderId={lastOrderId}
        onClose={() => setSuccessOpen(false)}
        onGoProfile={() => {
          setSuccessOpen(false);
          navigate("/profile");
        }}
      />
    </div>
  );
}
