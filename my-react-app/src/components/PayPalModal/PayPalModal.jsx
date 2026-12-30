
import {
  PayPalScriptProvider,
  PayPalButtons,
} from "@paypal/react-paypal-js";
import axios from "axios";
import "./PayPalModal.css";
import { useEffect } from "react";

const API_BASE = (
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_API_BASE ||
  "http://localhost:5000"
).replace(/\/+$/, "");

const CLIENT_ID = import.meta.env.VITE_PAYPAL_CLIENT_ID;

export default function PayPalModal({
  open,
  onClose,
  total,
  currency = "GBP",
  onSuccess,
}) {
  // Khóa scroll khi mở modal
  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  // Đóng modal bằng ESC
  useEffect(() => {
    if (!open) return;

    function handleKeyDown(e) {
      if (e.key === "Escape") {
        onClose?.();
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  // Không render nếu modal đóng
  if (!open) return null;

  // Kiểm tra PayPal Client ID
  if (!CLIENT_ID) {
    console.error("Missing VITE_PAYPAL_CLIENT_ID");
    return (
      <div className="pp-error">
        PayPal configuration error
      </div>
    );
  }

  return (
    <div className="pp-backdrop" onClick={onClose}>
      <div
        className="pp-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          className="pp-close"
          onClick={onClose}
          aria-label="Close"
        >
          ✕
        </button>

        <div className="pp-title"></div>

        <PayPalScriptProvider
          key={currency}
          options={{
            clientId: CLIENT_ID,
            currency,
            intent: "capture",
          }}
        >
          <PayPalButtons
            style={{ layout: "vertical" }}
            forceReRender={[total, currency]}

            createOrder={async () => {
              try {
                const { data } = await axios.post(
                  `${API_BASE}/api/paypal/create-order`,
                  {
                    total: Number(total).toFixed(2),
                    currency,
                  }
                );

                if (!data.orderID) {
                  throw new Error("No orderID returned");
                }

                return data.orderID;
              } catch (err) {
                console.error("Create order error:", err);
                alert("Server error creating PayPal order");
                throw err;
              }
            }}

            onApprove={async (data) => {
              try {
                const resp = await axios.post(
                  `${API_BASE}/api/paypal/capture-order`,
                  {
                    orderID: data.orderID,
                  }
                );

                if (resp.data.status === "COMPLETED") {
                  onSuccess?.(resp.data);
                  onClose?.();
                } else {
                  alert("Payment not completed.");
                }
              } catch (err) {
                console.error("Capture error:", err);
                alert("Server error capturing PayPal order");
              }
            }}

            onError={(err) => {
              console.error("PAYPAL SDK ERROR:", err);
              alert("PayPal encountered an error.");
            }}

            onCancel={() => {
              console.log("Payment cancelled by user");
            }}
          />
        </PayPalScriptProvider>
      </div>
    </div>
  );
}
