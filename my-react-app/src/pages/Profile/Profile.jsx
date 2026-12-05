import { useTranslation } from "react-i18next";
import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import "./profile.css";

import {
  changePassword,
  requestEmailChange,
  verifyEmailChange,
  updatePhone,
} from "../../api/user";

export default function Profile() {
  const { user, token, setUser } = useAuth();
  const { t } = useTranslation();
  if (!user) return null;

  const [phoneOpen, setPhoneOpen] = useState(false);
  const [phoneVal, setPhoneVal] = useState(user?.phone || "");
  const [phoneErr, setPhoneErr] = useState({});
  const [phoneMsg, setPhoneMsg] = useState("");
  const [phoneLoading, setPhoneLoading] = useState(false);
  const [phoneDone, setPhoneDone] = useState(false);

  const [pwOpen, setPwOpen] = useState(false);
  const [emailOpen, setEmailOpen] = useState(false);
  const OTP_COOLDOWN = 60;

  const otpKey = `otpCooldown:${user?._id || user?.id || user?.email || "guest"}`;
  const [otpCooldown, setOtpCooldown] = useState(0);

  // Load cooldown còn lại (nếu có) mỗi khi mở modal / đổi user
  useEffect(() => {
    const raw = localStorage.getItem(otpKey);
    const expiresAt = raw ? Number(raw) : 0;
    const remain = Math.max(0, Math.ceil((expiresAt - Date.now()) / 1000));
    setOtpCooldown(remain);
  }, [otpKey, emailOpen]);

  // Tick mỗi 1s khi đang cooldown
  useEffect(() => {
    if (otpCooldown <= 0) return;

    const timer = setInterval(() => {
      setOtpCooldown((s) => Math.max(0, s - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, [otpCooldown]);

  // ===== Change password form =====
  const [pwForm, setPwForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [pwErr, setPwErr] = useState({});
  const [pwMsg, setPwMsg] = useState("");
  const [pwLoading, setPwLoading] = useState(false);
  const [pwDone, setPwDone] = useState(false);

  const [emailDone, setEmailDone] = useState(false);
  // ===== Change email OTP form =====
  const [emailStep, setEmailStep] = useState(1); // 1: nhập email, 2: nhập OTP
  const [newEmail, setNewEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [emailErr, setEmailErr] = useState({});
  const [emailMsg, setEmailMsg] = useState("");
  const [emailLoading, setEmailLoading] = useState(false);

  const resetPwModal = () => {
    setPwForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    setPwErr({});
    setPwMsg("");
    setPwLoading(false);
    setPwDone(false);
  };

  const resetEmailModal = () => {
    setEmailStep(1);
    setNewEmail("");
    setOtp("");
    setEmailErr({});
    setEmailMsg("");
    setEmailLoading(false);
    setEmailDone(false);
  };

  const resetPhoneModal = () => {
    setPhoneVal(user?.phone || "");
    setPhoneErr({});
    setPhoneMsg("");
    setPhoneLoading(false);
    setPhoneDone(false);
  };

  const closePhone = () => {
    setPhoneOpen(false);
    resetPhoneModal();
  };

  const closePw = () => {
    setPwOpen(false);
    resetPwModal();
  };

  const closeEmail = () => {
    setEmailOpen(false);
    resetEmailModal();
  };

  // ===== validations (i18n) =====
  const validatePw = (f) => {
    const e = {};
    if (!f.currentPassword.trim()) e.currentPassword = t("profile.errors.currentPwRequired");
    if (!f.newPassword.trim()) e.newPassword = t("profile.errors.newPwRequired");
    if (f.newPassword.trim() && f.newPassword.trim().length < 6) e.newPassword = t("profile.errors.min6");
    if (!f.confirmPassword.trim()) e.confirmPassword = t("profile.errors.confirmPwRequired");
    if (f.newPassword && f.confirmPassword && f.newPassword !== f.confirmPassword) {
      e.confirmPassword = t("profile.errors.pwMismatch");
    }
    return e;
  };

  const validateEmail1 = (val) => {
    const e = {};
    const v = val.trim();
    if (!v) e.newEmail = t("profile.errors.emailRequired");
    else if (!/^\S+@\S+\.\S+$/.test(v)) e.newEmail = t("profile.errors.emailInvalid");
    else if (v.toLowerCase() === (user?.email || "").toLowerCase()) e.newEmail = t("profile.errors.emailSame");
    return e;
  };

  const validateOtp = (val) => {
    const e = {};
    const v = val.trim();
    if (!v) e.otp = t("profile.errors.otpRequired");
    else if (!/^\d{6}$/.test(v)) e.otp = t("profile.errors.otp6");
    return e;
  };

  const validatePhone = (val) => {
    const e = {};
    const v = val.trim();
    if (!v) e.phone = t("profile.errors.phoneRequired");
    else if (!/^\+?[0-9]{8,15}$/.test(v)) e.phone = t("profile.errors.phoneInvalid");
    return e;
  };

  // ===== handlers =====
  const submitChangePassword = async (e) => {
    e.preventDefault();
    if (!token) return;

    const eObj = validatePw(pwForm);
    setPwErr(eObj);
    setPwMsg("");
    if (Object.keys(eObj).length) return;

    try {
      setPwLoading(true);
      const data = await changePassword(token, {
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      });

      setPwMsg(data?.message || t("profile.messages.pwUpdated"));
      setPwDone(true);
      setPwForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err) {
      setPwMsg("");
      setPwErr({});
      const msg = err?.response?.data?.message || "Change password failed";
      setPwErr({ general: msg });
    } finally {
      setPwLoading(false);
    }
  };

  const sendOtp = async () => {
    if (!token) return;

    if (otpCooldown > 0) {
      setEmailErr({
        general: t("profile.modal.sendOtpCooldown", { s: otpCooldown }),
      });
      setEmailMsg("");
      return;
    }

    const eObj = validateEmail1(newEmail);
    setEmailErr(eObj);
    setEmailMsg("");
    if (Object.keys(eObj).length) return;

    try {
      setEmailLoading(true);
      const data = await requestEmailChange(token, newEmail.trim());
      setEmailMsg(data?.message || "OTP sent");
      setEmailStep(2);

      const expiresAt = Date.now() + OTP_COOLDOWN * 1000;
      localStorage.setItem(otpKey, String(expiresAt));
      setOtpCooldown(OTP_COOLDOWN);
    } catch (err) {
      const msg = err?.response?.data?.message || "Send OTP failed";
      setEmailErr({ general: msg });
    } finally {
      setEmailLoading(false);
    }
  };

  const verifyOtp = async () => {
    if (!token) return;

    const eObj = validateOtp(otp);
    setEmailErr(eObj);
    setEmailMsg("");
    if (Object.keys(eObj).length) return;

    try {
      setEmailLoading(true);
      const data = await verifyEmailChange(token, otp.trim());

      setEmailMsg(data?.message || t("profile.messages.emailUpdated"));
      setEmailDone(true);

      if (data?.user) setUser(data.user);

      setEmailStep(1);
      setNewEmail("");
      setOtp("");
    } catch (err) {
      const msg = err?.response?.data?.message || "Verify OTP failed";
      setEmailErr({ general: msg });
    } finally {
      setEmailLoading(false);
    }
  };

  const submitPhone = async (e) => {
    e.preventDefault();
    if (!token) return;

    const eObj = validatePhone(phoneVal);
    setPhoneErr(eObj);
    setPhoneMsg("");
    if (Object.keys(eObj).length) return;

    try {
      setPhoneLoading(true);
      const data = await updatePhone(token, phoneVal.trim());

      setPhoneMsg(data?.message || t("profile.messages.phoneUpdated"));
      setPhoneDone(true);

      if (data?.user) setUser(data.user);
    } catch (err) {
      const msg = err?.response?.data?.message || "Update phone failed";
      setPhoneErr({ general: msg });
    } finally {
      setPhoneLoading(false);
    }
  };

  return (
    <main className="profile-page">
      {/* Hero */}
      <section className="profile-hero">
        <div className="gold-card">
          <h2 className="gold-title">{t("profile.tier")}</h2>
          <p className="gold-sub">{t("profile.hello", { name: user.name })}</p>

          <div className="gold-row">
            <div>
              <div className="gold-label">{t("profile.points")}</div>
              <div className="gold-value">0</div>
            </div>
            <div className="gold-divider" />
            <div>
              <div className="gold-label">{t("profile.redeemable")}</div>
              <div className="gold-value">£0</div>
            </div>
          </div>
        </div>
      </section>

      {/* Section cards */}
      <section className="account-section">
        <div className="account-container">
          <div className="account-title">{t("profile.yourAccount")}</div>

          <div className="account-grid">
            <AccountCard
              title={t("profile.cards.ordersTitle")}
              desc={t("profile.cards.ordersDesc")}
              linkText={t("profile.cards.ordersLink")}
              onClick={() => {}}
              disabled
            />
            <AccountCard
              title={t("profile.cards.commTitle")}
              desc={t("profile.cards.commDesc")}
              linkText={t("profile.cards.commLink")}
              onClick={() => {}}
              disabled
            />
            <AccountCard
              title={t("profile.cards.addressTitle")}
              desc={t("profile.cards.addressDesc")}
              linkText={t("profile.cards.addressLink")}
              onClick={() => {}}
              disabled
            />

            <AccountCard
              title={t("profile.cards.emailTitle")}
              desc={t("profile.cards.emailDesc", { email: user.email })}
              linkText={t("profile.cards.emailLink")}
              onClick={() => {
                setEmailOpen(true);
                resetEmailModal();
              }}
            />

            <AccountCard
              title={t("profile.cards.phoneTitle")}
              desc={
                user?.phone
                  ? t("profile.cards.phoneDescCurrent", { phone: user.phone })
                  : t("profile.cards.phoneDescEmpty")
              }
              linkText={user?.phone ? t("profile.cards.phoneLinkChange") : t("profile.cards.phoneLinkAdd")}
              onClick={() => {
                setPhoneOpen(true);
                resetPhoneModal();
              }}
            />

            <AccountCard
              title={t("profile.cards.passwordTitle")}
              desc={t("profile.cards.passwordDesc")}
              linkText={t("profile.cards.passwordLink")}
              onClick={() => {
                setPwOpen(true);
                resetPwModal();
              }}
            />
          </div>
        </div>
      </section>

      {/* ===== Change Password Modal ===== */}
      {pwOpen && (
        <div className="pm-backdrop" onClick={closePw}>
          <div className="pm-modal" onClick={(e) => e.stopPropagation()}>
            <button className="pm-close" onClick={closePw} aria-label={t("profile.modal.close")}>
              ✕
            </button>

            <div className="pm-title">{t("profile.modal.pwTitle")}</div>
            <div className="pm-sub">{t("profile.modal.pwSub")}</div>

            {pwErr.general && <div className="pm-alert pm-alert--err">{pwErr.general}</div>}

            {pwDone ? (
              <>
                <div className="pm-alert pm-alert--ok pm-alert--big">
                  {pwMsg || t("profile.messages.pwUpdated")}
                </div>

                <div className="pm-actions">
                  <button type="button" className="pm-btn" onClick={closePw}>
                    {t("profile.modal.close")}
                  </button>
                </div>
              </>
            ) : (
              <>
                {pwMsg && <div className="pm-alert pm-alert--ok">{pwMsg}</div>}

                <form onSubmit={submitChangePassword} className="pm-form">
                  <div className="pm-field">
                    <label className="pm-label">{t("profile.modal.currentPw")}</label>
                    <input
                      type="password"
                      className="pm-input"
                      value={pwForm.currentPassword}
                      onChange={(e) => {
                        setPwForm((p) => ({ ...p, currentPassword: e.target.value }));
                        setPwErr((x) => ({ ...x, currentPassword: undefined, general: undefined }));
                      }}
                    />
                    {pwErr.currentPassword && <div className="pm-err">{pwErr.currentPassword}</div>}
                  </div>

                  <div className="pm-field">
                    <label className="pm-label">{t("profile.modal.newPw")}</label>
                    <input
                      type="password"
                      className="pm-input"
                      value={pwForm.newPassword}
                      onChange={(e) => {
                        setPwForm((p) => ({ ...p, newPassword: e.target.value }));
                        setPwErr((x) => ({
                          ...x,
                          newPassword: undefined,
                          confirmPassword: undefined,
                          general: undefined,
                        }));
                      }}
                    />
                    {pwErr.newPassword && <div className="pm-err">{pwErr.newPassword}</div>}
                  </div>

                  <div className="pm-field">
                    <label className="pm-label">{t("profile.modal.confirmPw")}</label>
                    <input
                      type="password"
                      className="pm-input"
                      value={pwForm.confirmPassword}
                      onChange={(e) => {
                        setPwForm((p) => ({ ...p, confirmPassword: e.target.value }));
                        setPwErr((x) => ({ ...x, confirmPassword: undefined, general: undefined }));
                      }}
                    />
                    {pwErr.confirmPassword && <div className="pm-err">{pwErr.confirmPassword}</div>}
                  </div>

                  <div className="pm-actions">
                    <button type="button" className="pm-btn pm-btn--ghost" onClick={closePw}>
                      {t("profile.modal.close")}
                    </button>
                    <button type="submit" className="pm-btn" disabled={pwLoading}>
                      {pwLoading ? t("profile.modal.saving") : t("profile.modal.saveChanges")}
                    </button>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>
      )}

      {/* ===== Change Email OTP Modal ===== */}
      {emailOpen && (
        <div className="pm-backdrop" onClick={closeEmail}>
          <div className="pm-modal" onClick={(e) => e.stopPropagation()}>
            <button className="pm-close" onClick={closeEmail} aria-label={t("profile.modal.close")}>
              ✕
            </button>

            <div className="pm-title">{t("profile.modal.emailTitle")}</div>
            <div className="pm-sub">{t("profile.modal.emailSub")}</div>

            {emailErr.general && <div className="pm-alert pm-alert--err">{emailErr.general}</div>}

            {emailDone ? (
              <>
                <div className="pm-alert pm-alert--ok pm-alert--big">
                  {emailMsg || t("profile.messages.emailUpdated")}
                </div>

                <div className="pm-actions">
                  <button type="button" className="pm-btn" onClick={closeEmail}>
                    {t("profile.modal.close")}
                  </button>
                </div>
              </>
            ) : (
              <>
                {emailMsg && <div className="pm-alert pm-alert--ok">{emailMsg}</div>}

                {emailStep === 1 ? (
                  <>
                    <div className="pm-field">
                      <label className="pm-label">{t("profile.modal.newEmail")}</label>
                      <input
                        className="pm-input"
                        value={newEmail}
                        onChange={(e) => {
                          setNewEmail(e.target.value);
                          setEmailErr((x) => ({ ...x, newEmail: undefined, general: undefined }));
                        }}
                        placeholder=""
                      />
                      {emailErr.newEmail && <div className="pm-err">{emailErr.newEmail}</div>}
                    </div>

                    <div className="pm-actions">
                      <button type="button" className="pm-btn pm-btn--ghost" onClick={closeEmail}>
                        {t("profile.modal.close")}
                      </button>

                      <button
                        type="button"
                        className="pm-btn"
                        onClick={sendOtp}
                        disabled={emailLoading || otpCooldown > 0}
                      >
                        {emailLoading
                          ? t("profile.modal.sending")
                          : otpCooldown > 0
                            ? t("profile.modal.sendOtpCooldown", { s: otpCooldown })
                            : t("profile.modal.sendOtp")}
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="pm-field">
                      <label className="pm-label">{t("profile.modal.otpLabel")}</label>
                      <input
                        className="pm-input"
                        value={otp}
                        onChange={(e) => {
                          const v = e.target.value.replace(/\D/g, "").slice(0, 6);
                          setOtp(v);
                          setEmailErr((x) => ({ ...x, otp: undefined, general: undefined }));
                        }}
                        inputMode="numeric"
                        placeholder="_ _ _ _ _ _"
                      />
                      {emailErr.otp && <div className="pm-err">{emailErr.otp}</div>}
                    </div>

                    <div className="pm-actions">
                      <button
                        type="button"
                        className="pm-btn pm-btn--ghost"
                        onClick={() => {
                          setEmailStep(1);
                          setOtp("");
                          setEmailMsg("");
                          setEmailErr({});
                        }}
                        disabled={emailLoading}
                      >
                        {t("profile.modal.back")}
                      </button>

                      <button
                        type="button"
                        className="pm-btn"
                        onClick={verifyOtp}
                        disabled={emailLoading}
                      >
                        {emailLoading ? t("profile.modal.verifying") : t("profile.modal.verifyUpdate")}
                      </button>
                    </div>

                    <button
                      type="button"
                      className="pm-link"
                      onClick={sendOtp}
                      disabled={emailLoading || otpCooldown > 0}
                      style={{ marginTop: 10 }}
                    >
                      {otpCooldown > 0
                        ? t("profile.modal.resendOtpCooldown", { s: otpCooldown })
                        : t("profile.modal.resendOtp")}
                    </button>
                  </>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {/* ===== Phone modal ===== */}
      {phoneOpen && (
        <div className="pm-backdrop" onClick={closePhone}>
          <div className="pm-modal" onClick={(e) => e.stopPropagation()}>
            <button className="pm-close" onClick={closePhone} aria-label={t("profile.modal.close")}>
              ✕
            </button>

            <div className="pm-title">
              {user?.phone ? t("profile.modal.phoneTitleUpdate") : t("profile.modal.phoneTitleAdd")}
            </div>
            <div className="pm-sub">{t("profile.modal.phoneSub")}</div>

            {phoneErr.general && <div className="pm-alert pm-alert--err">{phoneErr.general}</div>}

            {phoneDone ? (
              <>
                <div className="pm-alert pm-alert--ok pm-alert--big">
                  {phoneMsg || t("profile.messages.phoneUpdated")}
                </div>

                <div className="pm-actions">
                  <button type="button" className="pm-btn" onClick={closePhone}>
                    {t("profile.modal.close")}
                  </button>
                </div>
              </>
            ) : (
              <>
                {phoneMsg && <div className="pm-alert pm-alert--ok">{phoneMsg}</div>}

                <form onSubmit={submitPhone} className="pm-form">
                  <div className="pm-field">
                    <label className="pm-label">{t("profile.modal.phoneLabel")}</label>
                    <input
                      className="pm-input"
                      value={phoneVal}
                      onChange={(e) => {
                        setPhoneVal(e.target.value);
                        setPhoneErr((x) => ({ ...x, phone: undefined, general: undefined }));
                      }}
                      placeholder="__ __ __ __ __ __"
                    />
                    {phoneErr.phone && <div className="pm-err">{phoneErr.phone}</div>}
                  </div>

                  <div className="pm-actions">
                    <button type="button" className="pm-btn pm-btn--ghost" onClick={closePhone}>
                      {t("profile.modal.close")}
                    </button>
                    <button type="submit" className="pm-btn" disabled={phoneLoading}>
                      {phoneLoading ? t("profile.modal.saving") : t("profile.modal.saveChanges")}
                    </button>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </main>
  );
}

function AccountCard({ title, desc, linkText, onClick, disabled }) {
  return (
    <div className={`acc-card ${disabled ? "is-disabled" : ""}`}>
      <div className="acc-card-head">
        <h3 className="acc-card-title">{title}</h3>
        <span className="acc-card-icon">⌁</span>
      </div>

      <p className="acc-card-desc">{desc}</p>

      <button
        type="button"
        className="acc-card-link acc-card-link-btn"
        onClick={onClick}
        disabled={disabled}
      >
        {linkText}
      </button>
    </div>
  );
}
